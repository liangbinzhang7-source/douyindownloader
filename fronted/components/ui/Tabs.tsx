import React from 'react';
import type { LucideProps } from 'lucide-react';

export interface Tab {
  id: string;
  label: string;
  icon?: React.ComponentType<LucideProps>;
}

interface TabsProps {
  tabs: Tab[];
  activeTabId: string;
  onTabClick: (id: string) => void;
  variant?: 'underline' | 'pills';
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTabId, onTabClick, variant = 'underline' }) => {
  const containerClasses = {
    underline: 'flex space-x-2',
    pills: 'flex space-x-1 bg-slate-200/70 dark:bg-slate-900/50 p-1 rounded-xl',
  };

  const tabClasses = (isActive: boolean) => {
    const base = 'w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg cursor-pointer transition-all duration-300 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-800';

    const underlineInactive = 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700/60';
    const underlineActive = 'bg-white dark:bg-slate-700/80 text-blue-600 dark:text-blue-400 shadow-sm';
    
    const pillsInactive = 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-600/50';
    const pillsActive = 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm';
    
    if (variant === 'pills') {
        return `${base} ${isActive ? pillsActive : pillsInactive}`;
    }
    
    return `${base} ${isActive ? underlineActive : underlineInactive}`;
  };


  return (
    <nav className={containerClasses[variant]} aria-label="Tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabClick(tab.id)}
          className={tabClasses(activeTabId === tab.id)}
          aria-current={activeTabId === tab.id ? 'page' : undefined}
          role="tab"
          aria-selected={activeTabId === tab.id}
        >
          {tab.icon && <tab.icon className="h-5 w-5" />}
          <span className="truncate">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
};