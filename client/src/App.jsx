import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { Tasks } from './pages/Tasks';
import { Notes } from './pages/Notes';
import { Planner } from './pages/Planner';
import { ExamPrep } from './pages/ExamPrep';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { AIChat } from './pages/AIChat';
import { Analytics } from './pages/Analytics';
import { PomodoroWidget } from './components/PomodoroWidget';

const AppContent = () => {
  const { token, loading } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading && token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Forging Dashboard State...</p>
      </div>
    );
  }

  // Auth Guard
  if (!token) {
    return <Auth />;
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
      {activeTab === 'tasks' && <Tasks />}
      {activeTab === 'notes' && <Notes />}
      {activeTab === 'planner' && <Planner />}
      {activeTab === 'examprep' && <ExamPrep />}
      {activeTab === 'flashcards' && <FlashcardsPage />}
      {activeTab === 'aiassistant' && <AIChat />}
      {activeTab === 'analytics' && <Analytics />}
      
      {/* Floating Pomodoro Timer */}
      <PomodoroWidget />
    </Layout>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
