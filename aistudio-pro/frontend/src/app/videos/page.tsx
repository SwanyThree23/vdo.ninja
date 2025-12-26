'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useAuth } from '@/components/providers/AuthProvider'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import {
  VideoCameraIcon,
  PlayIcon,
  ArrowDownTrayIcon,
  ClockIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'

interface Video {
  id: string
  prompt: string
  platform: string
  url: string | null
  status: string
  creditsUsed: number
  duration: number | null
  createdAt: string
}

const platforms = [
  { id: 'youtube', name: 'YouTube', aspect: '16:9' },
  { id: 'tiktok', name: 'TikTok', aspect: '9:16' },
  { id: 'instagram', name: 'Instagram Reels', aspect: '9:16' },
  { id: 'twitter', name: 'Twitter/X', aspect: '16:9' },
  { id: 'linkedin', name: 'LinkedIn', aspect: '16:9' },
]

export default function VideosPage() {
  const { user } = useAuth()
  const [prompt, setPrompt] = useState('')
  const [platform, setPlatform] = useState('youtube')
  const [isGenerating, setIsGenerating] = useState(false)
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchVideos()
  }, [])

  const fetchVideos = async () => {
    try {
      const response = await api.getGenerationHistory('video')
      if (response.success && response.data) {
        setVideos((response.data as { items: Video[] }).items || [])
      }
    } catch (error) {
      console.error('Failed to fetch videos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt')
      return
    }

    if ((user?.credits || 0) < 10) {
      toast.error('Insufficient credits. You need 10 credits to generate a video.')
      return
    }

    setIsGenerating(true)
    try {
      const response = await api.generateVideo(prompt, platform)
      if (response.success) {
        toast.success('Video generation started!')
        setPrompt('')
        fetchVideos()
      } else {
        toast.error(response.error || 'Failed to generate video')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setIsGenerating(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      completed: 'bg-green-100 text-green-800',
      processing: 'bg-yellow-100 text-yellow-800',
      pending: 'bg-blue-100 text-blue-800',
      failed: 'bg-red-100 text-red-800',
    }
    return styles[status] || 'bg-gray-100 text-gray-800'
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Video Generation</h1>
          <p className="mt-1 text-sm text-gray-500">
            Create AI-powered videos from text prompts. 10 credits per video.
          </p>
        </div>

        {/* Generation Form */}
        <div className="card">
          <div className="space-y-6">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-700">
                Video Prompt
              </label>
              <textarea
                id="prompt"
                rows={4}
                className="mt-1 input"
                placeholder="Describe the video you want to create... (e.g., 'A stunning timelapse of a city skyline transitioning from day to night with ambient music')"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                maxLength={2000}
              />
              <p className="mt-1 text-xs text-gray-500">{prompt.length}/2000 characters</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Platform
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {platforms.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlatform(p.id)}
                    className={clsx(
                      'px-4 py-3 rounded-lg border text-sm font-medium transition-colors',
                      platform === p.id
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <span className="block">{p.name}</span>
                    <span className="text-xs text-gray-500">{p.aspect}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center text-sm text-gray-500">
                <SparklesIcon className="h-5 w-5 mr-1" />
                <span>Cost: 10 credits</span>
                <span className="mx-2">•</span>
                <span>Your balance: {user?.credits || 0} credits</span>
              </div>
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <span className="spinner mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <VideoCameraIcon className="h-5 w-5 mr-2" />
                    Generate Video
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Video History */}
        <div>
          <h2 className="text-lg font-medium text-gray-900 mb-4">Your Videos</h2>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="spinner" />
            </div>
          ) : videos.length === 0 ? (
            <div className="card text-center py-12">
              <VideoCameraIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No videos yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating your first AI-generated video.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video) => (
                <div key={video.id} className="card-hover">
                  <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center mb-4">
                    {video.status === 'completed' && video.url ? (
                      <video
                        src={video.url}
                        className="w-full h-full object-cover rounded-lg"
                        controls
                      />
                    ) : (
                      <div className="text-center">
                        {video.status === 'processing' ? (
                          <>
                            <div className="spinner mx-auto mb-2" />
                            <p className="text-sm text-gray-400">Processing...</p>
                          </>
                        ) : (
                          <PlayIcon className="h-12 w-12 text-gray-600" />
                        )}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={clsx('px-2 py-1 rounded-full text-xs font-medium', getStatusBadge(video.status))}>
                        {video.status}
                      </span>
                      <span className="text-xs text-gray-500 capitalize">{video.platform}</span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{video.prompt}</p>
                    <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                      <span className="flex items-center">
                        <ClockIcon className="h-4 w-4 mr-1" />
                        {new Date(video.createdAt).toLocaleDateString()}
                      </span>
                      {video.status === 'completed' && video.url && (
                        <a
                          href={video.url}
                          download
                          className="flex items-center text-primary-600 hover:text-primary-700"
                        >
                          <ArrowDownTrayIcon className="h-4 w-4 mr-1" />
                          Download
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
