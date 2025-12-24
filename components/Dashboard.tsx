
import React, { useState, useEffect } from 'react';
import { UserProfile, ViewType, translations, careerQuotes } from '../types';
import { Logo } from './Logo';

interface DashboardProps {
  user: UserProfile;
  onNavigate: (view: ViewType) => void;
  onNewChat: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate, onNewChat }) => {
  const t = translations[user.language];
  const [quote, setQuote] = useState(careerQuotes[0]);

  useEffect(() => {
    const randomQuote = careerQuotes[Math.floor(Math.random() * careerQuotes.length)];
    setQuote(randomQuote);
  }, []);

  const trendingTopics = [
    { label: 'Kỹ sư Trí tuệ nhân tạo', trend: 'Tăng 245%', icon: 'fa-brain', color: 'bg-indigo-600', desc: 'Dẫn dắt kỷ nguyên AI' },
    { label: 'Chuyên gia Môi trường', trend: 'Tăng 182%', icon: 'fa-leaf', color: 'bg-emerald-500', desc: 'Kiến tạo tương lai xanh' },
    { label: 'An ninh mạng', trend: 'Tăng 128%', icon: 'fa-user-shield', color: 'bg-slate-800', desc: 'Bảo vệ dữ liệu số' }
  ];

  return (
    <div className="flex-1 flex flex-col p-4 md:p-12 lg:p-16 overflow-y-auto custom-scrollbar relative z-10 bg-transparent">
      <div className="max-w-6xl mx-auto w-full pt-12 md:pt-0">
        
        {/* Hero Section - Mobile Optimized */}
        <div className="mb-12 md:mb-24 animate-reveal">
          <div className="flex items-center gap-3 mb-6 md:mb-10">
            <span className="h-[1px] w-8 md:w-14 bg-indigo-500 shadow-[0_0_10px_#6366f1]"></span>
            <span className="text-[7px] md:text-[10px] font-black uppercase tracking-[0.4em] text-white/40">
              {user.language === 'vi' ? 'HÀNH TRÌNH TƯƠNG LAI' : 'FUTURE JOURNEY'}
            </span>
          </div>
          
          <div className="flex flex-col gap-6 md:gap-10">
            <h1 className="text-4xl md:text-7xl lg:text-8xl font-[950] tracking-tighter leading-[1.1] text-white">
              <span className="opacity-20 block text-2xl md:text-6xl mb-2">{t.heroGreeting}</span>
              <div className="flex items-center gap-4 md:gap-10 flex-wrap">
                <div className="bg-white/5 glass p-3 md:p-8 rounded-2xl md:rounded-[3rem] border border-white/10 shadow-2xl">
                  <Logo size={32} className="md:w-[80px] md:h-[80px]" />
                </div>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-indigo-400">Career Compass.</span>
              </div>
            </h1>
            <p className="text-sm md:text-xl font-medium max-w-2xl leading-relaxed text-white/50">
              {t.heroSubtitle}
            </p>
          </div>
        </div>

        {/* Action Cards - Stacked on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-12 mb-16 md:mb-28 animate-reveal stagger-1">
          <button 
            onClick={onNewChat}
            className="group relative overflow-hidden rounded-[2rem] md:rounded-[3rem] p-6 md:p-12 text-left bg-white/5 border border-white/10 glass transition-all duration-500 hover:border-indigo-500/50 hover:-translate-y-2 active:scale-[0.98]"
          >
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-white flex items-center justify-center mb-6 md:mb-10 shadow-xl">
              <Logo size={24} className="md:w-[35px] md:h-[35px]" />
            </div>
            <h3 className="text-2xl md:text-4xl font-black mb-3 md:mb-6 text-white tracking-tight">{t.chatCardTitle}</h3>
            <p className="text-xs md:text-lg font-medium mb-8 text-white/40 leading-snug">{t.chatCardDesc}</p>
            <div className="flex items-center gap-3 text-[8px] md:text-[10px] font-black uppercase tracking-widest text-indigo-400 group-hover:gap-6 transition-all">
              {user.language === 'vi' ? 'BẮT ĐẦU' : 'START NOW'} <i className="fa-solid fa-arrow-right"></i>
            </div>
          </button>

          <button 
            onClick={() => onNavigate(ViewType.VOICE)}
            className="group relative overflow-hidden rounded-[2rem] md:rounded-[3rem] p-6 md:p-12 text-left bg-gradient-to-br from-indigo-600 to-purple-700 border border-white/10 transition-all duration-500 hover:shadow-[0_20px_50px_rgba(79,70,229,0.3)] hover:-translate-y-2 active:scale-[0.98]"
          >
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-black/20 flex items-center justify-center mb-6 md:mb-10 border border-white/20">
              <i className="fa-solid fa-microphone text-xl md:text-2xl text-white"></i>
            </div>
            <h3 className="text-2xl md:text-4xl font-black mb-3 md:mb-6 text-white tracking-tight">{t.voiceCardTitle}</h3>
            <p className="text-xs md:text-lg font-medium mb-8 text-white/70 leading-snug">{t.voiceCardDesc}</p>
            <div className="flex items-center gap-3 text-[8px] md:text-[10px] font-black uppercase tracking-widest text-white group-hover:gap-6 transition-all">
              {user.language === 'vi' ? 'HỘI THOẠI AI' : 'AI TALK'} <i className="fa-solid fa-arrow-right"></i>
            </div>
          </button>
        </div>

        {/* Trending Careers Section */}
        <div className="mb-12 animate-reveal stagger-2">
          <h4 className="text-[9px] font-black uppercase tracking-[0.5em] mb-8 flex items-center gap-3 text-white/50">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></span>
            {t.trending}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {trendingTopics.map((topic, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/5 glass transition-all hover:bg-white/10">
                <div className={`w-10 h-10 ${topic.color} rounded-lg flex items-center justify-center mb-4 shadow-lg`}>
                  <i className={`fa-solid ${topic.icon} text-white`}></i>
                </div>
                <div className="text-sm font-black text-white mb-1 uppercase tracking-tight">{topic.label}</div>
                <div className="text-[8px] font-bold text-indigo-400 uppercase tracking-widest">{topic.trend}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Quote - Simplified for Mobile */}
        <div className="pb-12 animate-reveal stagger-3">
          <div className="p-8 rounded-[2rem] bg-white/5 border border-white/5 text-center">
            <p className="text-lg md:text-2xl font-black italic mb-4 leading-tight">"{quote.text}"</p>
            <span className="text-[8px] font-black uppercase tracking-widest opacity-30">— {quote.author}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
