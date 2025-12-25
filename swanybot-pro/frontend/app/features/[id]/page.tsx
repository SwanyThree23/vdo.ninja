'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useQuery, useMutation, useSubscription } from '@apollo/client'
import { motion } from 'framer-motion'
import Link from 'next/link'
import toast from 'react-hot-toast'
import {
  ArrowLeftIcon,
  SparklesIcon,
  CodeBracketIcon,
  ServerIcon,
  CircleStackIcon,
  BeakerIcon,
  CpuChipIcon,
  CommandLineIcon,
} from '@heroicons/react/24/outline'
import { GET_FEATURE } from '@/lib/graphql/queries'
import { TRIGGER_BUILD } from '@/lib/graphql/mutations'
import { BUILD_STATUS_CHANGED } from '@/lib/graphql/subscriptions'
import { Button } from '@/components/ui/Button'
import { BuildCard } from '@/components/features/BuildCard'
import clsx from 'clsx'

const buildModes = [
  { value: 'frontend', label: 'Frontend', icon: CodeBracketIcon, description: 'React/Next.js components' },
  { value: 'backend', label: 'Backend', icon: ServerIcon, description: 'API endpoints and logic' },
  { value: 'database', label: 'Database', icon: CircleStackIcon, description: 'Schema and migrations' },
  { value: 'api', label: 'API', icon: CommandLineIcon, description: 'REST/GraphQL endpoints' },
  { value: 'test', label: 'Tests', icon: BeakerIcon, description: 'Unit and integration tests' },
  { value: 'full_stack', label: 'Full Stack', icon: CpuChipIcon, description: 'Complete implementation' },
]

export default function FeaturePage() {
  const params = useParams()
  const featureId = params.id as string
  const [selectedMode, setSelectedMode] = useState<string | null>(null)

  const { data, loading, refetch } = useQuery(GET_FEATURE, {
    variables: { id: featureId },
  })

  const [triggerBuild, { loading: buildLoading }] = useMutation(TRIGGER_BUILD, {
    onCompleted: () => {
      toast.success('Build started!')
      setSelectedMode(null)
      refetch()
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  // Subscribe to build updates
  useSubscription(BUILD_STATUS_CHANGED, {
    variables: { featureId },
    onData: () => {
      refetch()
    },
  })

  const feature = data?.feature
  const builds = feature?.builds || []

  const handleBuild = () => {
    if (!selectedMode) {
      toast.error('Please select a build mode')
      return
    }
    triggerBuild({
      variables: {
        featureId,
        mode: selectedMode.toUpperCase(),
      },
    })
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64" />
        <div className="h-32 bg-gray-200 rounded-xl" />
      </div>
    )
  }

  if (!feature) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900">Feature not found</h2>
        <Link href="/" className="text-primary-600 hover:underline mt-2 inline-block">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4">
          <Link
            href={`/projects/${feature.project.id}`}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg mt-1"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center space-x-2 text-sm text-gray-500 mb-1">
              <Link href={`/projects/${feature.project.id}`} className="hover:text-primary-600">
                {feature.project.name}
              </Link>
              <span>/</span>
              <span>Feature</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{feature.description}</h1>
          </div>
        </div>
      </div>

      {/* Build Modes */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <SparklesIcon className="w-5 h-5 text-accent-600" />
          <h2 className="text-lg font-semibold text-gray-900">AI Code Builder</h2>
        </div>
        <p className="text-gray-600 mb-6">
          Select what type of code you want to generate for this feature.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {buildModes.map((mode) => (
            <button
              key={mode.value}
              onClick={() => setSelectedMode(mode.value)}
              className={clsx(
                'p-4 rounded-lg border text-left transition-all',
                selectedMode === mode.value
                  ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-200'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              )}
            >
              <mode.icon
                className={clsx(
                  'w-6 h-6 mb-2',
                  selectedMode === mode.value ? 'text-primary-600' : 'text-gray-400'
                )}
              />
              <span className="block font-medium text-gray-900">{mode.label}</span>
              <span className="block text-sm text-gray-500">{mode.description}</span>
            </button>
          ))}
        </div>

        <Button onClick={handleBuild} loading={buildLoading} disabled={!selectedMode} size="lg">
          <SparklesIcon className="w-5 h-5 mr-2" />
          Generate Code
        </Button>
      </div>

      {/* Builds */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Build History</h2>

        {builds.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <CodeBracketIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No builds yet. Select a mode above to start generating code.</p>
          </div>
        ) : (
          <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {builds.map((build: any) => (
              <BuildCard key={build.id} build={build} />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  )
}
