'use client'

import { useQuery } from '@apollo/client'
import { motion } from 'framer-motion'
import { PlusIcon } from '@heroicons/react/24/outline'
import { GET_PROJECTS, GET_USER_STATS } from '@/lib/graphql/queries'
import { ProjectCard } from '@/components/features/ProjectCard'
import { StatsCard } from '@/components/features/StatsCard'
import { Button } from '@/components/ui/Button'
import { CreateProjectModal } from '@/components/features/CreateProjectModal'
import { useState } from 'react'

export default function DashboardPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  const { data: projectsData, loading: projectsLoading } = useQuery(GET_PROJECTS)
  const { data: statsData, loading: statsLoading } = useQuery(GET_USER_STATS)

  const projects = projectsData?.projects || []
  const stats = statsData?.userStats

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage your projects and features</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <PlusIcon className="w-5 h-5 mr-2" />
          New Project
        </Button>
      </div>

      {/* Stats Grid */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <StatsCard
          title="Total Projects"
          value={stats?.totalProjects || 0}
          loading={statsLoading}
          color="primary"
        />
        <StatsCard
          title="Total Features"
          value={stats?.totalFeatures || 0}
          loading={statsLoading}
          color="accent"
        />
        <StatsCard
          title="Total Builds"
          value={stats?.totalBuilds || 0}
          loading={statsLoading}
          color="success"
        />
        <StatsCard
          title="Credits Remaining"
          value={stats?.creditsRemaining || 0}
          loading={statsLoading}
          color="warning"
        />
      </motion.div>

      {/* Projects Grid */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Projects</h2>

        {projectsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4" />
                <div className="h-4 bg-gray-200 rounded w-full mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <motion.div
            className="bg-white rounded-xl p-12 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <PlusIcon className="w-8 h-8 text-primary-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
            <p className="text-gray-600 mb-4">Create your first project to get started with AI-powered code generation.</p>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              Create Project
            </Button>
          </motion.div>
        ) : (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ staggerChildren: 0.1 }}
          >
            {projects.map((project: any) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </motion.div>
        )}
      </div>

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  )
}
