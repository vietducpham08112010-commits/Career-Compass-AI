
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { UserProfile, translations } from '../types';
import { Logo } from './Logo';

interface VoiceInterfaceProps {
  user: UserProfile;
}

// Helper functions for Gemini Live API audio handling
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ user }) => {
  const t = translations[user.language];
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState<number[]>(new Array(30).fill(5));
  const [transcription, setTranscription] = useState<{ user: string; model: string }>({ user: '', model: '' });
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const updateVisualizer = useCallback(() => {
    if (analyserRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);
      const newLevels = [];
      const step = Math.floor(dataArray.length / 30);
      for (let i = 0; i < 30; i++) {
        let sum = 0;
        for (let j = 0; j < step; j++) sum += dataArray[i * step + j];
        newLevels.push(Math.max(8, (sum / step / 255) * 120));
      }
      setAudioLevel(newLevels);
    } else if (isActive) {
      setAudioLevel(prev => prev.map(() => 8 + Math.random() * 15));
    }
    animationFrameRef.current = requestAnimationFrame(updateVisualizer);
  }, [isActive]);

  useEffect(() => {
    if (isActive) updateVisualizer();
    else if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    return () => { if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current); };
  }, [isActive, updateVisualizer]);

  const stopConsultation = useCallback(() => {
    if (sessionRef.current) sessionRef.current.close();
    if (audioContextRef.current) audioContextRef.current.close();
    if (outputAudioContextRef.current) outputAudioContextRef.current.close();
    
    // Stop all active audio sources
    audioSourcesRef.current.forEach(source => {
      try { source.stop(); } catch (e) {}
    });
    audioSourcesRef.current.clear();
    nextStartTimeRef.current = 0;

    setIsActive(false);
    setIsConnecting(false);
    setTranscription({ user: '', model: '' });
  }, []);

  const startConsultation = async () => {
    setIsConnecting(true);
    setErrorMessage(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const analyser = inputCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            const source = inputCtx.createMediaStreamSource(stream);
            source.connect(analyser);

            // Setup real-time audio input streaming
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              // Follow guideline: Solely rely on sessionPromise resolves
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
             // Handle transcriptions
             if (message.serverContent?.inputTranscription) {
               setTranscription(p => ({ ...p, user: message.serverContent?.inputTranscription?.text || '' }));
             }
             if (message.serverContent?.outputTranscription) {
               setTranscription(p => ({ ...p, model: (p.model + message.serverContent?.outputTranscription?.text).slice(-150) }));
             }

             // Handle audio output bytes
             const base64EncodedAudioString = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
             if (base64EncodedAudioString && outputAudioContextRef.current) {
               const ctx = outputAudioContextRef.current;
               nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
               
               const audioBuffer = await decodeAudioData(
                 decode(base64EncodedAudioString),
                 ctx,
                 24000,
                 1,
               );
               const source = ctx.createBufferSource();
               source.buffer = audioBuffer;
               source.connect(ctx.destination);
               source.addEventListener('ended', () => {
                 audioSourcesRef.current.delete(source);
               });

               source.start(nextStartTimeRef.current);
               nextStartTimeRef.current = nextStartTimeRef.current + audioBuffer.duration;
               audioSourcesRef.current.add(source);
             }

             // Handle interruptions
             if (message.serverContent?.interrupted) {
               audioSourcesRef.current.forEach(source => {
                 try { source.stop(); } catch (e) {}
               });
               audioSourcesRef.current.clear();
               nextStartTimeRef.current = 0;
             }
          },
          onerror: (e) => {
            console.error('Gemini Live API Error:', e);
            stopConsultation();
          },
          onclose: () => setIsActive(false),
        },
        config: { 
          responseModalities: [Modality.AUDIO], 
          inputAudioTranscription: {}, 
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: `Bạn là Career Compass AI Coach. Hãy tư vấn bằng tiếng Việt một cách thông thái, chuyên nghiệp và đầy cảm hứng về định hướng nghề nghiệp.`
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to start consultation:', err);
      setIsConnecting(false);
      setErrorMessage(user.language === 'vi' ? "Cần cấp quyền Microphone" : "Microphone required");
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center relative p-6 md:p-10 text-white min-h-full pb-20">
      <div className="max-w-2xl w-full flex flex-col items-center pt-16 md:pt-20 z-10">
        
        {/* State Badge */}
        <div className="mb-10 animate-reveal">
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.4em] bg-white/5 border border-white/10 glass">
            <div className={`w-2.5 h-2.5 rounded-full ${isActive ? 'bg-indigo-400 animate-pulse shadow-[0_0_15px_#6366f1]' : 'bg-white/10'}`}></div>
            {isActive ? t.listening : t.ready}
          </div>
        </div>

        {/* Visualizer - Hiệu ứng đồng tâm */}
        <div className="relative h-64 md:h-[400px] w-full flex items-center justify-center mb-16">
          {isActive && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 md:w-80 md:h-80 rounded-full border border-indigo-500/20 animate-[ping_2s_infinite]"></div>
              <div className="w-56 h-56 md:w-96 md:h-96 rounded-full border border-white/5 animate-[ping_3s_infinite]"></div>
            </div>
          )}
          
          <div className="flex items-center gap-2 md:gap-3 px-6">
            {audioLevel.map((level, i) => (
              <div key={i} className={`w-1 md:w-2 rounded-full transition-all duration-300 ${isActive ? 'bg-indigo-400 shadow-[0_0_15px_#818cf8]' : 'bg-white/10'}`}
                style={{ height: `${isActive ? level : 10}px`, opacity: 0.1 + (level/150) }}></div>
            ))}
          </div>
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
             <div className={`${isActive ? 'scale-110' : 'scale-100'} transition-transform duration-1000`}>
              <Logo size={isActive ? 100 : 80} isThinking={isActive} className="drop-shadow-[0_0_40px_rgba(99,102,241,0.4)]" />
             </div>
          </div>
        </div>

        {/* Transcription Box */}
        {(transcription.user || transcription.model) && (
          <div className="w-full mb-12 animate-reveal">
            <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 md:p-12 glass relative overflow-hidden glow-border scan-line">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500 shadow-[0_0_20px_#6366f1]"></div>
              {transcription.user && (
                <p className="text-indigo-300 font-bold text-sm md:text-xl mb-6 opacity-60 italic leading-relaxed">"{transcription.user}"</p>
              )}
              {transcription.model && (
                <p className="text-white font-black text-xl md:text-4xl tracking-tight leading-snug drop-shadow-sm">{transcription.model}</p>
              )}
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="w-full max-w-sm animate-reveal stagger-1 px-4">
          {!isActive ? (
            <button 
              onClick={startConsultation} 
              disabled={isConnecting} 
              className="w-full py-8 md:py-10 bg-white text-black rounded-[2.5rem] font-black text-xl md:text-3xl shadow-[0_30px_60px_-15px_rgba(255,255,255,0.2)] hover:scale-105 hover:bg-slate-50 active:scale-95 transition-all uppercase tracking-widest"
            >
               {isConnecting ? t.connecting : t.voiceStart}
            </button>
          ) : (
            <button 
              onClick={stopConsultation} 
              className="w-full py-8 md:py-10 bg-rose-600 text-white rounded-[2.5rem] font-black text-xl md:text-3xl shadow-[0_20px_50px_rgba(225,29,72,0.3)] active:scale-95 transition-all uppercase tracking-widest"
            >
               {t.voiceEnd}
            </button>
          )}
        </div>

        {errorMessage && (
          <p className="mt-8 text-rose-400 font-bold text-[10px] uppercase tracking-widest bg-rose-500/10 px-6 py-3 rounded-full border border-rose-500/20">
            {errorMessage}
          </p>
        )}

        <p className="text-center text-[8px] font-black text-white/10 mt-20 uppercase tracking-[0.4em] leading-loose max-w-md">
          {t.disclaimer}
        </p>
      </div>
    </div>
  );
};
