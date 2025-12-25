'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { FolderIcon, ClockIcon } from '@heroicons/react/24/outline'
import { formatDistanceToNow } from 'date-fns'

interface Project {
  id: string
  name: string
  description?: string
  featureCount: number
  createdAt: string
  updatedAt: string
}

interface ProjectCardProps {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
    >
      <Link href={`/projects/${project.id}`} className="block">
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
            <FolderIcon className="w-6 h-6 text-primary-600" />
          </div>
          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
            {project.featureCount} features
          </span>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-2">{project.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {project.description || 'No description provided'}
        </p>

        <div className="flex items-center text-gray-400 text-xs">
          <ClockIcon className="w-4 h-4 mr-1" />
          Updated {formatDistanceToNow(new Date(project.updatedAt))} ago
        </div>
      </Link>
    </motion.div>
  )
}
