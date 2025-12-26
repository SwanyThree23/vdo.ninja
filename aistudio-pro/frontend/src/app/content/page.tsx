'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useAuth } from '@/components/providers/AuthProvider'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import {
  DocumentTextIcon,
  ClipboardDocumentIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'

const platforms = [
  { id: 'blog', name: 'Blog Post', icon: '📝' },
  { id: 'twitter', name: 'Twitter/X', icon: '🐦' },
  { id: 'linkedin', name: 'LinkedIn', icon: '💼' },
  { id: 'newsletter', name: 'Newsletter', icon: '📧' },
  { id: 'podcast', name: 'Podcast Script', icon: '🎙️' },
]

const tones = [
  { id: 'professional', name: 'Professional' },
  { id: 'casual', name: 'Casual' },
  { id: 'formal', name: 'Formal' },
  { id: 'friendly', name: 'Friendly' },
]

const lengths = [
  { id: 'short', name: 'Short', desc: '~150 words' },
  { id: 'medium', name: 'Medium', desc: '~300 words' },
  { id: 'long', name: 'Long', desc: '~500+ words' },
]

export default function ContentPage() {
  const { user } = useAuth()
  const [topic, setTopic] = useState('')
  const [platform, setPlatform] = useState('blog')
  const [tone, setTone] = useState('professional')
  const [length, setLength] = useState('medium')
  const [isGenerating, setIsGenerating] = useState(false)
  const [content, setContent] = useState('')

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error('Please enter a topic')
      return
    }

    if ((user?.credits || 0) < 3) {
      toast.error('Insufficient credits. You need 3 credits to generate content.')
      return
    }

    setIsGenerating(true)
    setContent('')

    try {
      const response = await api.createContent(topic, platform, tone, length)
      if (response.success && response.data) {
        const data = response.data as { content: string }
        setContent(data.content)
        toast.success('Content generated successfully!')
      } else {
        toast.error(response.error || 'Failed to generate content')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setIsGenerating(false)
    }
  }

  const copyContent = () => {
    navigator.clipboard.writeText(content)
    toast.success('Content copied to clipboard!')
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Content Creation</h1>
          <p className="mt-1 text-sm text-gray-500">
            Generate engaging content for any platform. 3 credits per generation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings Panel */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Settings</h2>

              {/* Topic */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Topic
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., The future of AI in healthcare"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  maxLength={200}
                />
              </div>

              {/* Platform */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Platform
                </label>
                <div className="space-y-2">
                  {platforms.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPlatform(p.id)}
                      className={clsx(
                        'w-full flex items-center px-4 py-3 rounded-lg border text-left transition-colors',
                        platform === p.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <span className="text-xl mr-3">{p.icon}</span>
                      <span className="font-medium">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tone */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tone
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {tones.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTone(t.id)}
                      className={clsx(
                        'px-3 py-2 rounded-lg border text-sm font-medium transition-colors',
                        tone === t.id
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Length */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Length
                </label>
                <div className="space-y-2">
                  {lengths.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => setLength(l.id)}
                      className={clsx(
                        'w-full flex items-center justify-between px-4 py-2 rounded-lg border transition-colors',
                        length === l.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <span className="font-medium">{l.name}</span>
                      <span className="text-sm text-gray-500">{l.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating || !topic.trim()}
                className="w-full btn-primary disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <span className="spinner mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="h-5 w-5 mr-2" />
                    Generate Content
                  </>
                )}
              </button>

              <p className="mt-2 text-center text-xs text-gray-500">
                Cost: 3 credits • Balance: {user?.credits || 0}
              </p>
            </div>
          </div>

          {/* Content Output */}
          <div className="lg:col-span-2">
            <div className="card h-full">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-900">Generated Content</h2>
                {content && (
                  <button onClick={copyContent} className="btn-secondary text-sm py-2">
                    <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                    Copy
                  </button>
                )}
              </div>

              {isGenerating ? (
                <div className="flex items-center justify-center h-96">
                  <div className="text-center">
                    <div className="spinner mx-auto mb-2" />
                    <p className="text-gray-500">Creating your content...</p>
                  </div>
                </div>
              ) : content ? (
                <div className="prose prose-gray max-w-none">
                  <div className="bg-gray-50 rounded-lg p-6 whitespace-pre-wrap font-sans text-gray-800 min-h-[400px]">
                    {content}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-96 text-gray-500">
                  <div className="text-center">
                    <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2">Your content will appear here</p>
                    <p className="text-sm">Configure settings and click Generate</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
