'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useAuth } from '@/components/providers/AuthProvider'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import {
  UserGroupIcon,
  ClipboardDocumentIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  LinkIcon,
} from '@heroicons/react/24/outline'

interface ReferralStats {
  hasReferral: boolean
  code?: string
  url?: string
  stats?: {
    totalClicks: number
    totalConversions: number
    totalEarnings: number
    conversionRate: string
    monthlyConversions: number
  }
  commissionRate?: string
  payoutThreshold?: number
  currentBalance?: number
}

export default function ReferralsPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<ReferralStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [paypalEmail, setPaypalEmail] = useState('')
  const [requestingPayout, setRequestingPayout] = useState(false)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await api.getReferralStats()
      if (response.success) {
        setStats(response.data as ReferralStats)
      }
    } catch (error) {
      console.error('Failed to fetch referral stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateCode = async () => {
    try {
      const response = await api.generateReferralCode()
      if (response.success) {
        toast.success('Referral code generated!')
        fetchStats()
      } else {
        toast.error(response.error || 'Failed to generate code')
      }
    } catch (error) {
      toast.error('An error occurred')
    }
  }

  const copyLink = () => {
    if (stats?.url) {
      navigator.clipboard.writeText(stats.url)
      toast.success('Referral link copied!')
    }
  }

  const copyCode = () => {
    if (stats?.code) {
      navigator.clipboard.writeText(stats.code)
      toast.success('Referral code copied!')
    }
  }

  const requestPayout = async () => {
    if (!paypalEmail.trim()) {
      toast.error('Please enter your PayPal email')
      return
    }

    setRequestingPayout(true)
    try {
      const response = await api.requestPayout(paypalEmail)
      if (response.success) {
        toast.success('Payout request submitted!')
        setPaypalEmail('')
      } else {
        toast.error(response.error || 'Failed to request payout')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setRequestingPayout(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="spinner" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Referral Program</h1>
          <p className="mt-1 text-sm text-gray-500">
            Earn 30% recurring commission on every subscription from your referrals.
          </p>
        </div>

        {/* Commission Banner */}
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">30% Commission</h2>
              <p className="mt-1 text-primary-100">
                Earn recurring revenue for every paying customer you refer
              </p>
            </div>
            <CurrencyDollarIcon className="h-16 w-16 text-white/30" />
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="bg-white/20 rounded-lg p-4">
              <p className="text-sm text-primary-100">Pro Referral</p>
              <p className="text-xl font-bold">$8.70/mo</p>
            </div>
            <div className="bg-white/20 rounded-lg p-4">
              <p className="text-sm text-primary-100">Enterprise Referral</p>
              <p className="text-xl font-bold">$89.70/mo</p>
            </div>
            <div className="bg-white/20 rounded-lg p-4">
              <p className="text-sm text-primary-100">Minimum Payout</p>
              <p className="text-xl font-bold">$50</p>
            </div>
          </div>
        </div>

        {!stats?.hasReferral ? (
          /* No Referral Code Yet */
          <div className="card text-center py-12">
            <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">Get Your Referral Link</h3>
            <p className="mt-1 text-sm text-gray-500">
              Generate your unique referral code to start earning commissions.
            </p>
            <button onClick={generateCode} className="mt-6 btn-primary">
              <LinkIcon className="h-5 w-5 mr-2" />
              Generate Referral Link
            </button>
          </div>
        ) : (
          <>
            {/* Referral Link */}
            <div className="card">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Your Referral Link</h2>
              <div className="flex items-center space-x-4">
                <div className="flex-1 bg-gray-50 rounded-lg px-4 py-3 font-mono text-sm">
                  {stats.url}
                </div>
                <button onClick={copyLink} className="btn-primary">
                  <ClipboardDocumentIcon className="h-5 w-5 mr-2" />
                  Copy Link
                </button>
              </div>
              <div className="mt-4 flex items-center space-x-4">
                <span className="text-sm text-gray-500">Your code:</span>
                <span className="font-mono font-bold text-primary-600">{stats.code}</span>
                <button onClick={copyCode} className="text-sm text-primary-600 hover:text-primary-700">
                  Copy code
                </button>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="card">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <LinkIcon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Clicks</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.stats?.totalClicks || 0}
                    </p>
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <UserGroupIcon className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Conversions</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.stats?.totalConversions || 0}
                    </p>
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <ArrowTrendingUpIcon className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Conversion Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.stats?.conversionRate || '0'}%
                    </p>
                  </div>
                </div>
              </div>
              <div className="card bg-gradient-to-br from-green-50 to-emerald-50">
                <div className="flex items-center">
                  <div className="p-2 bg-green-500 rounded-lg">
                    <CurrencyDollarIcon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500">Total Earnings</p>
                    <p className="text-2xl font-bold text-green-600">
                      ${(stats.stats?.totalEarnings || 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payout Section */}
            <div className="card">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Request Payout</h2>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Available Balance</p>
                    <p className="text-3xl font-bold text-gray-900">
                      ${(user?.referralEarnings || 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Minimum Payout</p>
                    <p className="text-lg font-medium text-gray-700">$50.00</p>
                  </div>
                </div>
              </div>

              {(user?.referralEarnings || 0) >= 50 ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PayPal Email
                    </label>
                    <input
                      type="email"
                      className="input"
                      placeholder="your-paypal@email.com"
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                    />
                  </div>
                  <button
                    onClick={requestPayout}
                    disabled={requestingPayout}
                    className="btn-primary disabled:opacity-50"
                  >
                    {requestingPayout ? 'Processing...' : 'Request Payout'}
                  </button>
                  <p className="text-xs text-gray-500">
                    Payouts are processed within 5-7 business days via PayPal.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  You need at least $50 in earnings to request a payout. Keep sharing your referral link!
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
