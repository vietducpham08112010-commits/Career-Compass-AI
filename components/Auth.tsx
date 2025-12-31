
import React, { useState } from 'react';
import { UserProfile, Language, translations } from '../types.ts';
import { Logo } from './Logo.tsx';

interface AuthProps {
  onLogin: (user: UserProfile) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin, language, setLanguage }) => {
  const [email, setEmail] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const t = translations[language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const seed = email || 'guest' + Math.random().toString(36).substring(7);
    onLogin({
      name: email.split('@')[0] || 'Member',
      email: email || 'guest@careercompass.ai',
      avatarSeed: seed,
      avatar: `https://api.dicebear.com/9.x/lorelei/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9`,
      language
    });
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Blur Spheres */}
      <div className="fixed top-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse"></div>
      <div className="fixed bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="w-full max-w-[460px] z-10 animate-reveal">
        <div className="bg-[#ffffff03] border border-white/10 rounded-[3rem] p-10 md:p-14 glass shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] relative overflow-hidden">
          {/* Subtle top light bar */}
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
          
          <div className="text-center mb-12">
            <div className="flex justify-center mb-8">
              <div className="bg-black/40 p-5 rounded-[2rem] border border-white/10 shadow-2xl transition-transform hover:scale-110 active:scale-95 cursor-pointer">
                <Logo size={64} />
              </div>
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-white mb-2 uppercase shimmer-text">{t.appTitle}</h1>
            <p className="text-[10px] font-black uppercase tracking-[0.6em] text-white/30">{t.tagline}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40 ml-4">Tài khoản truy cập</label>
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-indigo-400 transition-colors">
                  <i className="fa-solid fa-envelope"></i>
                </div>
                <input 
                  type="email" 
                  required 
                  placeholder="email@example.com"
                  className="w-full bg-white/5 border border-white/10 focus:border-indigo-500/40 focus:outline-none py-4 pl-14 pr-6 rounded-2xl text-sm font-bold transition-all text-white placeholder:text-white/10"
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-white text-black font-black py-5 rounded-2xl text-[12px] uppercase tracking-[0.3em] shadow-[0_20px_40px_-10px_rgba(255,255,255,0.2)] hover:bg-indigo-50 active:scale-[0.98] transition-all duration-300"
            >
              {mode === 'login' ? t.signIn : t.signUp}
            </button>

            <div className="relative flex items-center py-4">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-4 text-[9px] font-black text-white/10 uppercase tracking-widest">Đăng nhập nhanh</span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>
            
            <button 
              type="button" 
              onClick={handleSubmit}
              className="w-full flex items-center justify-center gap-4 bg-white/[0.03] border border-white/5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all text-white/40 hover:text-white group"
            >
              <i className="fa-solid fa-user-astronaut text-indigo-400"></i>
              Truy cập với tư cách Khách
            </button>
          </form>

          <div className="mt-10 text-center">
             <p className="text-[10px] font-black tracking-[0.1em] text-white/20 uppercase">
              {mode === 'login' ? t.dontHaveAccount : t.alreadyHaveAccount}
              <button 
                type="button"
                onClick={() => setMode(mode === 'login' ? 'register' : 'login')} 
                className="text-indigo-400 hover:text-indigo-300 font-black uppercase ml-2 transition-all"
              >
                {mode === 'login' ? t.signUp : t.signIn}
              </button>
            </p>
          </div>
        </div>
        
        <div className="mt-12 flex flex-col items-center gap-4 opacity-20 hover:opacity-100 transition-opacity">
          <p className="text-[9px] font-black text-white tracking-[0.5em] uppercase">Powered by Gemini Pro Core</p>
          <div className="flex gap-6">
            <i className="fa-brands fa-google text-xs"></i>
            <i className="fa-brands fa-react text-xs"></i>
            <i className="fa-solid fa-bolt-lightning text-xs"></i>
          </div>
        </div>
      </div>
    </div>
  );
};
