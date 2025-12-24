
import React from 'react';
import { ViewType, UserProfile, Language, translations, ChatSession } from '../types';
import { Logo } from './Logo';

interface SidebarProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  user: UserProfile | null;
  onLogout: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, setView, user, onLogout, language, setLanguage, sessions, activeSessionId, onSelectSession, onNewChat, isOpen, onClose
}) => {
  const t = translations[language];

  return (
    <aside className={`
      fixed inset-y-0 left-0 z-[70] w-80 bg-[#0a0a0a] text-white flex flex-col border-r border-white/10 
      transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) lg:relative lg:translate-x-0
      ${isOpen ? 'translate-x-0 shadow-[20px_0_100px_rgba(0,0,0,0.8)]' : '-translate-x-full'}
    `}>
      {/* Branding Section */}
      <div className="p-8 pb-6 flex items-start justify-between">
        <button 
          onClick={() => { setView(ViewType.DASHBOARD); onClose(); }}
          className="flex flex-col items-start gap-4 group text-left"
        >
          <div className="bg-white/10 p-3 rounded-2xl group-hover:bg-white group-hover:text-black transition-all duration-700 shadow-2xl shadow-white/5">
            <Logo size={32} dark={currentView === ViewType.DASHBOARD} />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl tracking-tighter leading-none mb-1">Career Compass</span>
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white/30">
              {language === 'vi' ? 'ĐỊNH HÌNH TƯƠNG LAI' : 'DEFINING YOUR FUTURE'}
            </span>
          </div>
        </button>

        <button onClick={onClose} className="lg:hidden p-3 bg-white/5 rounded-xl text-white/40 hover:text-white transition-colors">
          <i className="fa-solid fa-xmark text-xl"></i>
        </button>
      </div>

      {/* Navigation */}
      <div className="px-6 mb-8 mt-4">
        <nav className="space-y-3">
          <button 
            onClick={() => { setView(ViewType.DASHBOARD); onClose(); }}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-500 ${currentView === ViewType.DASHBOARD ? 'bg-white text-black shadow-2xl scale-[1.02]' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
          >
            <i className="fa-solid fa-house-chimney text-sm"></i>
            <span className="text-[10px] font-black uppercase tracking-widest">{t.homeTitle}</span>
          </button>

          <button 
            onClick={onNewChat}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-500 bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 hover:shadow-indigo-600/50 hover:scale-[1.02] active:scale-95`}
          >
            <i className="fa-solid fa-sparkles text-sm animate-pulse"></i>
            <span className="text-[10px] font-black uppercase tracking-widest">{t.newChat}</span>
          </button>
          
          <button 
            onClick={() => { setView(ViewType.VOICE); onClose(); }}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-500 ${currentView === ViewType.VOICE ? 'bg-white text-black shadow-2xl scale-[1.02]' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
          >
            <i className="fa-solid fa-microphone-lines text-sm"></i>
            <span className="text-[10px] font-black uppercase tracking-widest">{t.voiceTitle}</span>
          </button>
        </nav>
      </div>

      {/* Chat History Section */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-4 mb-4">
        <div className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em] mb-6 ml-6">
          {t.chatHistory}
        </div>
        <div className="space-y-2">
          {sessions.length === 0 ? (
            <div className="text-[10px] text-white/10 font-bold uppercase tracking-widest ml-6 py-4">{t.emptyHistory}</div>
          ) : (
            sessions.map(session => (
              <button
                key={session.id}
                onClick={() => { onSelectSession(session.id); onClose(); }}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-left transition-all duration-500 group border border-transparent ${activeSessionId === session.id && currentView === ViewType.CHAT ? 'bg-white/5 text-white border-white/10' : 'text-white/30 hover:bg-white/5 hover:text-white'}`}
              >
                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeSessionId === session.id && currentView === ViewType.CHAT ? 'bg-indigo-400 animate-pulse shadow-[0_0_10px_#6366f1]' : 'bg-white/10'}`}></div>
                <span className="text-[10px] font-bold truncate leading-none uppercase tracking-wider">{session.title}</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* User & Settings Section */}
      <div className="p-8 space-y-6 bg-gradient-to-t from-black to-transparent border-t border-white/5">
        <div className="bg-white/5 rounded-2xl p-1 flex gap-1 border border-white/10 glass">
          {['vi', 'en'].map(l => (
            <button 
              key={l}
              onClick={() => setLanguage(l as Language)}
              className={`flex-1 py-2 text-[9px] font-black rounded-xl transition-all duration-500 ${language === l ? 'bg-white text-black shadow-lg' : 'text-white/30 hover:text-white'}`}
            >
              {l === 'vi' ? 'TIẾNG VIỆT' : 'ENGLISH'}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3 p-1">
            <div className="relative">
              <img src={user?.avatar} alt="User" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 shadow-lg" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-[2px] border-black rounded-full"></div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-black truncate leading-none mb-1 uppercase tracking-widest">{user?.name}</p>
              <p className="text-[8px] text-white/30 truncate uppercase tracking-[0.2em] font-black">{t.strategyMindset}</p>
            </div>
          </div>

          <button 
            onClick={onLogout}
            className="flex items-center gap-3 text-white/30 hover:text-rose-400 font-black text-[9px] px-3 py-2.5 rounded-xl hover:bg-white/5 transition-all uppercase tracking-[0.3em]"
          >
            <i className="fa-solid fa-power-off text-[10px]"></i>
            {t.signOut}
          </button>
        </div>
      </div>
    </aside>
  );
};
