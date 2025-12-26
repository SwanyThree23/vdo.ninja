'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useAuth } from '@/components/providers/AuthProvider'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import {
  CreditCardIcon,
  SparklesIcon,
  ArrowPathIcon,
  CheckIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'

interface CreditPackage {
  id: string
  credits: number
  price: number
  pricePerCredit: string
}

export default function BillingPage() {
  const { user, refreshUser } = useAuth()
  const [packages, setPackages] = useState<CreditPackage[]>([])
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState<string | null>(null)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    fetchPackages()
  }, [])

  const fetchPackages = async () => {
    try {
      const response = await api.getCreditPackages()
      if (response.success && response.data) {
        setPackages((response.data as { packages: CreditPackage[] }).packages || [])
      }
    } catch (error) {
      console.error('Failed to fetch packages:', error)
    } finally {
      setLoading(false)
    }
  }

  const purchaseCredits = async (packageId: string) => {
    setPurchasing(packageId)
    try {
      const response = await api.purchaseCredits(packageId)
      if (response.success && response.data) {
        const data = response.data as { url: string }
        window.location.href = data.url
      } else {
        toast.error(response.error || 'Failed to initiate purchase')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setPurchasing(null)
    }
  }

  const cancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      return
    }

    setCancelling(true)
    try {
      const response = await api.cancelSubscription()
      if (response.success) {
        toast.success('Subscription cancelled. You will retain access until the end of your billing period.')
        refreshUser()
      } else {
        toast.error(response.error || 'Failed to cancel subscription')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setCancelling(false)
    }
  }

  const tierBenefits: Record<string, string[]> = {
    free: ['100 credits/month', '5 videos', '3 projects', 'Basic support'],
    pro: ['5,000 credits/month', 'Unlimited videos', 'Unlimited projects', 'Priority support', 'API access'],
    enterprise: ['50,000 credits/month', 'Everything in Pro', 'Dedicated support', 'SLA guarantee', 'White-label option'],
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Billing & Subscription</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your subscription and purchase additional credits.
          </p>
        </div>

        {/* Current Plan */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-gray-900">Current Plan</h2>
            {user?.tier !== 'enterprise' && (
              <Link href="/upgrade" className="btn-primary text-sm py-2">
                Upgrade Plan
              </Link>
            )}
          </div>

          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <span className={clsx(
                  'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium capitalize',
                  user?.tier === 'enterprise' ? 'bg-purple-100 text-purple-800' :
                  user?.tier === 'pro' ? 'bg-primary-100 text-primary-800' :
                  'bg-gray-200 text-gray-800'
                )}>
                  {user?.tier || 'Free'} Plan
                </span>
                <div className="mt-4">
                  <p className="text-3xl font-bold text-gray-900">
                    {user?.credits || 0} <span className="text-lg font-normal text-gray-500">credits remaining</span>
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Monthly limit</p>
                <p className="text-2xl font-bold text-gray-900">
                  {user?.tier === 'enterprise' ? '50,000' : user?.tier === 'pro' ? '5,000' : '100'}
                </p>
              </div>
            </div>

            {/* Benefits */}
            <div className="mt-6 border-t pt-6">
              <p className="text-sm font-medium text-gray-700 mb-3">Your plan includes:</p>
              <ul className="grid grid-cols-2 gap-2">
                {(tierBenefits[user?.tier || 'free'] || []).map((benefit, i) => (
                  <li key={i} className="flex items-center text-sm text-gray-600">
                    <CheckIcon className="h-4 w-4 text-green-500 mr-2" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>

            {/* Cancel subscription */}
            {user?.stripeSubscriptionId && (
              <div className="mt-6 pt-6 border-t">
                <button
                  onClick={cancelSubscription}
                  disabled={cancelling}
                  className="text-sm text-red-600 hover:text-red-700 disabled:opacity-50"
                >
                  {cancelling ? 'Cancelling...' : 'Cancel subscription'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Credit Packages */}
        <div className="card">
          <h2 className="text-lg font-medium text-gray-900 mb-6">Purchase Additional Credits</h2>
          <p className="text-sm text-gray-500 mb-6">
            Need more credits? Purchase a one-time credit pack. Credits never expire.
          </p>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="spinner" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="border rounded-lg p-6 hover:border-primary-300 transition-colors"
                >
                  <div className="flex items-center mb-4">
                    <SparklesIcon className="h-8 w-8 text-primary-500" />
                    <div className="ml-3">
                      <p className="text-2xl font-bold text-gray-900">{pkg.credits}</p>
                      <p className="text-sm text-gray-500">credits</p>
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-gray-900 mb-1">${pkg.price}</p>
                  <p className="text-sm text-gray-500 mb-4">
                    {pkg.pricePerCredit}¢ per credit
                  </p>
                  <button
                    onClick={() => purchaseCredits(pkg.id)}
                    disabled={purchasing === pkg.id}
                    className="w-full btn-secondary disabled:opacity-50"
                  >
                    {purchasing === pkg.id ? (
                      <ArrowPathIcon className="h-5 w-5 animate-spin" />
                    ) : (
                      'Purchase'
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment Method */}
        <div className="card">
          <h2 className="text-lg font-medium text-gray-900 mb-6">Payment Method</h2>
          {user?.stripeCustomerId ? (
            <div className="flex items-center justify-between py-4 border rounded-lg px-4">
              <div className="flex items-center">
                <CreditCardIcon className="h-8 w-8 text-gray-400" />
                <div className="ml-4">
                  <p className="font-medium text-gray-900">•••• •••• •••• 4242</p>
                  <p className="text-sm text-gray-500">Expires 12/25</p>
                </div>
              </div>
              <button className="btn-secondary text-sm py-2">Update</button>
            </div>
          ) : (
            <div className="text-center py-8 border rounded-lg bg-gray-50">
              <CreditCardIcon className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-500">No payment method on file</p>
              <p className="text-xs text-gray-400">Add a payment method when you upgrade or purchase credits</p>
            </div>
          )}
        </div>

        {/* Billing History */}
        <div className="card">
          <h2 className="text-lg font-medium text-gray-900 mb-6">Billing History</h2>
          <div className="text-center py-8 text-gray-500">
            <p>No billing history available</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
