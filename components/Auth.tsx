
import React, { useState } from 'react';
import { UserProfile, Language, translations } from '../types';
import { Logo } from './Logo';

interface AuthProps {
  onLogin: (user: UserProfile) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin, language, setLanguage }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const t = translations[language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({
      name: email.split('@')[0] || (language === 'vi' ? 'Người dùng' : 'User'),
      email: email || 'user@example.com',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email || 'user'}&backgroundColor=b6e3f4`,
      language
    });
  };

  const handleGuestLogin = () => {
    onLogin({
      name: language === 'vi' ? 'Khách' : 'Guest',
      email: 'guest@careercompass.ai',
      avatar: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=Buddy&backgroundColor=d1d4f9',
      language
    });
  };

  const handleGoogleLogin = () => {
    onLogin({
      name: 'Google User',
      email: 'user@gmail.com',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=google&backgroundColor=c0aede',
      language
    });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-black p-4 md:p-10 relative overflow-y-auto custom-scrollbar">
      {/* Background Decorative Blobs */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse pointer-events-none"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-white/5 rounded-full blur-[100px] animate-pulse-slow pointer-events-none"></div>

      <div className="bg-white rounded-[3rem] md:rounded-[4rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] w-full max-w-md p-8 md:p-14 overflow-hidden relative z-10 border border-white/10 animate-reveal">
        <div className="absolute top-8 right-10 flex gap-2">
          {['vi', 'en'].map(l => (
            <button 
              key={l}
              onClick={() => setLanguage(l as Language)}
              className={`text-[10px] font-black px-3 py-1.5 rounded-full transition-all duration-300 ${language === l ? 'bg-black text-white' : 'text-slate-300 hover:text-black hover:bg-slate-50'}`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="mb-10 text-center">
          <div className="flex justify-center mb-8">
            <div className="bg-black p-5 rounded-[2.5rem] shadow-2xl hover:scale-105 transition-transform duration-500 cursor-pointer group">
              <Logo size={65} className="group-hover:rotate-12 transition-transform duration-500" />
            </div>
          </div>
          <h1 className="text-3xl font-[900] text-black tracking-tighter mb-2">{t.appTitle}</h1>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em]">{t.tagline}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-6 py-4 rounded-[1.8rem] bg-slate-50 border border-slate-100 focus:bg-white focus:outline-none focus:ring-4 focus:ring-black/5 focus:border-black transition-all text-black font-bold text-sm"
              placeholder="ten@email.com"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{language === 'vi' ? 'Mật khẩu' : 'Password'}</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-6 py-4 rounded-[1.8rem] bg-slate-50 border border-slate-100 focus:bg-white focus:outline-none focus:ring-4 focus:ring-black/5 focus:border-black transition-all text-black font-bold text-sm"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-black hover:bg-slate-900 text-white font-black py-5 rounded-[2rem] shadow-2xl shadow-black/20 transition-all transform hover:-translate-y-1 active:scale-95 tracking-widest uppercase text-xs mt-4"
          >
            {isLogin ? t.signIn : t.signUp}
          </button>
        </form>

        <div className="my-6 flex items-center gap-4">
          <div className="h-px bg-slate-100 flex-1"></div>
          <span className="text-[9px] text-slate-300 font-black uppercase tracking-widest">{language === 'vi' ? 'Hoặc' : 'Or'}</span>
          <div className="h-px bg-slate-100 flex-1"></div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <button 
            onClick={handleGoogleLogin}
            className="w-full bg-white border border-slate-100 hover:bg-slate-50 text-black font-black py-4 rounded-[1.8rem] shadow-sm transition-all flex items-center justify-center gap-4 active:scale-95 text-[10px] uppercase tracking-widest"
          >
            <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-5 h-5" alt="Google" />
            {t.googleSignIn}
          </button>
          
          <button 
            onClick={handleGuestLogin}
            className="w-full bg-slate-50 hover:bg-slate-100 text-slate-500 font-black py-4 rounded-[1.8rem] transition-all flex items-center justify-center gap-4 active:scale-95 text-[10px] uppercase tracking-widest"
          >
            <i className="fa-solid fa-user-secret text-sm"></i>
            {t.guestSignIn}
          </button>
        </div>

        <p className="text-center text-slate-400 text-xs mt-8 font-bold">
          {isLogin ? t.dontHaveAccount : t.alreadyHaveAccount}{' '}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-black font-black hover:underline underline-offset-4 decoration-2 ml-1"
          >
            {isLogin ? (language === 'vi' ? 'Đăng ký' : 'Sign Up') : (language === 'vi' ? 'Đăng nhập' : 'Sign In')}
          </button>
        </p>
      </div>
    </div>
  );
};
