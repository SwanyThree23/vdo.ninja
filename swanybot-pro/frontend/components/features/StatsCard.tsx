'use client'

import clsx from 'clsx'

interface StatsCardProps {
  title: string
  value: number | string
  loading?: boolean
  color?: 'primary' | 'accent' | 'success' | 'warning'
  change?: {
    value: number
    positive: boolean
  }
}

const colors = {
  primary: 'bg-primary-100 text-primary-700',
  accent: 'bg-accent-100 text-accent-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-amber-100 text-amber-700',
}

const iconColors = {
  primary: 'bg-primary-600',
  accent: 'bg-accent-600',
  success: 'bg-green-600',
  warning: 'bg-amber-600',
}

export function StatsCard({ title, value, loading, color = 'primary', change }: StatsCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-gray-500">{title}</span>
        <div className={clsx('w-2 h-2 rounded-full', iconColors[color])} />
      </div>

      {loading ? (
        <div className="h-8 bg-gray-200 rounded animate-pulse w-16" />
      ) : (
        <div className="flex items-end justify-between">
          <span className="text-3xl font-bold text-gray-900">{value}</span>
          {change && (
            <span
              className={clsx(
                'text-sm font-medium',
                change.positive ? 'text-green-600' : 'text-red-600'
              )}
            >
              {change.positive ? '+' : '-'}{change.value}%
            </span>
          )}
        </div>
      )}
    </div>
  )
}
