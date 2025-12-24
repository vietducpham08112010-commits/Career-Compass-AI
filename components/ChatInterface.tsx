
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Message, UserProfile, translations, thinkingMessages } from '../types';
import { Logo } from './Logo';

interface ChatInterfaceProps {
  user: UserProfile;
  sessionId: string;
  initialMessages?: Message[];
  onUpdateSession: (id: string, messages: Message[]) => void;
  onNavigateToVoice: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ user, sessionId, initialMessages, onUpdateSession, onNavigateToVoice }) => {
  const t = translations[user.language];
  const [messages, setMessages] = useState<Message[]>(initialMessages || []);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentThinkingMsg, setCurrentThinkingMsg] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialMessages && initialMessages.length > 0) {
      setMessages(initialMessages);
    } else {
      setMessages([{ 
        role: 'model', 
        text: t.welcomeMsg.replace('{name}', user.name), 
        timestamp: new Date() 
      }]);
    }
  }, [sessionId, t.welcomeMsg, user.name, initialMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (textOverride?: string) => {
    const messageText = textOverride || input;
    if (!messageText.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', text: messageText, timestamp: new Date() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    const msgs = thinkingMessages[user.language];
    setCurrentThinkingMsg(msgs[Math.floor(Math.random() * msgs.length)]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...updatedMessages.map(m => ({
          role: m.role === 'model' ? 'model' : 'user',
          parts: [{ text: m.text }]
        }))],
        config: { 
          systemInstruction: `Bạn là Career Compass AI Coach cho người dùng tên ${user.name}. Tư vấn thông thái, súc tích và hoàn toàn bằng tiếng Việt.` 
        }
      });
      
      const modelMessage: Message = { role: 'model', text: response.text || '...', timestamp: new Date() };
      const final: Message[] = [...updatedMessages, modelMessage];
      setMessages(final);
      onUpdateSession(sessionId, final);
    } catch (e) {
      const errorMessage: Message = { role: 'model', text: user.language === 'vi' ? 'Lỗi kết nối...' : 'Connection error...', timestamp: new Date() };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-transparent relative pb-safe">
      {/* Header */}
      <header className="px-6 py-5 border-b border-white/10 glass flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-4 ml-14 lg:ml-0">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-xl">
            <Logo size={26} isThinking={isLoading} />
          </div>
          <div>
            <h2 className="text-sm font-black text-white leading-tight uppercase tracking-tight">{t.coachTitle}</h2>
            <div className="flex items-center gap-2 text-[8px] text-indigo-400 font-black uppercase tracking-widest">
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse"></span>
              {t.aiCoachActive}
            </div>
          </div>
        </div>
      </header>

      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar min-h-0">
        <div className="max-w-3xl mx-auto space-y-8 pb-10">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-reveal`}>
              <div className={`flex max-w-[85%] md:max-w-[75%] gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center border shadow-lg ${msg.role === 'user' ? 'bg-indigo-600 border-indigo-400' : 'bg-white/5 border-white/10'}`}>
                  {msg.role === 'user' ? <img src={user.avatar} className="w-full h-full rounded-xl" alt="" /> : <Logo size={18} />}
                </div>
                <div className={`px-6 py-4 rounded-3xl text-sm md:text-base leading-relaxed ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white/5 border border-white/10 text-white rounded-tl-none glass glow-border'}`}>
                  <p className="font-bold tracking-tight whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start animate-reveal">
              <div className="flex gap-4 items-center">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center"><Logo size={18} isThinking /></div>
                <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-3xl rounded-tl-none glass">
                   <span className="text-[10px] md:text-xs font-black uppercase tracking-widest text-indigo-300 animate-pulse">{currentThinkingMsg}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input area */}
      <div className="p-6 md:px-12 lg:px-24 bg-transparent border-t border-white/5">
        <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="max-w-3xl mx-auto relative group">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.inputPlaceholder}
            className="w-full pl-8 pr-32 py-5 bg-white/5 glass border border-white/10 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-white font-bold text-sm md:text-base"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <button type="button" onClick={onNavigateToVoice} className="w-10 h-10 rounded-xl text-white/30 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center"><i className="fa-solid fa-microphone text-lg"></i></button>
            <button type="submit" disabled={isLoading || !input.trim()} className={`w-12 h-10 rounded-xl transition-all flex items-center justify-center ${input.trim() ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white/5 text-white/10'}`}><i className="fa-solid fa-paper-plane text-sm"></i></button>
          </div>
        </form>
      </div>
    </div>
  );
};
