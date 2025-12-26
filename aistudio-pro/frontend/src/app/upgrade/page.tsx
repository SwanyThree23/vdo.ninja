'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useAuth } from '@/components/providers/AuthProvider'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { CheckIcon, SparklesIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'

const plans = [
  {
    id: 'pro',
    name: 'Pro',
    price: { monthly: 29, annually: 244 },
    description: 'For professionals who need more power',
    features: [
      '5,000 credits/month',
      'Unlimited videos',
      'Unlimited projects',
      'Priority support',
      'API access',
      'Advanced analytics',
      'Custom integrations',
    ],
    highlighted: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: { monthly: 299, annually: 2512 },
    description: 'For large teams with advanced needs',
    features: [
      '50,000 credits/month',
      'Everything in Pro',
      'Dedicated account manager',
      '99.9% SLA guarantee',
      'White-label option',
      'Custom AI training',
      'On-premise deployment',
      'SSO & SAML',
    ],
    highlighted: false,
  },
]

export default function UpgradePage() {
  const router = useRouter()
  const { user } = useAuth()
  const [frequency, setFrequency] = useState<'monthly' | 'annually'>('monthly')
  const [loading, setLoading] = useState<string | null>(null)

  const handleUpgrade = async (planId: string) => {
    setLoading(planId)
    try {
      const response = await api.createSubscription(
        planId as 'pro' | 'enterprise',
        frequency === 'annually'
      )
      if (response.success && response.data) {
        const data = response.data as { url: string }
        window.location.href = data.url
      } else {
        toast.error(response.error || 'Failed to initiate upgrade')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setLoading(null)
    }
  }

  // If user is already on a paid plan
  if (user?.tier !== 'free') {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto text-center py-12">
          <SparklesIcon className="mx-auto h-16 w-16 text-primary-500" />
          <h1 className="mt-4 text-2xl font-bold text-gray-900">
            You&apos;re already on the {user?.tier} plan!
          </h1>
          <p className="mt-2 text-gray-600">
            Enjoy all the benefits of your current subscription.
          </p>
          <button
            onClick={() => router.push('/billing')}
            className="mt-6 btn-primary"
          >
            Manage Subscription
          </button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900">Upgrade Your Plan</h1>
          <p className="mt-2 text-lg text-gray-600">
            Get more credits and unlock premium features
          </p>

          {/* Frequency Toggle */}
          <div className="mt-8 flex justify-center">
            <div className="relative flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setFrequency('monthly')}
                className={clsx(
                  'px-6 py-2 text-sm font-medium rounded-md transition-colors',
                  frequency === 'monthly'
                    ? 'bg-white text-gray-900 shadow'
                    : 'text-gray-500 hover:text-gray-700'
                )}
              >
                Monthly
              </button>
              <button
                onClick={() => setFrequency('annually')}
                className={clsx(
                  'px-6 py-2 text-sm font-medium rounded-md transition-colors',
                  frequency === 'annually'
                    ? 'bg-white text-gray-900 shadow'
                    : 'text-gray-500 hover:text-gray-700'
                )}
              >
                Annually
                <span className="ml-1 text-xs text-green-600 font-semibold">Save 30%</span>
              </button>
            </div>
          </div>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={clsx(
                'relative rounded-2xl p-8',
                plan.highlighted
                  ? 'bg-primary-600 text-white ring-4 ring-primary-600 ring-offset-2'
                  : 'bg-white border-2 border-gray-200'
              )}
            >
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full">
                    MOST POPULAR
                  </span>
                </div>
              )}

              <div className="text-center">
                <h2 className={clsx(
                  'text-2xl font-bold',
                  plan.highlighted ? 'text-white' : 'text-gray-900'
                )}>
                  {plan.name}
                </h2>
                <p className={clsx(
                  'mt-2 text-sm',
                  plan.highlighted ? 'text-primary-100' : 'text-gray-500'
                )}>
                  {plan.description}
                </p>

                <div className="mt-6">
                  <span className={clsx(
                    'text-5xl font-bold',
                    plan.highlighted ? 'text-white' : 'text-gray-900'
                  )}>
                    ${plan.price[frequency]}
                  </span>
                  <span className={clsx(
                    'text-lg',
                    plan.highlighted ? 'text-primary-200' : 'text-gray-500'
                  )}>
                    /{frequency === 'monthly' ? 'mo' : 'yr'}
                  </span>
                </div>

                {frequency === 'annually' && (
                  <p className={clsx(
                    'mt-1 text-sm',
                    plan.highlighted ? 'text-primary-200' : 'text-green-600'
                  )}>
                    Save ${(plan.price.monthly * 12 - plan.price.annually).toFixed(0)}/year
                  </p>
                )}
              </div>

              <ul className="mt-8 space-y-3">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center">
                    <CheckIcon className={clsx(
                      'h-5 w-5 flex-shrink-0',
                      plan.highlighted ? 'text-primary-200' : 'text-primary-500'
                    )} />
                    <span className={clsx(
                      'ml-3 text-sm',
                      plan.highlighted ? 'text-white' : 'text-gray-600'
                    )}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleUpgrade(plan.id)}
                disabled={loading === plan.id}
                className={clsx(
                  'mt-8 w-full py-3 px-4 rounded-lg font-semibold transition-colors disabled:opacity-50',
                  plan.highlighted
                    ? 'bg-white text-primary-600 hover:bg-gray-100'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                )}
              >
                {loading === plan.id ? 'Processing...' : `Upgrade to ${plan.name}`}
              </button>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-16 text-center">
          <h3 className="text-lg font-medium text-gray-900">Questions?</h3>
          <p className="mt-2 text-gray-600">
            Contact us at{' '}
            <a href="mailto:support@aistudio.pro" className="text-primary-600 hover:underline">
              support@aistudio.pro
            </a>
          </p>
        </div>
      </div>
    </DashboardLayout>
  )
}
