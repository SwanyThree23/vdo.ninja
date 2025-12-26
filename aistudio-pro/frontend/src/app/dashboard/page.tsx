'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useAuth } from '@/components/providers/AuthProvider'
import api from '@/lib/api'
import {
  VideoCameraIcon,
  CodeBracketIcon,
  SparklesIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from '@heroicons/react/24/outline'

interface DashboardData {
  overview: {
    videoCount: number
    projectCount: number
    totalCreditsUsed: number
    currentCredits: number
    tier: string
  }
  recentActivity: {
    creditsUsed: number
    operationCount: number
    period: string
  }
  weeklyBreakdown: Array<{
    action: string
    count: number
    creditsUsed: number
  }>
  referrals: {
    earnings: number
    code: string | null
  }
}

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.getDashboard()
        if (response.success && response.data) {
          setData(response.data as DashboardData)
        }
      } catch (error) {
        console.error('Failed to fetch dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    if (!authLoading && user) {
      fetchDashboard()
    }
  }, [authLoading, user])

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="spinner" />
        </div>
      </DashboardLayout>
    )
  }

  const stats = [
    {
      name: 'Credits Remaining',
      value: data?.overview.currentCredits || user?.credits || 0,
      icon: SparklesIcon,
      change: '+12%',
      changeType: 'positive',
    },
    {
      name: 'Videos Created',
      value: data?.overview.videoCount || 0,
      icon: VideoCameraIcon,
      change: '+4',
      changeType: 'positive',
    },
    {
      name: 'Projects',
      value: data?.overview.projectCount || 0,
      icon: CodeBracketIcon,
      change: '+2',
      changeType: 'positive',
    },
    {
      name: 'Referral Earnings',
      value: `$${(data?.referrals.earnings || 0).toFixed(2)}`,
      icon: CurrencyDollarIcon,
      change: '+$8.70',
      changeType: 'positive',
    },
  ]

  const quickActions = [
    {
      name: 'Generate Video',
      description: 'Create AI-powered videos',
      href: '/videos',
      icon: VideoCameraIcon,
      color: 'bg-purple-500',
    },
    {
      name: 'Code Generation',
      description: 'Generate code from prompts',
      href: '/projects',
      icon: CodeBracketIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'Optimize Prompts',
      description: 'Compress and improve prompts',
      href: '/optimize',
      icon: SparklesIcon,
      color: 'bg-green-500',
    },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name || 'there'}!
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Here&apos;s what&apos;s happening with your AI Studio Pro account.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.name} className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <stat.icon className="h-8 w-8 text-gray-400" aria-hidden="true" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-500 truncate">{stat.name}</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    <p
                      className={`ml-2 flex items-baseline text-sm font-semibold ${
                        stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {stat.changeType === 'positive' ? (
                        <ArrowTrendingUpIcon className="h-4 w-4 flex-shrink-0 self-center text-green-500" />
                      ) : (
                        <ArrowTrendingDownIcon className="h-4 w-4 flex-shrink-0 self-center text-red-500" />
                      )}
                      <span className="ml-1">{stat.change}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {quickActions.map((action) => (
              <Link
                key={action.name}
                href={action.href}
                className="relative group rounded-lg border border-gray-200 bg-white p-6 hover:shadow-lg transition-shadow"
              >
                <div>
                  <span
                    className={`inline-flex rounded-lg p-3 ${action.color} text-white ring-4 ring-white`}
                  >
                    <action.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-lg font-medium text-gray-900 group-hover:text-primary-600">
                    {action.name}
                    <span className="absolute inset-0" aria-hidden="true" />
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">{action.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Usage Breakdown */}
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Weekly Usage</h3>
            {data?.weeklyBreakdown && data.weeklyBreakdown.length > 0 ? (
              <div className="space-y-3">
                {data.weeklyBreakdown.map((item) => (
                  <div key={item.action} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-2 h-2 rounded-full bg-primary-500 mr-3" />
                      <span className="text-sm text-gray-600 capitalize">
                        {item.action.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-gray-900">{item.count} ops</span>
                      <span className="text-xs text-gray-500 ml-2">({item.creditsUsed} credits)</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No activity this week. Start creating!</p>
            )}
          </div>

          {/* Credit Usage */}
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Credit Usage</h3>
            <div className="relative pt-1">
              <div className="flex mb-2 items-center justify-between">
                <div>
                  <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-primary-600 bg-primary-200">
                    {user?.tier || 'Free'} Tier
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold inline-block text-primary-600">
                    {user?.credits || 0} / {user?.tier === 'enterprise' ? '50,000' : user?.tier === 'pro' ? '5,000' : '100'}
                  </span>
                </div>
              </div>
              <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-primary-100">
                <div
                  style={{
                    width: `${Math.min(
                      ((user?.credits || 0) /
                        (user?.tier === 'enterprise' ? 50000 : user?.tier === 'pro' ? 5000 : 100)) *
                        100,
                      100
                    )}%`,
                  }}
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary-500"
                />
              </div>
              <p className="text-sm text-gray-500">
                Credits reset monthly on your billing date.
              </p>
            </div>
            {user?.tier === 'free' && (
              <Link
                href="/upgrade"
                className="mt-4 block w-full text-center btn-primary"
              >
                Upgrade for More Credits
              </Link>
            )}
          </div>
        </div>

        {/* Referral Banner */}
        {data?.referrals.code && (
          <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Earn 30% Commission</h3>
                <p className="mt-1 text-primary-100">
                  Share your referral code and earn on every subscription.
                </p>
                <p className="mt-2 text-sm">
                  Your code: <span className="font-mono font-bold">{data.referrals.code}</span>
                </p>
              </div>
              <Link
                href="/referrals"
                className="shrink-0 bg-white text-primary-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100"
              >
                View Referrals
              </Link>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
