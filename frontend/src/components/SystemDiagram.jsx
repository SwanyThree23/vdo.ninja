import React from 'react';

const SystemDiagram = () => (
  <svg viewBox="0 0 1200 800" className="w-full h-auto">
    <defs>
      {/* Gradients */}
      <linearGradient id="purpleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#9333ea" />
        <stop offset="100%" stopColor="#ec4899" />
      </linearGradient>
      <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#06b6d4" />
      </linearGradient>
      <linearGradient id="greenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#14b8a6" />
      </linearGradient>

      {/* Glow Filter */}
      <filter id="glow">
        <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>

    {/* Background */}
    <rect width="1200" height="800" fill="#0f172a" />

    {/* Grid Pattern */}
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="1"/>
    </pattern>
    <rect width="1200" height="800" fill="url(#grid)" opacity="0.5" />

    {/* Title */}
    <text x="600" y="40" textAnchor="middle" fill="#fff" fontSize="32" fontWeight="bold">
      SwanyThree Ultimate - System Architecture
    </text>

    {/* Frontend Layer */}
    <g id="frontend">
      <rect x="50" y="80" width="300" height="120" rx="15" fill="url(#blueGrad)" opacity="0.2" stroke="#3b82f6" strokeWidth="2"/>
      <text x="200" y="110" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">Frontend Layer</text>

      <rect x="70" y="130" width="80" height="50" rx="8" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.5"/>
      <text x="110" y="160" textAnchor="middle" fill="#3b82f6" fontSize="12">React UI</text>

      <rect x="160" y="130" width="80" height="50" rx="8" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.5"/>
      <text x="200" y="160" textAnchor="middle" fill="#3b82f6" fontSize="12">WebSocket</text>

      <rect x="250" y="130" width="80" height="50" rx="8" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.5"/>
      <text x="290" y="160" textAnchor="middle" fill="#3b82f6" fontSize="12">Grafana</text>
    </g>

    {/* API Gateway */}
    <g id="gateway">
      <rect x="450" y="80" width="300" height="120" rx="15" fill="url(#purpleGrad)" opacity="0.2" stroke="#9333ea" strokeWidth="2"/>
      <text x="600" y="110" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">API Gateway</text>

      <rect x="470" y="130" width="80" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
      <text x="510" y="160" textAnchor="middle" fill="#9333ea" fontSize="12">Express</text>

      <rect x="560" y="130" width="80" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
      <text x="600" y="160" textAnchor="middle" fill="#9333ea" fontSize="12">WS Server</text>

      <rect x="650" y="130" width="80" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
      <text x="690" y="160" textAnchor="middle" fill="#9333ea" fontSize="12">Nginx</text>
    </g>

    {/* Streaming Platforms */}
    <g id="platforms">
      <rect x="850" y="80" width="300" height="120" rx="15" fill="url(#greenGrad)" opacity="0.2" stroke="#10b981" strokeWidth="2"/>
      <text x="1000" y="110" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">Streaming Platforms</text>

      <rect x="870" y="130" width="65" height="50" rx="8" fill="#1e293b" stroke="#ef4444" strokeWidth="1.5"/>
      <text x="902" y="160" textAnchor="middle" fill="#ef4444" fontSize="11">YouTube</text>

      <rect x="945" y="130" width="65" height="50" rx="8" fill="#1e293b" stroke="#8b5cf6" strokeWidth="1.5"/>
      <text x="977" y="160" textAnchor="middle" fill="#8b5cf6" fontSize="11">Twitch</text>

      <rect x="1020" y="130" width="65" height="50" rx="8" fill="#1e293b" stroke="#000" strokeWidth="1.5"/>
      <text x="1052" y="160" textAnchor="middle" fill="#fff" fontSize="11">TikTok</text>

      <rect x="1095" y="130" width="65" height="50" rx="8" fill="#1e293b" stroke="#53fc18" strokeWidth="1.5"/>
      <text x="1127" y="160" textAnchor="middle" fill="#53fc18" fontSize="11">Kick</text>
    </g>

    {/* AI Agents Layer */}
    <g id="agents">
      <rect x="50" y="250" width="550" height="200" rx="15" fill="url(#purpleGrad)" opacity="0.2" stroke="#9333ea" strokeWidth="2"/>
      <text x="325" y="280" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">AI Agent System (8 Agents)</text>

      {/* Agent Grid - Row 1 */}
      <g>
        <rect x="70" y="300" width="100" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
        <circle cx="85" cy="315" r="4" fill="#10b981" filter="url(#glow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x="120" y="332" textAnchor="middle" fill="#9333ea" fontSize="11" fontWeight="bold">Voice AI</text>
      </g>

      <g>
        <rect x="180" y="300" width="100" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
        <circle cx="195" cy="315" r="4" fill="#10b981" filter="url(#glow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x="230" y="332" textAnchor="middle" fill="#9333ea" fontSize="11" fontWeight="bold">Moderator</text>
      </g>

      <g>
        <rect x="290" y="300" width="100" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
        <circle cx="305" cy="315" r="4" fill="#10b981" filter="url(#glow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x="340" y="332" textAnchor="middle" fill="#9333ea" fontSize="11" fontWeight="bold">Highlight</text>
      </g>

      <g>
        <rect x="400" y="300" width="100" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
        <circle cx="415" cy="315" r="4" fill="#10b981" filter="url(#glow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x="450" y="332" textAnchor="middle" fill="#9333ea" fontSize="11" fontWeight="bold">Analytics</text>
      </g>

      {/* Agent Grid - Row 2 */}
      <g>
        <rect x="70" y="370" width="100" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
        <circle cx="85" cy="385" r="4" fill="#10b981" filter="url(#glow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x="120" y="402" textAnchor="middle" fill="#9333ea" fontSize="11" fontWeight="bold">Chat Agg</text>
      </g>

      <g>
        <rect x="180" y="370" width="100" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
        <circle cx="195" cy="385" r="4" fill="#10b981" filter="url(#glow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x="230" y="402" textAnchor="middle" fill="#9333ea" fontSize="11" fontWeight="bold">Sponsor</text>
      </g>

      <g>
        <rect x="290" y="370" width="100" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
        <circle cx="305" cy="385" r="4" fill="#10b981" filter="url(#glow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x="340" y="402" textAnchor="middle" fill="#9333ea" fontSize="11" fontWeight="bold">Writer</text>
      </g>

      <g>
        <rect x="400" y="370" width="100" height="50" rx="8" fill="#1e293b" stroke="#9333ea" strokeWidth="1.5"/>
        <circle cx="415" cy="385" r="4" fill="#10b981" filter="url(#glow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x="450" y="402" textAnchor="middle" fill="#9333ea" fontSize="11" fontWeight="bold">Scene Ctrl</text>
      </g>

      {/* Claude API */}
      <rect x="510" y="330" width="80" height="80" rx="12" fill="#1e293b" stroke="#ec4899" strokeWidth="2"/>
      <text x="550" y="360" textAnchor="middle" fill="#ec4899" fontSize="11" fontWeight="bold">Claude</text>
      <text x="550" y="375" textAnchor="middle" fill="#ec4899" fontSize="9">Sonnet 4</text>
      <text x="550" y="390" textAnchor="middle" fill="#64748b" fontSize="9">API</text>
    </g>

    {/* N8N Workflows */}
    <g id="n8n">
      <rect x="650" y="250" width="250" height="200" rx="15" fill="url(#blueGrad)" opacity="0.2" stroke="#3b82f6" strokeWidth="2"/>
      <text x="775" y="280" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">N8N Automation</text>

      <rect x="670" y="310" width="210" height="30" rx="6" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.5"/>
      <text x="775" y="330" textAnchor="middle" fill="#3b82f6" fontSize="11">Content Moderation</text>

      <rect x="670" y="350" width="210" height="30" rx="6" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.5"/>
      <text x="775" y="370" textAnchor="middle" fill="#3b82f6" fontSize="11">Auto Highlights</text>

      <rect x="670" y="390" width="210" height="30" rx="6" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.5"/>
      <text x="775" y="410" textAnchor="middle" fill="#3b82f6" fontSize="11">Analytics Engine</text>
    </g>

    {/* Storage Layer */}
    <g id="storage">
      <rect x="950" y="250" width="200" height="200" rx="15" fill="url(#greenGrad)" opacity="0.2" stroke="#10b981" strokeWidth="2"/>
      <text x="1050" y="280" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">Storage</text>

      <rect x="970" y="310" width="160" height="50" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="1.5"/>
      <text x="1050" y="340" textAnchor="middle" fill="#10b981" fontSize="12">PostgreSQL</text>

      <rect x="970" y="370" width="160" height="50" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="1.5"/>
      <text x="1050" y="400" textAnchor="middle" fill="#10b981" fontSize="12">Redis Cache</text>
    </g>

    {/* Monitoring */}
    <g id="monitoring">
      <rect x="50" y="500" width="1100" height="150" rx="15" fill="rgba(16, 185, 129, 0.1)" stroke="#10b981" strokeWidth="2" strokeDasharray="5,5"/>
      <text x="600" y="530" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">Monitoring &amp; Observability</text>

      <rect x="200" y="560" width="150" height="60" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="1.5"/>
      <text x="275" y="595" textAnchor="middle" fill="#10b981" fontSize="12">Prometheus</text>

      <rect x="400" y="560" width="150" height="60" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="1.5"/>
      <text x="475" y="595" textAnchor="middle" fill="#10b981" fontSize="12">Grafana</text>

      <rect x="600" y="560" width="150" height="60" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="1.5"/>
      <text x="675" y="595" textAnchor="middle" fill="#10b981" fontSize="12">Loki</text>

      <rect x="800" y="560" width="150" height="60" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="1.5"/>
      <text x="875" y="595" textAnchor="middle" fill="#10b981" fontSize="12">AlertManager</text>
    </g>

    {/* Connection Lines */}
    <g stroke="#64748b" strokeWidth="2" opacity="0.5">
      {/* Frontend to Gateway */}
      <line x1="350" y1="140" x2="450" y2="140" strokeDasharray="5,5"/>

      {/* Gateway to Platforms */}
      <line x1="750" y1="140" x2="850" y2="140" strokeDasharray="5,5"/>

      {/* Gateway to AI Agents */}
      <line x1="600" y1="200" x2="325" y2="250" strokeDasharray="5,5"/>

      {/* Gateway to N8N */}
      <line x1="650" y1="200" x2="700" y2="250" strokeDasharray="5,5"/>

      {/* AI to Storage */}
      <line x1="600" y1="350" x2="950" y2="350" strokeDasharray="5,5"/>

      {/* All to Monitoring */}
      <line x1="600" y1="450" x2="600" y2="500" strokeDasharray="5,5"/>
    </g>

    {/* Metrics */}
    <g id="metrics">
      <text x="50" y="710" fill="#94a3b8" fontSize="14">Production Metrics:</text>
      <text x="50" y="735" fill="#64748b" fontSize="12">* 99.9% Uptime</text>
      <text x="200" y="735" fill="#64748b" fontSize="12">* &lt;145ms Response Time</text>
      <text x="400" y="735" fill="#64748b" fontSize="12">* 8 AI Agents Active</text>
      <text x="600" y="735" fill="#64748b" fontSize="12">* 20+ Integrations</text>
      <text x="800" y="735" fill="#64748b" fontSize="12">* Multi-Platform Streaming</text>
      <text x="1000" y="735" fill="#64748b" fontSize="12">* Real-time Analytics</text>

      <text x="50" y="765" fill="#94a3b8" fontSize="14">Cost Optimization:</text>
      <text x="50" y="785" fill="#10b981" fontSize="12" fontWeight="bold">Monthly: $155-500 | AI Savings: 60% | FOSS-Powered</text>
    </g>
  </svg>
);

export default SystemDiagram;
