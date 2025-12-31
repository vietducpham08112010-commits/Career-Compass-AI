
import React, { useState, useEffect } from 'react';
import { UserProfile, ViewType, translations, careerQuotes } from '../types.ts';
import { Logo } from './Logo.tsx';

interface DashboardProps {
  user: UserProfile;
  onNavigate: (view: ViewType) => void;
  onNewChat: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate, onNewChat }) => {
  const t = translations['vi'];
  const [quote, setQuote] = useState(careerQuotes[0]);

  useEffect(() => {
    const randomQuote = careerQuotes[Math.floor(Math.random() * careerQuotes.length)];
    setQuote(randomQuote);
  }, []);

  return (
    <div className="flex flex-col h-full w-full relative overflow-hidden bg-transparent">
      {/* FIXED HEADER */}
      <header className="flex-shrink-0 z-20 px-6 py-10 md:px-16 md:py-16 glass border-b border-white/5 bg-black/40">
        <div className="max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-4 mb-10">
            <span className="h-[2px] w-12 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"></span>
            <span className="text-[10px] md:text-[12px] font-[1000] uppercase tracking-[0.5em] text-indigo-400">{t.homeTitle}</span>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-12">
            <div className="animate-reveal space-y-8">
              <div className="flex flex-col gap-4">
                <span className="text-white/40 text-xl md:text-3xl font-semibold italic tracking-tight block">
                  {t.heroGreeting}
                </span>
                <h1 className="text-5xl sm:text-6xl md:text-8xl lg:text-9xl font-[1000] tracking-tighter leading-[0.9] shimmer-text uppercase">
                  CAREER COMPASS AI
                </h1>
              </div>
              <p className="text-base md:text-2xl text-white/30 max-w-2xl leading-relaxed font-medium italic">
                {t.heroSubtitle}
              </p>
            </div>
            
            <div className="hidden lg:flex items-center gap-4 px-8 py-5 bg-white/5 border border-white/10 rounded-[2rem] glass shadow-2xl">
              <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_#10b981]"></div>
              <span className="text-[12px] font-black text-white/50 uppercase tracking-[0.3em]">{t.aiCoachActive}</span>
            </div>
          </div>
        </div>
      </header>

      {/* SCROLLABLE CONTENT */}
      <div className="flex-1 overflow-y-auto scroll-smooth no-scrollbar p-6 md:p-16">
        <div className="max-w-7xl mx-auto w-full space-y-20 md:space-y-32 pb-32">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 animate-reveal" style={{ animationDelay: '0.2s' }}>
            <button 
              onClick={onNewChat}
              className="group relative flex flex-col items-start p-12 md:p-16 rounded-[4.5rem] bg-white/[0.03] border border-white/10 hover:border-indigo-500/50 hover:bg-white/[0.06] transition-all duration-700 text-left glass shadow-2xl overflow-hidden hover:-translate-y-4"
            >
              <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 group-hover:bg-indigo-600/20 transition-all duration-1000"></div>
              
              <div className="relative z-10 w-24 h-24 md:w-32 md:h-32 rounded-[2.5rem] bg-black border border-white/10 flex items-center justify-center mb-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-2xl shadow-indigo-500/20">
                <Logo size={80} />
              </div>
              
              <div className="relative z-10">
                <h3 className="text-4xl md:text-6xl font-[1000] mb-6 tracking-tighter uppercase text-white group-hover:text-indigo-400 transition-colors leading-none">{t.chatCardTitle}</h3>
                <p className="text-white/30 text-lg md:text-2xl mb-14 leading-relaxed font-medium group-hover:text-white/60 transition-colors max-w-sm">{t.chatCardDesc}</p>
                <div className="flex items-center gap-6 text-[13px] font-black uppercase tracking-[0.5em] text-indigo-400 group-hover:gap-12 transition-all">
                  {t.exploreMore} <i className="fa-solid fa-arrow-right-long text-3xl"></i>
                </div>
              </div>
            </button>

            <button 
              onClick={() => onNavigate(ViewType.VOICE)}
              className="group relative flex flex-col items-start p-12 md:p-16 rounded-[4.5rem] bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/30 transition-all duration-700 text-left shadow-[0_60px_120px_-20px_rgba(99,102,241,0.5)] overflow-hidden hover:-translate-y-4"
            >
              <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-400/20 rounded-full blur-[140px] translate-y-1/2 -translate-x-1/2"></div>
              
              <div className="relative z-10 w-24 h-24 md:w-32 md:h-32 rounded-[2.5rem] bg-white/10 backdrop-blur-md flex items-center justify-center mb-12 group-hover:scale-110 transition-transform duration-500 border border-white/20 shadow-2xl">
                <i className="fa-solid fa-microphone-lines text-5xl md:text-7xl text-white"></i>
              </div>
              
              <div className="relative z-10">
                <h3 className="text-4xl md:text-6xl font-[1000] mb-6 tracking-tighter text-white uppercase group-hover:translate-x-6 transition-transform leading-none">{t.voiceCardTitle}</h3>
                <p className="text-white/80 text-lg md:text-2xl mb-14 leading-relaxed font-medium group-hover:text-white transition-colors max-w-sm">{t.voiceCardDesc}</p>
                <div className="flex items-center gap-6 text-[13px] font-black uppercase tracking-[0.5em] text-white group-hover:gap-12 transition-all">
                  {t.exploreMore} <i className="fa-solid fa-arrow-right-long text-3xl"></i>
                </div>
              </div>
            </button>
          </div>

          <section className="animate-reveal" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center justify-between mb-16">
              <h4 className="text-[14px] font-[1000] uppercase tracking-[0.8em] text-white/20 flex items-center gap-5">
                <span className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_10px_#6366f1]"></span>
                {t.trending}
              </h4>
              <div className="h-[1px] flex-1 bg-white/10 ml-12"></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
              {[
                { label: 'Kỹ sư AI', trend: '+245%', icon: 'fa-brain', color: 'text-indigo-400' },
                { label: 'Kinh tế Xanh', trend: '+182%', icon: 'fa-leaf', color: 'text-emerald-400' },
                { label: 'An ninh mạng', trend: '+128%', icon: 'fa-user-shield', color: 'text-cyan-400' }
              ].map((item, i) => (
                <div key={i} className="group p-12 rounded-[3.5rem] bg-white/[0.02] border border-white/5 flex items-center gap-10 glass hover:bg-white/[0.05] transition-all shadow-xl hover:border-white/10">
                  <div className={`w-20 h-20 md:w-24 md:h-24 rounded-[2rem] bg-white/[0.04] flex items-center justify-center ${item.color} border border-white/5 group-hover:scale-110 transition-all`}>
                    <i className={`fa-solid ${item.icon} text-3xl md:text-4xl`}></i>
                  </div>
                  <div>
                    <div className="font-[1000] text-[18px] md:text-[22px] uppercase tracking-tighter text-white/80 group-hover:text-white transition-colors">{item.label}</div>
                    <div className={`text-[14px] md:text-[16px] font-black tracking-widest ${item.color}`}>{item.trend}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <footer className="pt-10 animate-reveal" style={{ animationDelay: '0.6s' }}>
            <div className="relative p-16 md:p-40 rounded-[6rem] md:rounded-[8rem] bg-gradient-to-br from-white/[0.04] to-transparent border border-white/[0.1] text-center glass overflow-hidden shadow-2xl">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
              <i className="fa-solid fa-quote-left text-8xl md:text-[10rem] text-indigo-500/10 mb-16 block"></i>
              <p className="text-3xl sm:text-5xl md:text-8xl font-[1000] italic mb-16 leading-[1.1] shimmer-text tracking-tighter">
                "{quote.text}"
              </p>
              <div className="flex items-center justify-center gap-10">
                <span className="h-[1px] w-24 bg-white/10"></span>
                <span className="text-[14px] md:text-[18px] font-[1000] uppercase tracking-[1em] text-white/30">{quote.author}</span>
                <span className="h-[1px] w-24 bg-white/10"></span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
