import BuildInterface from '@/components/BuildInterface';
import WorkflowManager from '@/components/WorkflowManager';
import ThemeGenerator from '@/components/ThemeGenerator';
import WisprflowManager from '@/components/WisprflowManager';
import NotebookManager from '@/components/NotebookManager';

export default function Home() {
  return (
    <main className="min-h-screen">
      <nav className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            SwanyBot Complete
          </h1>
        </div>
      </nav>

      <BuildInterface />
      <NotebookManager />
      <WisprflowManager />
      <WorkflowManager />
      <ThemeGenerator />
    </main>
  );
}
