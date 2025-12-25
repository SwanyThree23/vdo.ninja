'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import {
  ChevronDownIcon,
  ChevronUpIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'
import { CodeViewer } from '@/components/code/CodeViewer'

interface Build {
  id: string
  mode: string
  status: string
  code?: string
  error?: string
  duration?: number
  tokensUsed?: number
  model: string
  createdAt: string
  completedAt?: string
}

interface BuildCardProps {
  build: Build
}

const statusConfig = {
  queued: {
    label: 'Queued',
    icon: ClockIcon,
    color: 'text-gray-500 bg-gray-100',
    animate: false,
  },
  building: {
    label: 'Building',
    icon: ArrowPathIcon,
    color: 'text-blue-600 bg-blue-100',
    animate: true,
  },
  completed: {
    label: 'Completed',
    icon: CheckCircleIcon,
    color: 'text-green-600 bg-green-100',
    animate: false,
  },
  failed: {
    label: 'Failed',
    icon: XCircleIcon,
    color: 'text-red-600 bg-red-100',
    animate: false,
  },
}

export function BuildCard({ build }: BuildCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const status = statusConfig[build.status as keyof typeof statusConfig] || statusConfig.queued
  const StatusIcon = status.icon

  const modeLabel = build.mode.replace(/-/g, ' ').replace(/_/g, ' ')

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-4">
          <div className={clsx('p-2 rounded-lg', status.color)}>
            <StatusIcon className={clsx('w-5 h-5', status.animate && 'animate-spin')} />
          </div>
          <div className="text-left">
            <div className="font-medium text-gray-900 capitalize">{modeLabel}</div>
            <div className="text-sm text-gray-500 flex items-center space-x-4">
              <span>{formatDistanceToNow(new Date(build.createdAt))} ago</span>
              {build.duration && <span>{(build.duration / 1000).toFixed(1)}s</span>}
              {build.tokensUsed && <span>{build.tokensUsed} tokens</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <span className={clsx('px-2.5 py-1 rounded-full text-xs font-medium', status.color)}>
            {status.label}
          </span>
          {isExpanded ? (
            <ChevronUpIcon className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDownIcon className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-gray-200"
          >
            <div className="p-4">
              {build.status === 'building' && (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <CpuChipIcon className="w-12 h-12 text-primary-600 mx-auto mb-3 animate-pulse" />
                    <p className="text-gray-600">AI is generating code...</p>
                    <p className="text-sm text-gray-400 mt-1">This may take a minute</p>
                  </div>
                </div>
              )}

              {build.status === 'completed' && build.code && (
                <CodeViewer code={build.code} language="typescript" filename={`${build.mode}.ts`} />
              )}

              {build.status === 'failed' && build.error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="font-medium text-red-800 mb-2">Build Failed</h4>
                  <p className="text-red-600 text-sm">{build.error}</p>
                </div>
              )}

              {build.status === 'queued' && (
                <div className="text-center py-8 text-gray-500">
                  Waiting in queue...
                </div>
              )}

              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <span>Model: {build.model}</span>
                {build.completedAt && (
                  <span>Completed {formatDistanceToNow(new Date(build.completedAt))} ago</span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
