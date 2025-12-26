'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CheckIcon } from '@heroicons/react/24/outline'
import { motion } from 'framer-motion'
import clsx from 'clsx'

const plans = [
  {
    name: 'Free',
    id: 'free',
    href: '/signup',
    price: { monthly: '$0', annually: '$0' },
    description: 'Perfect for getting started and exploring our features.',
    features: [
      '100 credits/month',
      '5 videos',
      '3 projects',
      'Basic support',
      'Community access',
    ],
    mostPopular: false,
  },
  {
    name: 'Pro',
    id: 'pro',
    href: '/signup?plan=pro',
    price: { monthly: '$29', annually: '$244' },
    description: 'For professionals who need more power and flexibility.',
    features: [
      '5,000 credits/month',
      'Unlimited videos',
      'Unlimited projects',
      'Priority support',
      'API access',
      'Advanced analytics',
      'Custom integrations',
    ],
    mostPopular: true,
  },
  {
    name: 'Enterprise',
    id: 'enterprise',
    href: '/contact',
    price: { monthly: '$299', annually: '$2,512' },
    description: 'For large teams with advanced security and support needs.',
    features: [
      '50,000 credits/month',
      'Everything in Pro',
      'Dedicated support',
      '99.9% SLA guarantee',
      'White-label option',
      'Custom AI training',
      'On-premise deployment',
      'SSO & SAML',
    ],
    mostPopular: false,
  },
]

const creditPackages = [
  { id: '100', credits: 100, price: 9 },
  { id: '500', credits: 500, price: 39 },
  { id: '1000', credits: 1000, price: 69 },
]

export default function PricingPage() {
  const [frequency, setFrequency] = useState<'monthly' | 'annually'>('monthly')

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-24">
        {/* Hero */}
        <div className="mx-auto max-w-7xl px-6 lg:px-8 py-16">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
              Simple, transparent pricing
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Choose the plan that works for you. All plans include a 14-day free trial.
              No credit card required to start.
            </p>
          </div>

          {/* Frequency toggle */}
          <div className="mt-16 flex justify-center">
            <div className="grid grid-cols-2 gap-x-1 rounded-full p-1 text-center text-xs font-semibold leading-5 ring-1 ring-inset ring-gray-200">
              <button
                onClick={() => setFrequency('monthly')}
                className={clsx(
                  'cursor-pointer rounded-full px-4 py-2',
                  frequency === 'monthly'
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-500'
                )}
              >
                Monthly
              </button>
              <button
                onClick={() => setFrequency('annually')}
                className={clsx(
                  'cursor-pointer rounded-full px-4 py-2',
                  frequency === 'annually'
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-500'
                )}
              >
                Annually
                <span className="ml-1 text-primary-200">(Save 30%)</span>
              </button>
            </div>
          </div>

          {/* Pricing cards */}
          <div className="isolate mx-auto mt-10 grid max-w-md grid-cols-1 gap-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={clsx(
                  plan.mostPopular
                    ? 'ring-2 ring-primary-600'
                    : 'ring-1 ring-gray-200',
                  'rounded-3xl p-8 xl:p-10 bg-white'
                )}
              >
                <div className="flex items-center justify-between gap-x-4">
                  <h3
                    className={clsx(
                      plan.mostPopular ? 'text-primary-600' : 'text-gray-900',
                      'text-lg font-semibold leading-8'
                    )}
                  >
                    {plan.name}
                  </h3>
                  {plan.mostPopular && (
                    <p className="rounded-full bg-primary-600/10 px-2.5 py-1 text-xs font-semibold leading-5 text-primary-600">
                      Most popular
                    </p>
                  )}
                </div>
                <p className="mt-4 text-sm leading-6 text-gray-600">{plan.description}</p>
                <p className="mt-6 flex items-baseline gap-x-1">
                  <span className="text-4xl font-bold tracking-tight text-gray-900">
                    {plan.price[frequency]}
                  </span>
                  {plan.id !== 'free' && (
                    <span className="text-sm font-semibold leading-6 text-gray-600">
                      /{frequency === 'monthly' ? 'month' : 'year'}
                    </span>
                  )}
                </p>
                <Link
                  href={plan.href}
                  className={clsx(
                    plan.mostPopular
                      ? 'bg-primary-600 text-white shadow-sm hover:bg-primary-500'
                      : 'text-primary-600 ring-1 ring-inset ring-primary-200 hover:ring-primary-300',
                    'mt-6 block rounded-md py-2 px-3 text-center text-sm font-semibold leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600'
                  )}
                >
                  {plan.id === 'enterprise' ? 'Contact sales' : 'Get started'}
                </Link>
                <ul role="list" className="mt-8 space-y-3 text-sm leading-6 text-gray-600 xl:mt-10">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-x-3">
                      <CheckIcon className="h-6 w-5 flex-none text-primary-600" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Credit packages */}
        <div className="bg-gray-50 py-16">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Need more credits?
              </h2>
              <p className="mt-4 text-lg text-gray-600">
                Purchase additional credit packs anytime. Credits never expire.
              </p>
            </div>

            <div className="mx-auto mt-10 grid max-w-lg grid-cols-1 gap-6 sm:grid-cols-3 sm:max-w-none">
              {creditPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex flex-col rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200"
                >
                  <h3 className="text-lg font-semibold leading-8 text-gray-900">
                    {pkg.credits} Credits
                  </h3>
                  <p className="mt-4 flex items-baseline gap-x-2">
                    <span className="text-4xl font-bold tracking-tight text-gray-900">
                      ${pkg.price}
                    </span>
                    <span className="text-sm text-gray-500">one-time</span>
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    ${(pkg.price / pkg.credits * 100).toFixed(1)}¢ per credit
                  </p>
                  <Link
                    href={`/upgrade?credits=${pkg.id}`}
                    className="mt-6 block rounded-md bg-primary-50 py-2 px-3 text-center text-sm font-semibold text-primary-600 hover:bg-primary-100"
                  >
                    Purchase
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Frequently asked questions
          </h2>
          <dl className="mt-10 space-y-8">
            <div>
              <dt className="text-lg font-semibold leading-8 text-gray-900">
                What happens when I run out of credits?
              </dt>
              <dd className="mt-3 text-base leading-7 text-gray-600">
                When you run out of credits, you&apos;ll be prompted to upgrade your plan or purchase
                additional credit packs. Your existing work is never affected.
              </dd>
            </div>
            <div>
              <dt className="text-lg font-semibold leading-8 text-gray-900">
                Can I switch plans at any time?
              </dt>
              <dd className="mt-3 text-base leading-7 text-gray-600">
                Yes! You can upgrade or downgrade your plan at any time. When upgrading, you&apos;ll
                receive the new credits immediately. When downgrading, the change takes effect at
                your next billing cycle.
              </dd>
            </div>
            <div>
              <dt className="text-lg font-semibold leading-8 text-gray-900">
                Do credits roll over?
              </dt>
              <dd className="mt-3 text-base leading-7 text-gray-600">
                Monthly subscription credits reset each billing cycle and don&apos;t roll over.
                However, purchased credit packs never expire.
              </dd>
            </div>
            <div>
              <dt className="text-lg font-semibold leading-8 text-gray-900">
                Is there a refund policy?
              </dt>
              <dd className="mt-3 text-base leading-7 text-gray-600">
                We offer a 14-day money-back guarantee on all paid plans. If you&apos;re not satisfied,
                contact our support team for a full refund.
              </dd>
            </div>
          </dl>
        </div>
      </main>

      <Footer />
    </div>
  )
}
