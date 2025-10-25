import React, { useState } from 'react';
import { DownloadPage } from './components/DownloadPage';
import { LivePage } from './components/LivePage';
import { SettingsPage } from './components/SettingsPage';
import { AnalyzePage } from './components/AnalyzePage';
import { Tabs, Tab } from './components/ui/Tabs';
import { DownloadCloud, Video, Settings, Sparkles } from 'lucide-react';

type View = 'download' | 'live' | 'analyze' | 'settings';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('download');

  const tabs: Tab[] = [
    { id: 'download', label: '下载', icon: DownloadCloud },
    { id: 'live', label: '直播', icon: Video },
    { id: 'analyze', label: 'AI分析', icon: Sparkles },
    { id: 'settings', label: '设置', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center font-sans p-4">
      <div className="w-full max-w-lg mx-auto">
        <header className="text-center mb-6">
          <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-blue-400 dark:to-cyan-300 pb-2">
            抖音下载
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">一个简约高效的视频下载工具</p>
        </header>

        <main className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-2xl border border-white/30 dark:border-slate-700/50 rounded-3xl shadow-2xl shadow-blue-500/10 transition-all duration-300">
          <div className="p-2 border-b border-slate-200/80 dark:border-slate-700/60">
             <Tabs tabs={tabs} activeTabId={activeView} onTabClick={(id) => setActiveView(id as View)} />
          </div>
          <div className="p-6 sm:p-8 min-h-[380px]">
            {activeView === 'download' && <DownloadPage />}
            {activeView === 'live' && <LivePage />}
            {activeView === 'analyze' && <AnalyzePage />}
            {activeView === 'settings' && <SettingsPage />}
          </div>
        </main>
        
        <footer className="text-center mt-8 text-sm text-slate-500 dark:text-slate-500">
          <p>&copy; {new Date().getFullYear()} 抖音下载器. 仅供学习和娱乐使用.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;