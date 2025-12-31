
import React, { useState } from 'react';
import { ViewType, UserProfile, Language, translations, ChatSession } from '../types.ts';
import { Logo } from './Logo.tsx';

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
  onUpdateUser: (updatedUser: Partial<UserProfile>) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, setView, user, onLogout, language, setLanguage, sessions, activeSessionId, onSelectSession, onNewChat, isOpen, onClose, onUpdateUser
}) => {
  const t = translations['vi'];
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempName, setTempName] = useState(user?.name || '');

  const handleUpdateAvatar = () => {
    const newSeed = Math.random().toString(36).substring(7);
    onUpdateUser({ 
      avatarSeed: newSeed,
      avatar: `https://api.dicebear.com/9.x/lorelei/svg?seed=${newSeed}&backgroundColor=b6e3f4,c0aede,d1d4f9`
    });
  };

  const handleSaveProfile = () => {
    onUpdateUser({ name: tempName });
    setIsEditingProfile(false);
  };

  return (
    <aside className={`
      fixed inset-y-0 left-0 z-[70] w-72 bg-[#050508] border-r border-white/5 flex flex-col 
      transition-transform duration-500 lg:relative lg:translate-x-0
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    `}>
      <div className="p-8 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-black/40 border border-white/10 p-2 rounded-xl">
            <Logo size={32} />
          </div>
          <span className="font-[1000] text-[13px] uppercase tracking-tighter shimmer-text">CAREER COMPASS AI</span>
        </div>
        <button onClick={onClose} className="lg:hidden text-white/40"><i className="fa-solid fa-xmark text-xl"></i></button>
      </div>

      <div className="px-4 mt-10 space-y-4">
        <button 
          onClick={() => { setView(ViewType.DASHBOARD); onClose(); }}
          className={`w-full flex items-center gap-4 px-6 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition-all border ${currentView === ViewType.DASHBOARD ? 'bg-white text-black border-white' : 'text-white/30 border-transparent hover:bg-white/5 hover:text-white'}`}
        >
          <i className="fa-solid fa-house-chimney-window"></i>
          {t.homeTitle}
        </button>
        <button 
          onClick={onNewChat}
          className="w-full flex items-center gap-4 px-6 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] bg-indigo-600 text-white shadow-[0_20px_40px_-10px_rgba(99,102,241,0.4)] hover:bg-indigo-500 transition-all border border-indigo-400/20"
        >
          <i className="fa-solid fa-plus-circle"></i>
          {t.newChat}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto mt-12 px-4 no-scrollbar">
        <p className="text-[9px] font-black text-white/10 uppercase tracking-[0.6em] mb-6 px-6">Phiên làm việc</p>
        <div className="space-y-2">
          {sessions.map(s => (
            <button
              key={s.id}
              onClick={() => { onSelectSession(s.id); onClose(); }}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[10px] font-bold truncate tracking-wider text-left transition-all border ${activeSessionId === s.id && currentView === ViewType.CHAT ? 'bg-white/[0.04] text-white border-white/10' : 'text-white/20 border-transparent hover:text-white hover:bg-white/[0.02]'}`}
            >
              <div className={`w-1.5 h-1.5 rounded-full ${activeSessionId === s.id ? 'bg-indigo-400 animate-pulse' : 'bg-white/10'}`}></div>
              {s.title}
            </button>
          ))}
          {sessions.length === 0 && (
            <p className="px-6 text-[10px] font-bold text-white/5 italic">Chưa có lịch sử</p>
          )}
        </div>
      </div>

      {/* Profile Section - Cá nhân hóa */}
      <div className="p-6 border-t border-white/5 bg-black/20">
        {isEditingProfile ? (
          <div className="space-y-4 animate-reveal">
            <input 
              type="text" 
              value={tempName} 
              onChange={e => setTempName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold focus:outline-none focus:border-indigo-500"
              autoFocus
            />
            <div className="flex gap-2">
              <button onClick={handleSaveProfile} className="flex-1 bg-white text-black text-[9px] font-black py-2 rounded-lg uppercase tracking-widest">Lưu</button>
              <button onClick={() => setIsEditingProfile(false)} className="flex-1 bg-white/5 text-white/40 text-[9px] font-black py-2 rounded-lg uppercase tracking-widest">Hủy</button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 group">
              <div className="relative cursor-pointer" onClick={handleUpdateAvatar}>
                <img src={user?.avatar} className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 group-hover:scale-105 transition-transform" alt="" />
                <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <i className="fa-solid fa-sync text-[10px]"></i>
                </div>
              </div>
              <div className="max-w-[110px] cursor-pointer" onClick={() => setIsEditingProfile(true)}>
                <p className="text-[12px] font-black truncate text-white hover:text-indigo-400 transition-colors">{user?.name}</p>
                <p className="text-[8px] text-white/20 font-black uppercase tracking-widest flex items-center gap-1">
                  Hội viên VIP <i className="fa-solid fa-pen text-[7px]"></i>
                </p>
              </div>
            </div>
            <button onClick={onLogout} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/20 hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20"><i className="fa-solid fa-power-off"></i></button>
          </div>
        )}
      </div>
    </aside>
  );
};
