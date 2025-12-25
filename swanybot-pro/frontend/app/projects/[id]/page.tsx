'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useQuery, useMutation } from '@apollo/client'
import { motion } from 'framer-motion'
import Link from 'next/link'
import toast from 'react-hot-toast'
import {
  PlusIcon,
  ArrowLeftIcon,
  SparklesIcon,
  TrashIcon,
} from '@heroicons/react/24/outline'
import { GET_PROJECT, GET_PROJECT_STATS } from '@/lib/graphql/queries'
import { DELETE_FEATURE } from '@/lib/graphql/mutations'
import { Button } from '@/components/ui/Button'
import { StatsCard } from '@/components/features/StatsCard'
import { CreateFeatureModal } from '@/components/features/CreateFeatureModal'
import { FeatureCard } from '@/components/features/FeatureCard'

export default function ProjectPage() {
  const params = useParams()
  const projectId = params.id as string
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  const { data: projectData, loading: projectLoading } = useQuery(GET_PROJECT, {
    variables: { id: projectId },
  })

  const { data: statsData, loading: statsLoading } = useQuery(GET_PROJECT_STATS, {
    variables: { projectId },
  })

  const [deleteFeature] = useMutation(DELETE_FEATURE, {
    refetchQueries: [{ query: GET_PROJECT, variables: { id: projectId } }],
    onCompleted: () => toast.success('Feature deleted'),
    onError: (error) => toast.error(error.message),
  })

  const project = projectData?.project
  const stats = statsData?.projectStats
  const features = project?.features || []

  if (projectLoading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64" />
        <div className="grid grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900">Project not found</h2>
        <Link href="/" className="text-primary-600 hover:underline mt-2 inline-block">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/"
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
            {project.description && (
              <p className="text-gray-600 mt-1">{project.description}</p>
            )}
          </div>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Feature
        </Button>
      </div>

      {/* Stats */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <StatsCard
          title="Total Features"
          value={stats?.totalFeatures || 0}
          loading={statsLoading}
          color="primary"
        />
        <StatsCard
          title="Completed"
          value={stats?.completedFeatures || 0}
          loading={statsLoading}
          color="success"
        />
        <StatsCard
          title="In Progress"
          value={stats?.pendingFeatures || 0}
          loading={statsLoading}
          color="warning"
        />
        <StatsCard
          title="Total Builds"
          value={stats?.totalBuilds || 0}
          loading={statsLoading}
          color="accent"
        />
      </motion.div>

      {/* Features */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Features</h2>

        {features.length === 0 ? (
          <motion.div
            className="bg-white rounded-xl p-12 text-center border border-gray-200"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="w-16 h-16 bg-accent-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <SparklesIcon className="w-8 h-8 text-accent-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No features yet</h3>
            <p className="text-gray-600 mb-4">
              Describe a feature and let AI generate the code for you.
            </p>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              Create Feature
            </Button>
          </motion.div>
        ) : (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {features.map((feature: any) => (
              <FeatureCard
                key={feature.id}
                feature={feature}
                onDelete={() => deleteFeature({ variables: { id: feature.id } })}
              />
            ))}
          </motion.div>
        )}
      </div>

      <CreateFeatureModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        projectId={projectId}
      />
    </div>
  )
}
