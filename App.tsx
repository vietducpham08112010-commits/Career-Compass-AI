import React, { useState } from 'react';
import { Auth } from './components/Auth.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { Dashboard } from './components/Dashboard.tsx';
import { ChatInterface } from './components/ChatInterface.tsx';
import { VoiceInterface } from './components/VoiceInterface.tsx';
import { ViewType, UserProfile, Language, ChatSession } from './types.ts';

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>(ViewType.AUTH);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [language, setLanguage] = useState<Language>('vi');
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogin = (profile: UserProfile) => {
    setUser(profile);
    setView(ViewType.DASHBOARD);
  };

  const handleLogout = () => {
    setUser(null);
    setView(ViewType.AUTH);
    setActiveSessionId(null);
  };

  const navigateToView = (v: ViewType) => {
    setView(v);
    setIsSidebarOpen(false);
  };

  const startNewChat = () => {
    const newId = Date.now().toString();
    setActiveSessionId(newId);
    setView(ViewType.CHAT);
  };

  const selectSession = (id: string) => {
    setActiveSessionId(id);
    setView(ViewType.CHAT);
  };

  const updateSession = (id: string, messages: any[]) => {
    setSessions(prev => {
      const idx = prev.findIndex(s => s.id === id);
      // Generate a title from the first user message if available
      const title = messages.find(m => m.role === 'user')?.text?.substring(0, 30) + (messages.length > 1 ? '...' : '') || 'Hội thoại mới';
      
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], messages, lastUpdated: new Date() };
        if (updated[idx].title === 'Hội thoại mới' && title !== 'Hội thoại mới') {
          updated[idx].title = title;
        }
        return updated;
      }
      return [{ id, title, messages, lastUpdated: new Date() }, ...prev];
    });
  };

  // Màn hình AUTH là mặc định nếu không có user
  if (view === ViewType.AUTH || !user) {
    return (
      <div className="w-full h-full">
        <Auth 
          onLogin={handleLogin} 
          language={language} 
          setLanguage={setLanguage} 
        />
      </div>
    );
  }

  const renderContent = () => {
    switch (view) {
      case ViewType.DASHBOARD:
        return <Dashboard user={user} onNavigate={navigateToView} onNewChat={startNewChat} />;
      case ViewType.CHAT:
        // Ensure we have a valid session ID for chat
        const safeSessionId = activeSessionId || Date.now().toString();
        if (!activeSessionId) setActiveSessionId(safeSessionId);
        
        return (
          <ChatInterface 
            user={user} 
            sessionId={safeSessionId} 
            initialMessages={sessions.find(s => s.id === safeSessionId)?.messages}
            onUpdateSession={updateSession}
            onNavigateToVoice={() => navigateToView(ViewType.VOICE)}
          />
        );
      case ViewType.VOICE:
        return <VoiceInterface user={user} onNavigate={navigateToView} />;
      default:
        return <Dashboard user={user} onNavigate={navigateToView} onNewChat={startNewChat} />;
    }
  };

  return (
    <div className="flex h-screen bg-transparent selection:bg-indigo-500/30 overflow-hidden w-full">
      <button 
        onClick={() => setIsSidebarOpen(true)}
        className="lg:hidden fixed top-6 left-6 z-[60] w-12 h-12 bg-white/5 glass rounded-2xl flex items-center justify-center text-white border border-white/20 hover:bg-white/10 transition-colors"
      >
        <i className="fa-solid fa-bars-staggered"></i>
      </button>

      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      <Sidebar 
        currentView={view} 
        setView={navigateToView} 
        user={user} 
        onLogout={handleLogout}
        language={language}
        setLanguage={setLanguage}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={selectSession}
        onNewChat={startNewChat}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onUpdateUser={(updated) => setUser({...user, ...updated})}
      />
      
      <main className="flex-1 flex flex-col min-w-0 w-full relative h-full overflow-hidden">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;