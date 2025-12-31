import React, { useState, useRef, useEffect } from 'react';
import { Message, UserProfile, translations, loadingSteps } from '../types.ts';
import { Logo } from './Logo.tsx';
import { GoogleGenAI } from "@google/genai";

interface ChatInterfaceProps {
  user: UserProfile;
  sessionId: string;
  initialMessages?: Message[];
  onUpdateSession: (id: string, messages: Message[]) => void;
  onNavigateToVoice: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ user, sessionId, initialMessages, onUpdateSession, onNavigateToVoice }) => {
  const t = translations['vi'];
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const chatRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initialMessages && initialMessages.length > 0) {
      setMessages(initialMessages);
      setIsInitialized(true);
      initRef.current = true;
    } else {
      setMessages([]);
      setIsInitialized(false);
      initRef.current = false;
    }
    setErrorMsg(null);
  }, [sessionId, initialMessages]);

  const initGeminiChat = async () => {
    if (initRef.current && chatRef.current) return;

    setIsLoading(true);
    setLoadingStep(0);

    const interval = setInterval(() => {
      setLoadingStep(prev => (prev + 1) % loadingSteps.vi.length);
    }, 1200);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const apiKey = process.env.API_KEY;
      
      if (!apiKey || apiKey === "") {
        throw new Error("API Key chưa được cấu hình (process.env.API_KEY trống).");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        history: history,
        config: {
          systemInstruction: `Bạn là Career Compass AI, chuyên gia tư vấn hướng nghiệp. Tên người dùng: ${user.name}. Trả lời ngắn gọn, format Markdown đẹp.`,
        },
      });
      
      chatRef.current = chat;
      setIsInitialized(true);
      initRef.current = true;
      setErrorMsg(null);

      if (messages.length === 0) {
        setMessages([{ role: 'model', text: t.welcomeMsg.replace('{name}', user.name), timestamp: new Date() }]);
      }
    } catch (err: any) {
      console.error("Init AI Fail:", err);
      setErrorMsg(err.message || "Không thể kết nối với AI Server.");
      setIsInitialized(true); 
    } finally {
      clearInterval(interval);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
    if (messages.length > 0 && isInitialized) {
      onUpdateSession(sessionId, messages);
    }
  }, [messages, isInitialized, sessionId, onUpdateSession]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isThinking) return;

    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText, timestamp: new Date() }]);
    setIsThinking(true);

    try {
      if (!chatRef.current) {
         // Retry connection
         const apiKey = process.env.API_KEY;
         if (apiKey) {
           const ai = new GoogleGenAI({ apiKey });
           const history = messages.map(m => ({
              role: m.role === 'user' ? 'user' : 'model',
              parts: [{ text: m.text }]
           }));
           chatRef.current = ai.chats.create({
              model: 'gemini-3-flash-preview',
              history: history,
              config: { systemInstruction: `Tư vấn cho ${user.name}.` }
           });
         } else {
             throw new Error("Missing API Key");
         }
      }

      if (chatRef.current) {
        const response = await chatRef.current.sendMessage({ message: userText });
        setMessages(prev => [...prev, { role: 'model', text: response.text || "...", timestamp: new Date() }]);
      }
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', text: `Lỗi: ${err.message}. Vui lòng kiểm tra API Key.`, timestamp: new Date() }]);
    } finally {
      setIsThinking(false);
    }
  };

  if (!isInitialized) {
    if (isLoading) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-6 animate-reveal">
          <div className="max-w-md w-full glass p-12 rounded-[3rem] text-center space-y-10 relative overflow-hidden shadow-2xl">
             <div className="absolute inset-0 bg-indigo-500/10 blur-3xl animate-pulse"></div>
             <div className="relative z-10 flex justify-center">
               <Logo size={100} isThinking={true} />
             </div>
             <div className="relative z-10 min-h-[60px] flex flex-col items-center justify-center space-y-4">
               <h2 className="text-sm font-black shimmer-text uppercase tracking-[0.2em] leading-relaxed">
                 {loadingSteps.vi[loadingStep]}
               </h2>
               <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-150"></div>
               </div>
             </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 animate-reveal">
        <div className="max-w-md w-full glass p-12 rounded-[3rem] text-center space-y-8 shadow-2xl relative overflow-hidden">
          {errorMsg && (
             <div className="absolute inset-x-0 top-0 bg-red-500/80 text-white text-[10px] font-bold py-2 uppercase tracking-widest">
               {errorMsg}
             </div>
          )}
          <div className="flex justify-center mt-4">
            <Logo size={100} isThinking={isThinking} />
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl font-black shimmer-text uppercase tracking-tight">Career Compass AI</h2>
            <p className="text-white/40 text-sm font-medium leading-relaxed">Sẵn sàng để khám phá lộ trình sự nghiệp tương lai của bạn?</p>
          </div>
          <button onClick={initGeminiChat} className="w-full py-5 bg-white text-black rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-[0_10px_30px_-10px_rgba(255,255,255,0.3)]">
            Kích hoạt Hệ thống
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden animate-reveal relative">
      <header className="px-6 py-4 flex items-center justify-between glass border-b border-white/5 z-20">
        <div className="flex items-center gap-4">
          <Logo size={32} isThinking={isThinking} />
          <h2 className="text-xs font-black uppercase tracking-widest text-white/80">{t.coachTitle}</h2>
        </div>
        <button onClick={onNavigateToVoice} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors flex items-center gap-2 border border-white/5">
          <i className="fa-solid fa-microphone-lines text-indigo-400"></i> Live
        </button>
      </header>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 no-scrollbar z-10">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-reveal`}>
            {m.role === 'model' && (
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center mr-3 mt-1 border border-white/10 flex-shrink-0">
                <Logo size={16} />
              </div>
            )}
            <div className={`max-w-[85%] md:max-w-[70%] px-6 py-4 rounded-[1.5rem] text-sm leading-relaxed shadow-lg backdrop-blur-sm ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-sm' 
                : 'bg-white/5 border border-white/10 text-white/90 rounded-tl-sm'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex justify-start animate-reveal">
             <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center mr-3 mt-1 border border-white/10 flex-shrink-0">
                <Logo size={16} isThinking={true} />
              </div>
            <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-[1.5rem] rounded-tl-sm">
              <div className="flex gap-1.5">
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 md:p-6 border-t border-white/5 bg-black/40 backdrop-blur-lg z-20">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto relative group">
          <input 
            type="text" value={input} onChange={e => setInput(e.target.value)}
            placeholder={t.inputPlaceholder}
            disabled={isThinking}
            className="w-full bg-white/5 border border-white/10 py-5 px-8 rounded-[2rem] focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all text-sm text-white placeholder:text-white/20"
          />
          <button 
            type="submit" 
            disabled={!input.trim() || isThinking} 
            className={`absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              input.trim() && !isThinking
                ? 'bg-indigo-600 text-white shadow-lg hover:scale-110 active:scale-95' 
                : 'bg-transparent text-white/10'
            }`}
          >
            <i className="fa-solid fa-paper-plane text-xs"></i>
          </button>
        </form>
      </div>
    </div>
  );
};