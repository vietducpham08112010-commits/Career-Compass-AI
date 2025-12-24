
import React, { useState, useEffect } from 'react';
import { Auth } from './components/Auth';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ChatInterface } from './components/ChatInterface';
import { VoiceInterface } from './components/VoiceInterface';
import { ViewType, UserProfile, Language, ChatSession } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>(ViewType.AUTH);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [language, setLanguage] = useState<Language>('vi');
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogin = (profile: UserProfile) => {
    setUser({ ...profile, language });
    setView(ViewType.DASHBOARD);
  };

  const handleLogout = () => {
    setUser(null);
    setView(ViewType.AUTH);
    setIsSidebarOpen(false);
  };

  const toggleLanguage = (lang: Language) => {
    setLanguage(lang);
    if (user) {
      setUser({ ...user, language: lang });
    }
  };

  const startNewChat = () => {
    const newId = Date.now().toString();
    setActiveSessionId(newId);
    setView(ViewType.CHAT);
    setIsSidebarOpen(false);
  };

  const selectSession = (id: string) => {
    setActiveSessionId(id);
    setView(ViewType.CHAT);
    setIsSidebarOpen(false);
  };

  const updateSession = (id: string, messages: any[]) => {
    setSessions(prev => {
      const existingIdx = prev.findIndex(s => s.id === id);
      const title = messages[1]?.text?.substring(0, 30) + (messages[1]?.text?.length > 30 ? '...' : '') || (language === 'vi' ? 'Hội thoại mới' : 'New Session');
      
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = { ...updated[existingIdx], messages, lastUpdated: new Date() };
        return updated;
      }
      
      return [{ id, title, messages, lastUpdated: new Date() }, ...prev];
    });
  };

  const navigateToView = (v: ViewType) => {
    setView(v);
    setIsSidebarOpen(false);
    // Cuộn lên đầu trang khi chuyển view
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (view === ViewType.AUTH) {
    return <Auth onLogin={handleLogin} language={language} setLanguage={setLanguage} />;
  }

  const activeSession = sessions.find(s => s.id === activeSessionId);

  const renderContent = () => {
    switch (view) {
      case ViewType.DASHBOARD:
        return <Dashboard user={user!} onNavigate={navigateToView} onNewChat={startNewChat} />;
      case ViewType.CHAT:
        return (
          <ChatInterface 
            user={user!} 
            sessionId={activeSessionId!} 
            initialMessages={activeSession?.messages}
            onUpdateSession={updateSession}
            onNavigateToVoice={() => navigateToView(ViewType.VOICE)}
          />
        );
      case ViewType.VOICE:
        return <VoiceInterface user={user!} />;
      default:
        return <Dashboard user={user!} onNavigate={navigateToView} onNewChat={startNewChat} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-transparent selection:bg-indigo-500/30">
      {/* Mobile Sidebar Toggle - Trôi nổi cho Mobile */}
      {/* Fix: Removed view !== ViewType.AUTH because the early return ensures view is not AUTH here */}
      {!isSidebarOpen && (
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="lg:hidden fixed top-6 left-6 z-[60] w-12 h-12 bg-white/10 glass rounded-2xl flex items-center justify-center text-white border border-white/20 active:scale-90 transition-all shadow-xl"
        >
          <i className="fa-solid fa-bars-staggered"></i>
        </button>
      )}

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar 
        currentView={view} 
        setView={navigateToView} 
        user={user} 
        onLogout={handleLogout}
        language={language}
        setLanguage={toggleLanguage}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={selectSession}
        onNewChat={startNewChat}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 flex flex-col min-w-0 w-full">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
