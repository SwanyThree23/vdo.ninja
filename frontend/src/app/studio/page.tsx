'use client'
import { useState } from 'react'
import { Video, Users, Sparkles, Layout } from 'lucide-react'

export default function StudioPage() {
  const [activeScene, setActiveScene] = useState('main')
  const [guests, setGuests] = useState([])

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-gray-900 to-blue-900 p-6">
      {/* Floating orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-float"
             style={{top: '10%', left: '20%'}} />
        <div className="absolute w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-float"
             style={{bottom: '10%', right: '20%', animationDelay: '2s'}} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <h1 className="text-4xl font-black mb-8 bg-gradient-to-r from-purple-400 to-blue-400
                       bg-clip-text text-transparent">
          Studio
        </h1>

        {/* Scene Director */}
        <div className="glass-card mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Layout className="w-5 h-5 text-purple-400" />
            <h2 className="text-xl font-bold">Scene Director</h2>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {['main', 'interview', 'screen-share', 'panel'].map(scene => (
              <button
                key={scene}
                onClick={() => setActiveScene(scene)}
                className={`glass-button p-4 rounded-xl transition-all ${
                  activeScene === scene ? 'ring-2 ring-purple-500 bg-purple-500/20' : ''
                }`}
              >
                <div className="aspect-video bg-gray-800 rounded-lg mb-2" />
                <div className="text-sm capitalize">{scene}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Multi-Guest Manager */}
        <div className="glass-card mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-bold">Guest Manager</h2>
            </div>
            <button className="glass-button px-4 py-2 text-sm">
              + Add Guest
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {guests.length === 0 ? (
              <div className="col-span-3 text-center py-8 text-gray-500">
                No guests connected
              </div>
            ) : (
              guests.map((guest, i) => (
                <div key={i} className="glass-card p-4">
                  <div className="aspect-video bg-gray-800 rounded-lg mb-2" />
                  <div className="text-sm">{guest.name}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI Effects Studio */}
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-pink-400" />
            <h2 className="text-xl font-bold">AI Effects</h2>
          </div>
          <div className="space-y-4">
            {['Background Blur', 'Virtual Background', 'Beauty Filter'].map(effect => (
              <div key={effect} className="flex items-center gap-4">
                <span className="text-sm w-32">{effect}</span>
                <input type="range" className="flex-1 accent-purple-500" />
                <span className="text-sm text-gray-400">50%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .glass-card {
          background: rgba(17, 24, 39, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(167, 139, 250, 0.2);
          border-radius: 1rem;
          padding: 1.5rem;
        }
        .glass-button {
          background: rgba(139, 92, 246, 0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(139, 92, 246, 0.3);
          transition: all 0.3s;
        }
        .glass-button:hover {
          background: rgba(139, 92, 246, 0.2);
          border-color: rgba(139, 92, 246, 0.5);
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
