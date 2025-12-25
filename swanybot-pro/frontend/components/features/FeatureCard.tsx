'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import {
  SparklesIcon,
  TrashIcon,
  ArrowRightIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'
import { Button } from '@/components/ui/Button'

interface Feature {
  id: string
  description: string
  status: string
  priority: string
  createdAt: string
  updatedAt: string
}

interface FeatureCardProps {
  feature: Feature
  onDelete: () => void
}

const statusConfig = {
  pending: {
    label: 'Pending',
    icon: ClockIcon,
    color: 'text-gray-500 bg-gray-100',
  },
  processing: {
    label: 'Processing',
    icon: ArrowPathIcon,
    color: 'text-blue-600 bg-blue-100',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircleIcon,
    color: 'text-green-600 bg-green-100',
  },
  failed: {
    label: 'Failed',
    icon: XCircleIcon,
    color: 'text-red-600 bg-red-100',
  },
}

const priorityConfig = {
  low: { label: 'Low', color: 'text-gray-600 bg-gray-100' },
  medium: { label: 'Medium', color: 'text-yellow-600 bg-yellow-100' },
  high: { label: 'High', color: 'text-red-600 bg-red-100' },
}

export function FeatureCard({ feature, onDelete }: FeatureCardProps) {
  const status = statusConfig[feature.status as keyof typeof statusConfig] || statusConfig.pending
  const priority = priorityConfig[feature.priority as keyof typeof priorityConfig] || priorityConfig.medium
  const StatusIcon = status.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-3">
            <span className={clsx('px-2.5 py-1 rounded-full text-xs font-medium', status.color)}>
              <StatusIcon className="w-3 h-3 inline mr-1" />
              {status.label}
            </span>
            <span className={clsx('px-2.5 py-1 rounded-full text-xs font-medium', priority.color)}>
              {priority.label}
            </span>
          </div>

          <p className="text-gray-900 mb-3">{feature.description}</p>

          <div className="flex items-center text-gray-400 text-sm">
            <ClockIcon className="w-4 h-4 mr-1" />
            Created {formatDistanceToNow(new Date(feature.createdAt))} ago
          </div>
        </div>

        <div className="flex items-center space-x-2 ml-4">
          <button
            onClick={onDelete}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
          <Link href={`/features/${feature.id}`}>
            <Button size="sm">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Build
              <ArrowRightIcon className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
