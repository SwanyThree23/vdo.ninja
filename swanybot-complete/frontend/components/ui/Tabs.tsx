'use client';

import { cn } from '@/lib/cn';

interface Tab {
  id: string;
  label: string;
  icon?: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
}

/**
 * Tabs component with animated indicator
 */
export function Tabs({ tabs, activeTab, onChange }: TabsProps) {
  return (
    <div className="flex gap-1 p-1 bg-gray-900/50 rounded-xl border border-gray-800">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'relative flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
            activeTab === tab.id
              ? 'text-white'
              : 'text-gray-400 hover:text-gray-200'
          )}
        >
          {/* Active background */}
          {activeTab === tab.id && (
            <div className="absolute inset-0 bg-gradient-to-r from-brand-primary-600 to-brand-secondary-600 rounded-lg" />
          )}

          {/* Content */}
          <span className="relative z-10 flex items-center gap-2">
            {tab.icon && <span>{tab.icon}</span>}
            {tab.label}
          </span>
        </button>
      ))}
    </div>
  );
}

interface TabPanelProps {
  children: React.ReactNode;
  value: string;
  activeValue: string;
}

export function TabPanel({ children, value, activeValue }: TabPanelProps) {
  if (value !== activeValue) return null;
  return <div className="mt-4">{children}</div>;
}
