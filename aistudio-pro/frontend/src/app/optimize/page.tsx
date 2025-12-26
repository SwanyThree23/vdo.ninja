'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useAuth } from '@/components/providers/AuthProvider'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import {
  SparklesIcon,
  ArrowsRightLeftIcon,
  ClipboardDocumentIcon,
  BoltIcon,
} from '@heroicons/react/24/outline'

interface OptimizationResult {
  original: {
    text: string
    tokens: number
    characters: number
  }
  optimized: {
    text: string
    tokens: number
    characters: number
  }
  savings: {
    tokensReduced: number
    percentReduced: number
    estimatedCostSaving: string
  }
}

export default function OptimizePage() {
  const { user } = useAuth()
  const [prompt, setPrompt] = useState('')
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [result, setResult] = useState<OptimizationResult | null>(null)

  const handleOptimize = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt to optimize')
      return
    }

    if (prompt.length < 10) {
      toast.error('Prompt must be at least 10 characters')
      return
    }

    if ((user?.credits || 0) < 2) {
      toast.error('Insufficient credits. You need 2 credits to optimize a prompt.')
      return
    }

    setIsOptimizing(true)
    setResult(null)

    try {
      const response = await api.optimizePrompt(prompt)
      if (response.success && response.data) {
        setResult(response.data as OptimizationResult)
        toast.success('Prompt optimized successfully!')
      } else {
        toast.error(response.error || 'Failed to optimize prompt')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setIsOptimizing(false)
    }
  }

  const copyOptimized = () => {
    if (result?.optimized.text) {
      navigator.clipboard.writeText(result.optimized.text)
      toast.success('Optimized prompt copied!')
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Prompt Optimization</h1>
          <p className="mt-1 text-sm text-gray-500">
            Compress and optimize your prompts to save tokens and reduce API costs. 2 credits per optimization.
          </p>
        </div>

        {/* Info Banner */}
        <div className="bg-gradient-to-r from-primary-50 to-secondary-50 border border-primary-200 rounded-lg p-4">
          <div className="flex items-start">
            <BoltIcon className="h-6 w-6 text-primary-500 mr-3 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-primary-900">LLMLingua-Style Compression</h3>
              <p className="mt-1 text-sm text-primary-700">
                Our AI removes redundant words and phrases while preserving meaning, reducing token usage by up to 50%.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input */}
          <div className="card">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Original Prompt</h2>
            <textarea
              rows={12}
              className="input font-mono text-sm"
              placeholder="Paste your long prompt here to optimize it...

Example:
I would like you to please help me write a comprehensive, detailed, and well-structured blog post about the topic of artificial intelligence and its various applications in the modern world. Please make sure to include information about machine learning, neural networks, and natural language processing. The blog post should be informative and engaging for readers who may not have a technical background."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              maxLength={10000}
            />
            <div className="mt-3 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                <span>{prompt.length} characters</span>
                <span className="mx-2">•</span>
                <span>~{Math.ceil(prompt.length / 4)} tokens</span>
              </div>
              <button
                onClick={handleOptimize}
                disabled={isOptimizing || !prompt.trim()}
                className="btn-primary disabled:opacity-50"
              >
                {isOptimizing ? (
                  <>
                    <span className="spinner mr-2" />
                    Optimizing...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="h-5 w-5 mr-2" />
                    Optimize Prompt
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Optimized Prompt</h2>
              {result && (
                <button onClick={copyOptimized} className="btn-secondary text-sm py-2">
                  <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                  Copy
                </button>
              )}
            </div>
            {isOptimizing ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="spinner mx-auto mb-2" />
                  <p className="text-gray-500">Compressing prompt...</p>
                </div>
              </div>
            ) : result ? (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm min-h-[200px]">
                  {result.optimized.text}
                </div>
                <div className="text-sm text-gray-500">
                  <span>{result.optimized.characters} characters</span>
                  <span className="mx-2">•</span>
                  <span>~{result.optimized.tokens} tokens</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                <ArrowsRightLeftIcon className="h-8 w-8 mr-2" />
                <p>Optimized prompt will appear here</p>
              </div>
            )}
          </div>
        </div>

        {/* Results Summary */}
        {result && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="card text-center">
              <p className="text-sm text-gray-500">Original Tokens</p>
              <p className="text-2xl font-bold text-gray-900">{result.original.tokens}</p>
            </div>
            <div className="card text-center">
              <p className="text-sm text-gray-500">Optimized Tokens</p>
              <p className="text-2xl font-bold text-primary-600">{result.optimized.tokens}</p>
            </div>
            <div className="card text-center">
              <p className="text-sm text-gray-500">Tokens Saved</p>
              <p className="text-2xl font-bold text-green-600">{result.savings.tokensReduced}</p>
            </div>
            <div className="card text-center bg-gradient-to-br from-green-50 to-emerald-50">
              <p className="text-sm text-gray-500">Reduction</p>
              <p className="text-2xl font-bold text-green-600">{result.savings.percentReduced}%</p>
              <p className="text-xs text-gray-500 mt-1">Est. saving: {result.savings.estimatedCostSaving}</p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
