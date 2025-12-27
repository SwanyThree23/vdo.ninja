import React, { useState, useEffect } from 'react';
import {
  Sparkles, Zap, Brain, Activity, Database, Cloud,
  Network, Shield, BarChart3, Cpu, HardDrive, Globe,
  Play, Video, MessageSquare, DollarSign, TrendingUp,
  Users, Film, Mic, Radio, Award, Target, Workflow
} from 'lucide-react';

const VisualDashboard = () => {
  const [activeView, setActiveView] = useState('architecture');
  const [metrics, setMetrics] = useState({
    viewers: 2847,
    revenue: 1249.50,
    aiAgents: 8,
    uptime: 99.9
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white p-8">
      {/* Hero Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-3 mb-4">
          <Sparkles className="w-16 h-16 text-purple-400 animate-pulse" />
          <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
            SwanyThree Ultimate
          </h1>
        </div>
        <p className="text-2xl text-slate-300 font-light">
          Enterprise AI-Powered Streaming Platform
        </p>
        <div className="flex justify-center gap-6 mt-6">
          <MetricBadge icon={Users} value={metrics.viewers} label="Live Viewers" color="blue" />
          <MetricBadge icon={DollarSign} value={`$${metrics.revenue}`} label="Revenue" color="green" />
          <MetricBadge icon={Brain} value={metrics.aiAgents} label="AI Agents" color="purple" />
          <MetricBadge icon={Activity} value={`${metrics.uptime}%`} label="Uptime" color="emerald" />
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex justify-center gap-3 mb-8">
        {[
          { id: 'architecture', label: 'System Architecture', icon: Network },
          { id: 'agents', label: 'AI Agents', icon: Brain },
          { id: 'dataflow', label: 'Data Flow', icon: Workflow },
          { id: 'integrations', label: 'Integrations', icon: Globe }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${
              activeView === tab.id
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg shadow-purple-500/50'
                : 'bg-slate-800/50 hover:bg-slate-700/50'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto">
        {activeView === 'architecture' && <SystemArchitecture />}
        {activeView === 'agents' && <AIAgentSystem />}
        {activeView === 'dataflow' && <DataFlowDiagram />}
        {activeView === 'integrations' && <IntegrationsMap />}
      </div>

      {/* Tech Stack Footer */}
      <TechStackFooter />
    </div>
  );
};

const MetricBadge = ({ icon: Icon, value, label, color }) => {
  const colors = {
    blue: 'from-blue-600 to-cyan-600',
    green: 'from-green-600 to-emerald-600',
    purple: 'from-purple-600 to-pink-600',
    emerald: 'from-emerald-600 to-teal-600'
  };

  return (
    <div className={`bg-gradient-to-br ${colors[color]} rounded-xl px-6 py-4 shadow-lg`}>
      <Icon className="w-6 h-6 text-white/90 mb-2" />
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-sm text-white/80">{label}</div>
    </div>
  );
};

const SystemArchitecture = () => (
  <div className="grid grid-cols-3 gap-6">
    {/* Frontend Layer */}
    <div className="col-span-3">
      <LayerCard
        title="Frontend Layer"
        color="blue"
        components={[
          { name: 'React Dashboard', icon: Activity, desc: 'Real-time WebSocket UI' },
          { name: 'Grafana', icon: BarChart3, desc: 'Metrics Visualization' },
          { name: 'Chrome Extension', icon: Globe, desc: 'Browser Integration' }
        ]}
      />
    </div>

    {/* API Gateway */}
    <div className="col-span-3">
      <LayerCard
        title="API Gateway & WebSocket"
        color="purple"
        components={[
          { name: 'Express API', icon: Zap, desc: 'REST Endpoints' },
          { name: 'WebSocket Server', icon: Radio, desc: 'Real-time Events' },
          { name: 'Nginx Proxy', icon: Shield, desc: 'Load Balancing' }
        ]}
      />
    </div>

    {/* Services Layer */}
    <LayerCard
      title="Core Services"
      color="green"
      components={[
        { name: 'OBS Controller', icon: Video, desc: 'Scene Management' },
        { name: 'RTMP Server', icon: Film, desc: 'Stream Ingestion' },
        { name: 'Platform APIs', icon: Globe, desc: 'Multi-Platform' }
      ]}
    />

    <LayerCard
      title="AI & Automation"
      color="pink"
      components={[
        { name: 'Agent Orchestrator', icon: Brain, desc: '8 AI Agents' },
        { name: 'N8N Workflows', icon: Workflow, desc: 'Automation' },
        { name: 'Claude API', icon: Sparkles, desc: 'LLM Integration' }
      ]}
    />

    <LayerCard
      title="Data & Storage"
      color="yellow"
      components={[
        { name: 'PostgreSQL', icon: Database, desc: 'Primary DB' },
        { name: 'Redis', icon: Cpu, desc: 'Caching' },
        { name: 'S3 Storage', icon: HardDrive, desc: 'Video Storage' }
      ]}
    />

    {/* Monitoring Layer */}
    <div className="col-span-3">
      <LayerCard
        title="Monitoring & Observability"
        color="emerald"
        components={[
          { name: 'Prometheus', icon: Activity, desc: 'Metrics Collection' },
          { name: 'Loki', icon: Database, desc: 'Log Aggregation' },
          { name: 'AlertManager', icon: Shield, desc: 'Alert Routing' }
        ]}
      />
    </div>
  </div>
);

const AIAgentSystem = () => {
  const agents = [
    {
      name: 'Voice AI Agent',
      icon: Mic,
      status: 'active',
      tasks: 143,
      description: 'Whisper STT + Claude analysis',
      capabilities: ['Voice Commands', 'Transcription', 'Intent Detection']
    },
    {
      name: 'Content Moderator',
      icon: Shield,
      status: 'active',
      tasks: 2847,
      description: 'Real-time chat moderation',
      capabilities: ['Toxicity Detection', 'Spam Filter', 'Sentiment Analysis']
    },
    {
      name: 'Highlight Generator',
      icon: Film,
      status: 'active',
      tasks: 47,
      description: 'AI-powered clip detection',
      capabilities: ['Moment Detection', 'Auto-Editing', 'Thumbnail Gen']
    },
    {
      name: 'Analytics Engine',
      icon: BarChart3,
      status: 'active',
      tasks: 89,
      description: 'Stream metrics analysis',
      capabilities: ['Viewer Analytics', 'Engagement Metrics', 'Reports']
    },
    {
      name: 'Chat Aggregator',
      icon: MessageSquare,
      status: 'active',
      tasks: 5621,
      description: 'Multi-platform chat sync',
      capabilities: ['YouTube', 'Twitch', 'TikTok', 'Kick']
    },
    {
      name: 'Sponsor Tracker',
      icon: Award,
      status: 'active',
      tasks: 23,
      description: 'Contract deliverables tracking',
      capabilities: ['Mention Detection', 'Time Tracking', 'Reporting']
    },
    {
      name: 'Content Writer',
      icon: Sparkles,
      status: 'active',
      tasks: 67,
      description: 'Automated content generation',
      capabilities: ['Social Posts', 'Descriptions', 'SEO Optimization']
    },
    {
      name: 'Scene Controller',
      icon: Video,
      status: 'active',
      tasks: 312,
      description: 'Intelligent scene switching',
      capabilities: ['Auto Transitions', 'Event Triggers', 'Timing']
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {agents.map(agent => (
        <AgentCard key={agent.name} agent={agent} />
      ))}
    </div>
  );
};

const DataFlowDiagram = () => (
  <div className="space-y-8">
    {/* Stream Ingestion Flow */}
    <FlowSection
      title="Stream Ingestion Pipeline"
      steps={[
        { icon: Video, label: 'OBS Studio', desc: 'RTMP Output' },
        { icon: Radio, label: 'RTMP Server', desc: 'Ingestion' },
        { icon: Network, label: 'FFmpeg', desc: 'Transcoding' },
        { icon: Globe, label: 'Multi-Platform', desc: 'YouTube, Twitch, TikTok, Kick' }
      ]}
    />

    {/* AI Processing Flow */}
    <FlowSection
      title="AI Processing Pipeline"
      steps={[
        { icon: MessageSquare, label: 'Chat Input', desc: 'Multi-Platform' },
        { icon: Brain, label: 'Claude Analysis', desc: 'Content Moderation' },
        { icon: Database, label: 'Store Results', desc: 'PostgreSQL' },
        { icon: Zap, label: 'Real-time Sync', desc: 'WebSocket Broadcast' }
      ]}
    />

    {/* Analytics Flow */}
    <FlowSection
      title="Analytics & Monitoring"
      steps={[
        { icon: Activity, label: 'Metrics Collection', desc: 'Prometheus' },
        { icon: Database, label: 'Time Series DB', desc: 'Storage' },
        { icon: BarChart3, label: 'Grafana', desc: 'Visualization' },
        { icon: Shield, label: 'Alerting', desc: 'AlertManager' }
      ]}
    />

    {/* Content Repurposing */}
    <FlowSection
      title="Content Repurposing Workflow"
      steps={[
        { icon: Film, label: 'Stream Recording', desc: 'VOD Capture' },
        { icon: Brain, label: 'AI Analysis', desc: 'Highlight Detection' },
        { icon: Video, label: 'Auto-Edit', desc: 'Clip Generation' },
        { icon: Globe, label: 'Multi-Platform', desc: 'Shorts, TikTok, Reels' }
      ]}
    />
  </div>
);

const IntegrationsMap = () => {
  const integrations = [
    {
      category: 'Streaming Platforms',
      color: 'red',
      items: [
        { name: 'YouTube', icon: Video, status: 'connected' },
        { name: 'Twitch', icon: Video, status: 'connected' },
        { name: 'TikTok', icon: Video, status: 'connected' },
        { name: 'Kick', icon: Video, status: 'connected' }
      ]
    },
    {
      category: 'AI Services',
      color: 'purple',
      items: [
        { name: 'Claude API', icon: Brain, status: 'connected' },
        { name: 'OpenRouter', icon: Zap, status: 'connected' },
        { name: 'Google AI', icon: Sparkles, status: 'connected' },
        { name: 'ElevenLabs', icon: Mic, status: 'connected' }
      ]
    },
    {
      category: 'Development Tools',
      color: 'blue',
      items: [
        { name: 'N8N', icon: Workflow, status: 'connected' },
        { name: 'Docker', icon: Database, status: 'connected' },
        { name: 'GitHub', icon: Globe, status: 'connected' },
        { name: 'Slack', icon: MessageSquare, status: 'connected' }
      ]
    },
    {
      category: 'Monetization',
      color: 'green',
      items: [
        { name: 'Stripe', icon: DollarSign, status: 'connected' },
        { name: 'Streamlabs', icon: Award, status: 'connected' },
        { name: 'StreamElements', icon: Target, status: 'connected' },
        { name: 'Ko-fi', icon: DollarSign, status: 'connected' }
      ]
    },
    {
      category: 'Infrastructure',
      color: 'yellow',
      items: [
        { name: 'PostgreSQL', icon: Database, status: 'connected' },
        { name: 'Redis', icon: Cpu, status: 'connected' },
        { name: 'AWS S3', icon: Cloud, status: 'connected' },
        { name: 'Cloudflare', icon: Shield, status: 'connected' }
      ]
    },
    {
      category: 'Monitoring',
      color: 'emerald',
      items: [
        { name: 'Prometheus', icon: Activity, status: 'connected' },
        { name: 'Grafana', icon: BarChart3, status: 'connected' },
        { name: 'Loki', icon: Database, status: 'connected' },
        { name: 'Sentry', icon: Shield, status: 'connected' }
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {integrations.map(category => (
        <IntegrationCategory key={category.category} category={category} />
      ))}
    </div>
  );
};

const LayerCard = ({ title, color, components }) => {
  const colors = {
    blue: 'from-blue-600/20 to-cyan-600/20 border-blue-500/30',
    purple: 'from-purple-600/20 to-pink-600/20 border-purple-500/30',
    green: 'from-green-600/20 to-emerald-600/20 border-green-500/30',
    pink: 'from-pink-600/20 to-rose-600/20 border-pink-500/30',
    yellow: 'from-yellow-600/20 to-orange-600/20 border-yellow-500/30',
    emerald: 'from-emerald-600/20 to-teal-600/20 border-emerald-500/30'
  };

  return (
    <div className={`bg-gradient-to-br ${colors[color]} backdrop-blur-xl rounded-2xl p-6 border`}>
      <h3 className="text-xl font-bold mb-4 text-white">{title}</h3>
      <div className="grid grid-cols-3 gap-4">
        {components.map(comp => (
          <div key={comp.name} className="text-center">
            <div className="bg-slate-900/50 rounded-xl p-4 mb-2 hover:bg-slate-800/50 transition-all">
              <comp.icon className="w-8 h-8 mx-auto mb-2 text-white" />
              <div className="font-semibold text-sm text-white">{comp.name}</div>
              <div className="text-xs text-slate-400 mt-1">{comp.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AgentCard = ({ agent }) => (
  <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/30 hover:border-purple-500/60 transition-all">
    <div className="flex items-start justify-between mb-4">
      <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl p-3">
        <agent.icon className="w-6 h-6 text-white" />
      </div>
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        <span className="text-xs text-green-400 font-bold">ACTIVE</span>
      </div>
    </div>

    <h3 className="text-lg font-bold mb-2">{agent.name}</h3>
    <p className="text-sm text-slate-400 mb-4">{agent.description}</p>

    <div className="mb-4">
      <div className="text-xs text-slate-500 mb-2">Capabilities</div>
      <div className="flex flex-wrap gap-2">
        {agent.capabilities.map(cap => (
          <span key={cap} className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full">
            {cap}
          </span>
        ))}
      </div>
    </div>

    <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
      <span className="text-xs text-slate-500">Tasks Completed</span>
      <span className="text-xl font-bold text-white">{agent.tasks.toLocaleString()}</span>
    </div>
  </div>
);

const FlowSection = ({ title, steps }) => (
  <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/20">
    <h3 className="text-xl font-bold mb-6">{title}</h3>
    <div className="flex items-center justify-between">
      {steps.map((step, idx) => (
        <React.Fragment key={step.label}>
          <div className="flex-1 text-center">
            <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl p-4 inline-block mb-3">
              <step.icon className="w-8 h-8 text-white" />
            </div>
            <div className="font-bold text-white">{step.label}</div>
            <div className="text-xs text-slate-400 mt-1">{step.desc}</div>
          </div>
          {idx < steps.length - 1 && (
            <div className="flex-shrink-0 px-4">
              <div className="w-12 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500" />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  </div>
);

const IntegrationCategory = ({ category }) => {
  const colors = {
    red: 'from-red-600/20 to-rose-600/20 border-red-500/30',
    purple: 'from-purple-600/20 to-pink-600/20 border-purple-500/30',
    blue: 'from-blue-600/20 to-cyan-600/20 border-blue-500/30',
    green: 'from-green-600/20 to-emerald-600/20 border-green-500/30',
    yellow: 'from-yellow-600/20 to-orange-600/20 border-yellow-500/30',
    emerald: 'from-emerald-600/20 to-teal-600/20 border-emerald-500/30'
  };

  return (
    <div className={`bg-gradient-to-br ${colors[category.color]} backdrop-blur-xl rounded-2xl p-6 border`}>
      <h3 className="text-lg font-bold mb-4 text-white">{category.category}</h3>
      <div className="space-y-3">
        {category.items.map(item => (
          <div key={item.name} className="flex items-center justify-between bg-slate-900/30 rounded-lg p-3">
            <div className="flex items-center gap-3">
              <item.icon className="w-5 h-5 text-white" />
              <span className="font-medium text-white">{item.name}</span>
            </div>
            <div className="w-2 h-2 bg-green-400 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
};

const TechStackFooter = () => (
  <div className="mt-16 pt-8 border-t border-slate-700/50">
    <div className="text-center mb-8">
      <h3 className="text-2xl font-bold mb-4">Enterprise Technology Stack</h3>
      <p className="text-slate-400">Production-ready with 20+ integrations, 100+ features, 8 microservices</p>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      <TechStackSection
        title="Frontend"
        techs={['React 18', 'Tailwind CSS', 'Recharts', 'WebSocket', 'Zustand']}
      />
      <TechStackSection
        title="Backend"
        techs={['Node.js 20', 'Express', 'PostgreSQL', 'Redis', 'PM2']}
      />
      <TechStackSection
        title="AI & Automation"
        techs={['Claude API', 'N8N', 'OpenRouter', 'Whisper', 'FFmpeg']}
      />
      <TechStackSection
        title="Infrastructure"
        techs={['Docker', 'Nginx', 'Prometheus', 'Grafana', 'Loki']}
      />
    </div>

    <div className="mt-8 text-center text-slate-500 text-sm">
      <p>Monthly Cost: $155-500 | Uptime: 99.9% | Response Time: &lt;145ms | AI Savings: 60%</p>
      <p className="mt-2">Built with SwanyThree Architecture | Powered by Claude Sonnet 4</p>
    </div>
  </div>
);

const TechStackSection = ({ title, techs }) => (
  <div>
    <h4 className="font-bold mb-3 text-purple-400">{title}</h4>
    <ul className="space-y-2">
      {techs.map(tech => (
        <li key={tech} className="text-sm text-slate-400 flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
          {tech}
        </li>
      ))}
    </ul>
  </div>
);

export default VisualDashboard;
