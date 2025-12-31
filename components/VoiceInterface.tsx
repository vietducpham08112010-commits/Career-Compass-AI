import React, { useState, useRef, useEffect, useCallback } from 'react';
import { UserProfile, translations, ViewType, loadingSteps } from '../types.ts';
import { Logo } from './Logo.tsx';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';

function encode(bytes: Uint8Array) {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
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

interface VoiceInterfaceProps {
  user: UserProfile;
  onNavigate: (view: ViewType) => void;
}

export const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ user, onNavigate }) => {
  const t = translations['vi'];
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [audioLevel, setAudioLevel] = useState<number[]>(new Array(40).fill(5));
  const [transcription, setTranscription] = useState({ user: '', model: '' });
  const [loadingStep, setLoadingStep] = useState(0);
  
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const animationFrameRef = useRef<number>(0);

  useEffect(() => {
    let interval: any;
    if (isConnecting) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % loadingSteps.vi.length);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [isConnecting]);

  const stopSession = useCallback(async () => {
    cancelAnimationFrame(animationFrameRef.current);
    
    if (sessionPromiseRef.current) {
      try { 
        const session = await sessionPromiseRef.current;
        session.close(); 
      } catch (e) { console.error("Session close error", e); }
      sessionPromiseRef.current = null;
    }
    
    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
      try { await inputAudioContextRef.current.close(); } catch (e) {}
    }
    inputAudioContextRef.current = null;
    
    if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
      try { await outputAudioContextRef.current.close(); } catch (e) {}
    }
    outputAudioContextRef.current = null;
    
    if (activeSourcesRef.current) {
      activeSourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
      activeSourcesRef.current.clear();
    }
    
    analyserRef.current = null;
    setIsActive(false);
    setIsConnecting(false);
    setAudioLevel(new Array(40).fill(5));
  }, []);

  const startSession = async () => {
    if (isConnecting || isActive) return;
    setIsConnecting(true);

    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) throw new Error("API Key chưa được cấu hình.");

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const ai = new GoogleGenAI({ apiKey });
      const AudioCtx = (window.AudioContext || (window as any).webkitAudioContext);
      
      const inputCtx = new AudioCtx({ sampleRate: 16000 });
      const outputCtx = new AudioCtx({ sampleRate: 24000 });
      
      inputAudioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;
      
      const analyser = inputCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            if (!inputAudioContextRef.current) return;
            
            const source = inputAudioContextRef.current.createMediaStreamSource(stream);
            source.connect(analyser);

            const processor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = Math.max(-1, Math.min(1, inputData[i])) * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then(session => {
                try {
                  session.sendRealtimeInput({ media: pcmBlob });
                } catch(err) {
                  // Session might be closed
                }
              });
            };
            
            source.connect(processor);
            processor.connect(inputAudioContextRef.current.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.onended = () => {
                if (activeSourcesRef.current) activeSourcesRef.current.delete(source);
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              if (activeSourcesRef.current) activeSourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              if (activeSourcesRef.current) {
                activeSourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
                activeSourcesRef.current.clear();
              }
              nextStartTimeRef.current = 0;
            }

            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text || '';
              setTranscription(p => ({ ...p, user: p.user + text }));
            }
            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text || '';
              setTranscription(p => ({ ...p, model: p.model + text }));
            }
            if (message.serverContent?.turnComplete) {
               setTimeout(() => {
                  setTranscription({ user: '', model: '' });
               }, 3000); 
            }
          },
          onclose: () => stopSession(),
          onerror: (e) => { 
            console.error(e); 
            stopSession(); 
            alert("Lỗi kết nối Gemini Live: " + JSON.stringify(e));
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: `Bạn là Career Compass AI. Tên người dùng: ${user.name}. Tư vấn hướng nghiệp ngắn gọn, thân thiện.`,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        }
      });

      sessionPromiseRef.current = sessionPromise;

    } catch (err: any) {
      console.error(err);
      setIsConnecting(false);
      alert("Không thể bắt đầu: " + (err.message || "Lỗi không xác định"));
    }
  };

  useEffect(() => {
    const updateVisualizer = () => {
      if (isActive && analyserRef.current) {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        
        const levels = [];
        for(let i = 0; i < 40; i++) {
           const val = dataArray[i * 2] || 0;
           levels.push(Math.max(5, (val / 255) * 100));
        }
        setAudioLevel(levels);
      } else if (!isActive && !isConnecting) {
        const now = Date.now();
        setAudioLevel(Array.from({ length: 40 }, (_, i) => 8 + Math.sin(now * 0.003 + i * 0.3) * 6));
      }
      animationFrameRef.current = requestAnimationFrame(updateVisualizer);
    };
    
    updateVisualizer();
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [isActive, isConnecting]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-white relative overflow-hidden animate-reveal">
      <button 
        onClick={() => { stopSession(); onNavigate(ViewType.DASHBOARD); }} 
        className="absolute top-10 left-6 md:left-10 flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest glass hover:bg-white/10 transition-all z-50 group"
      >
        <i className="fa-solid fa-arrow-left group-hover:-translate-x-1 transition-transform"></i> {t.backToChat || 'QUAY LẠI'}
      </button>
      
      <div className="max-w-4xl w-full flex flex-col items-center justify-between h-[80vh]">
        <div className="flex-1 flex flex-col items-center justify-center w-full">
          <div className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center mb-16">
            <div className={`absolute inset-0 rounded-full border border-indigo-500/30 transition-all duration-1000 ${isActive ? 'scale-150 opacity-100 animate-[ping_3s_infinite]' : 'scale-100 opacity-20'}`}></div>
            <div className={`absolute inset-0 rounded-full border border-cyan-500/20 transition-all duration-1000 delay-300 ${isActive ? 'scale-125 opacity-100 animate-[ping_3s_infinite]' : 'scale-100 opacity-20'}`}></div>

            <div className={`bg-black/80 backdrop-blur-md rounded-full w-full h-full flex items-center justify-center border border-white/10 shadow-2xl transition-all duration-500 z-10 ${isActive ? 'shadow-[0_0_50px_rgba(99,102,241,0.3)]' : ''}`}>
               <Logo size={isActive ? 200 : 140} isThinking={isActive || isConnecting} />
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-[3px] h-20 w-full max-w-lg mb-8">
            {audioLevel.map((height, i) => (
              <div 
                key={i} 
                className="w-1.5 rounded-full transition-all duration-75 ease-out" 
                style={{ 
                  height: `${height}%`, 
                  opacity: isActive ? 0.8 : 0.3, 
                  backgroundColor: isActive ? (height > 50 ? '#818cf8' : '#6366f1') : 'white' 
                }} 
              />
            ))}
          </div>

          <div className="text-center min-h-[100px] px-4 max-w-2xl w-full">
            {isConnecting ? (
              <div className="animate-reveal">
                 <p className="text-xl md:text-2xl font-black text-indigo-400 animate-pulse tracking-wide uppercase shimmer-text">
                   {loadingSteps.vi[loadingStep]}
                 </p>
              </div>
            ) : (
              <div className="space-y-2">
                {transcription.user && (
                  <p className="text-white/50 text-sm font-medium italic animate-reveal">
                    <i className="fa-solid fa-user mr-2 text-[10px]"></i>
                    {transcription.user}
                  </p>
                )}
                {transcription.model && (
                  <p className="text-xl md:text-2xl font-bold text-white animate-reveal leading-relaxed text-balance">
                    {transcription.model}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
        
        <button 
          onClick={isActive ? stopSession : startSession} 
          disabled={isConnecting}
          className={`px-16 py-6 md:px-24 md:py-8 rounded-[2.5rem] font-black text-xs uppercase tracking-[0.4em] transition-all shadow-xl active:scale-95 z-50 flex items-center gap-4 ${isActive ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20' : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20'} ${isConnecting ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isActive ? <i className="fa-solid fa-stop"></i> : <i className="fa-solid fa-microphone"></i>}
          {isConnecting ? t.connecting : isActive ? t.voiceEnd : t.voiceStart}
        </button>
      </div>
    </div>
  );
};