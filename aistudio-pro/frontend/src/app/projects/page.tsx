'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useAuth } from '@/components/providers/AuthProvider'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import {
  CodeBracketIcon,
  ClipboardDocumentIcon,
  PlusIcon,
  FolderIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'

const languages = [
  { id: 'javascript', name: 'JavaScript' },
  { id: 'typescript', name: 'TypeScript' },
  { id: 'python', name: 'Python' },
  { id: 'rust', name: 'Rust' },
  { id: 'go', name: 'Go' },
  { id: 'java', name: 'Java' },
  { id: 'csharp', name: 'C#' },
  { id: 'cpp', name: 'C++' },
  { id: 'php', name: 'PHP' },
  { id: 'ruby', name: 'Ruby' },
]

export default function ProjectsPage() {
  const { user } = useAuth()
  const [prompt, setPrompt] = useState('')
  const [language, setLanguage] = useState('typescript')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedCode, setGeneratedCode] = useState('')
  const [activeTab, setActiveTab] = useState<'generate' | 'projects'>('generate')

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt')
      return
    }

    if ((user?.credits || 0) < 5) {
      toast.error('Insufficient credits. You need 5 credits to generate code.')
      return
    }

    setIsGenerating(true)
    setGeneratedCode('')

    try {
      const response = await api.generateCode(prompt, language)
      if (response.success && response.data) {
        const data = response.data as { code: string }
        setGeneratedCode(data.code)
        toast.success('Code generated successfully!')
      } else {
        toast.error(response.error || 'Failed to generate code')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode)
    toast.success('Copied to clipboard!')
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Code Generation</h1>
            <p className="mt-1 text-sm text-gray-500">
              Generate production-ready code from natural language. 5 credits per generation.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('generate')}
              className={clsx(
                'py-4 px-1 border-b-2 font-medium text-sm',
                activeTab === 'generate'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              )}
            >
              <CodeBracketIcon className="h-5 w-5 inline mr-2" />
              Generate Code
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={clsx(
                'py-4 px-1 border-b-2 font-medium text-sm',
                activeTab === 'projects'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              )}
            >
              <FolderIcon className="h-5 w-5 inline mr-2" />
              My Projects
            </button>
          </nav>
        </div>

        {activeTab === 'generate' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Panel */}
            <div className="card">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Prompt</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {languages.map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setLanguage(lang.id)}
                        className={clsx(
                          'px-3 py-2 rounded-lg border text-xs font-medium transition-colors',
                          language === lang.id
                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-gray-300'
                        )}
                      >
                        {lang.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
                    Describe what you want to build
                  </label>
                  <textarea
                    id="prompt"
                    rows={8}
                    className="input"
                    placeholder="e.g., Create a REST API endpoint for user authentication with JWT tokens, including login, signup, and password reset functionality. Use Express.js and include input validation."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    maxLength={5000}
                  />
                  <p className="mt-1 text-xs text-gray-500">{prompt.length}/5000 characters</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <span className="text-sm text-gray-500">
                    Cost: 5 credits • Balance: {user?.credits || 0}
                  </span>
                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim()}
                    className="btn-primary disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <>
                        <span className="spinner mr-2" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <CodeBracketIcon className="h-5 w-5 mr-2" />
                        Generate Code
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Output Panel */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-900">Generated Code</h2>
                {generatedCode && (
                  <button
                    onClick={copyToClipboard}
                    className="btn-secondary text-sm py-2"
                  >
                    <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                    Copy
                  </button>
                )}
              </div>
              <div className="bg-gray-900 rounded-lg p-4 min-h-[400px] overflow-auto">
                {isGenerating ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="spinner mx-auto mb-2" />
                      <p className="text-gray-400">Generating code...</p>
                    </div>
                  </div>
                ) : generatedCode ? (
                  <pre className="text-sm text-gray-100 font-mono whitespace-pre-wrap">
                    {generatedCode}
                  </pre>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <p>Generated code will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Projects Tab */
          <div className="card text-center py-12">
            <FolderIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No projects yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Save your generated code as projects to access them later.
            </p>
            <button
              onClick={() => setActiveTab('generate')}
              className="mt-4 btn-primary"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Create Project
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
