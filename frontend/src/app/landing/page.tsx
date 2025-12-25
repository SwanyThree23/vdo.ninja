'use client'
import { useState } from 'react'

export default function LandingPage() {
  const [email, setEmail] = useState('')

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center p-6">
      <div className="max-w-2xl text-center">
        <h1 className="text-6xl font-black mb-4">LegalStream Pro</h1>
        <p className="text-xl mb-8">HIPAA-Compliant Streaming with Legal AI Assistant</p>

        <div className="glass-card p-8 mb-6">
          <div className="text-4xl font-bold mb-2">$79/month</div>
          <div className="text-gray-400 mb-6">vs StreamYard $149/mo</div>

          <ul className="text-left space-y-3 mb-8">
            {['HIPAA Compliance Built-in', 'AI Case Law Search', 'Client Portal Integration', 'Unlimited Streaming'].map(f => (
              <li key={f} className="flex items-center gap-2">
                <span className="text-green-400">✓</span> {f}
              </li>
            ))}
          </ul>

          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full px-4 py-3 bg-gray-800 rounded-lg mb-4"
          />

          <button className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg font-bold">
            Get Lifetime Deal - $199
          </button>

          <div className="text-sm text-gray-400 mt-4">
            Limited to first 50 users • 47 spots remaining
          </div>
        </div>
      </div>

      <style jsx>{`
        .glass-card {
          background: rgba(17, 24, 39, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(167, 139, 250, 0.2);
          border-radius: 1rem;
        }
      `}</style>
    </div>
  )
}
