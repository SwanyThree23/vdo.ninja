'use client';

import { useState } from 'react';
import { Tabs } from '@/components/ui/Tabs';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { BuildInterface } from '@/components/BuildInterface';
import { NotebookManager } from '@/components/NotebookManager';
import { WisprflowManager } from '@/components/WisprflowManager';
import { WorkflowManager } from '@/components/WorkflowManager';
import { ThemeGenerator } from '@/components/ThemeGenerator';

const tabs = [
  { id: 'build', label: 'Build', icon: '⚡' },
  { id: 'knowledge', label: 'Knowledge', icon: '📚' },
  { id: 'wisprflow', label: 'Wisprflow', icon: '🔄' },
  { id: 'workflows', label: 'Workflows', icon: '🔧' },
  { id: 'design', label: 'Design', icon: '🎨' },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('build');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {/* Navigation */}
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Title */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary-500 to-brand-secondary-500 flex items-center justify-center">
                <span className="text-xl font-bold">S</span>
              </div>
              <div>
                <h1 className="text-xl font-bold gradient-text">SwanyBot Complete</h1>
                <p className="text-xs text-gray-500">AI Development Platform</p>
              </div>
            </div>

            {/* Status and Actions */}
            <div className="flex items-center gap-4">
              <Badge variant="success">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse mr-2" />
                Live
              </Badge>
              <Button variant="ghost" size="sm">
                Settings
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {/* Tab Content */}
        <div className="mt-8">
          {activeTab === 'build' && <BuildInterface />}
          {activeTab === 'knowledge' && <NotebookManager />}
          {activeTab === 'wisprflow' && <WisprflowManager />}
          {activeTab === 'workflows' && <WorkflowManager />}
          {activeTab === 'design' && <ThemeGenerator />}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-500 text-sm">
            SwanyBot Complete - Powered by Claude, NotebookLM, and Multi-Agent AI
          </p>
        </div>
      </footer>
    </div>
  );
}
