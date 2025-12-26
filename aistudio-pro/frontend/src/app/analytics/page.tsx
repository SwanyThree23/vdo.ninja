'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useAuth } from '@/components/providers/AuthProvider'
import api from '@/lib/api'
import {
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'

interface TrendData {
  period: { days: number; startDate: string; endDate: string }
  dailyTrend: Array<{ date: string; credits: number; operations: number }>
  actionDistribution: Array<{ action: string; count: number; credits: number }>
  hourlyPattern: Array<{ hour: number; count: number }>
}

export default function AnalyticsPage() {
  const { user } = useAuth()
  const [timeRange, setTimeRange] = useState(30)
  const [loading, setLoading] = useState(true)
  const [trends, setTrends] = useState<TrendData | null>(null)

  useEffect(() => {
    fetchTrends()
  }, [timeRange])

  const fetchTrends = async () => {
    setLoading(true)
    try {
      const response = await api.getTrends(timeRange)
      if (response.success && response.data) {
        setTrends(response.data as TrendData)
      }
    } catch (error) {
      console.error('Failed to fetch trends:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatAction = (action: string) => {
    return action
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
  }

  const getActionColor = (index: number) => {
    const colors = [
      'bg-primary-500',
      'bg-secondary-500',
      'bg-green-500',
      'bg-yellow-500',
      'bg-red-500',
      'bg-blue-500',
    ]
    return colors[index % colors.length]
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
            <p className="mt-1 text-sm text-gray-500">
              Track your usage patterns and optimize your workflow.
            </p>
          </div>
          <div className="flex space-x-2">
            {[7, 30, 90].map((days) => (
              <button
                key={days}
                onClick={() => setTimeRange(days)}
                className={clsx(
                  'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                  timeRange === days
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {days}D
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="spinner" />
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="card">
                <div className="flex items-center">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <SparklesIcon className="h-6 w-6 text-primary-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Credits Used</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {trends?.dailyTrend.reduce((sum, d) => sum + d.credits, 0) || 0}
                    </p>
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <ArrowTrendingUpIcon className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Operations</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {trends?.dailyTrend.reduce((sum, d) => sum + d.operations, 0) || 0}
                    </p>
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <ChartBarIcon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Avg Daily</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {Math.round(
                        (trends?.dailyTrend.reduce((sum, d) => sum + d.credits, 0) || 0) /
                          Math.max(trends?.dailyTrend.length || 1, 1)
                      )}
                    </p>
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <ClockIcon className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Peak Hour</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {trends?.hourlyPattern.length
                        ? `${trends.hourlyPattern.reduce((max, h) =>
                            h.count > max.count ? h : max
                          ).hour}:00`
                        : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Usage by Action */}
              <div className="card">
                <h2 className="text-lg font-medium text-gray-900 mb-6">Usage by Type</h2>
                {trends?.actionDistribution.length ? (
                  <div className="space-y-4">
                    {trends.actionDistribution.map((item, index) => {
                      const total = trends.actionDistribution.reduce((s, a) => s + a.credits, 0)
                      const percentage = total > 0 ? (item.credits / total) * 100 : 0
                      return (
                        <div key={item.action}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-gray-700">
                              {formatAction(item.action)}
                            </span>
                            <span className="text-gray-500">
                              {item.credits} credits ({item.count} ops)
                            </span>
                          </div>
                          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={clsx('h-full rounded-full', getActionColor(index))}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No usage data for this period
                  </div>
                )}
              </div>

              {/* Hourly Pattern */}
              <div className="card">
                <h2 className="text-lg font-medium text-gray-900 mb-6">Activity by Hour</h2>
                {trends?.hourlyPattern.length ? (
                  <div className="h-48 flex items-end justify-between gap-1">
                    {Array.from({ length: 24 }, (_, hour) => {
                      const data = trends.hourlyPattern.find((h) => h.hour === hour)
                      const count = data?.count || 0
                      const maxCount = Math.max(...trends.hourlyPattern.map((h) => h.count))
                      const height = maxCount > 0 ? (count / maxCount) * 100 : 0
                      return (
                        <div
                          key={hour}
                          className="flex-1 flex flex-col items-center"
                          title={`${hour}:00 - ${count} operations`}
                        >
                          <div
                            className="w-full bg-primary-500 rounded-t transition-all hover:bg-primary-600"
                            style={{ height: `${Math.max(height, 2)}%` }}
                          />
                          {hour % 6 === 0 && (
                            <span className="text-xs text-gray-500 mt-1">{hour}</span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No hourly data available
                  </div>
                )}
              </div>
            </div>

            {/* Daily Trend */}
            <div className="card">
              <h2 className="text-lg font-medium text-gray-900 mb-6">Daily Usage Trend</h2>
              {trends?.dailyTrend.length ? (
                <div className="h-64 flex items-end justify-between gap-1">
                  {trends.dailyTrend.slice(-30).map((day, index) => {
                    const maxCredits = Math.max(...trends.dailyTrend.map((d) => d.credits))
                    const height = maxCredits > 0 ? (day.credits / maxCredits) * 100 : 0
                    const date = new Date(day.date)
                    return (
                      <div
                        key={index}
                        className="flex-1 flex flex-col items-center group"
                        title={`${date.toLocaleDateString()}: ${day.credits} credits, ${day.operations} ops`}
                      >
                        <div className="relative w-full">
                          <div
                            className="w-full bg-primary-500 rounded-t transition-all group-hover:bg-primary-600"
                            style={{ height: `${Math.max(height, 2)}px`, minHeight: '2px', maxHeight: '200px' }}
                          />
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                            {day.credits} credits
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400 mb-2" />
                  <p>No usage data for this period</p>
                  <p className="text-sm">Start using AI Studio Pro to see your analytics</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
