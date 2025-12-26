'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  VideoCameraIcon,
  CodeBracketIcon,
  SparklesIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  CurrencyDollarIcon,
  CheckIcon,
} from '@heroicons/react/24/outline'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

const features = [
  {
    name: 'AI Video Generation',
    description: 'Create stunning videos from text prompts. Perfect for marketing, social media, and content creation.',
    icon: VideoCameraIcon,
  },
  {
    name: 'Code Generation',
    description: 'Generate production-ready code in any language. From simple functions to complete applications.',
    icon: CodeBracketIcon,
  },
  {
    name: 'Prompt Optimization',
    description: 'Compress and optimize your prompts to save tokens and reduce API costs by up to 50%.',
    icon: SparklesIcon,
  },
  {
    name: 'Content Creation',
    description: 'Generate blog posts, social media content, newsletters, and podcast scripts in seconds.',
    icon: RocketLaunchIcon,
  },
  {
    name: 'Enterprise Security',
    description: 'SOC 2 compliant with end-to-end encryption, audit logs, and role-based access control.',
    icon: ShieldCheckIcon,
  },
  {
    name: 'Referral Program',
    description: 'Earn 30% recurring commission on every referral. Build passive income with our affiliate program.',
    icon: CurrencyDollarIcon,
  },
]

const pricingPlans = [
  {
    name: 'Free',
    price: '$0',
    description: 'Perfect for getting started',
    features: [
      '100 credits/month',
      '5 videos',
      '3 projects',
      'Basic support',
      'Community access',
    ],
    cta: 'Get Started',
    href: '/signup',
    popular: false,
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/month',
    description: 'For professionals and growing teams',
    features: [
      '5,000 credits/month',
      'Unlimited videos',
      'Unlimited projects',
      'Priority support',
      'API access',
      '30% annual discount',
    ],
    cta: 'Start Free Trial',
    href: '/signup?plan=pro',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: '$299',
    period: '/month',
    description: 'For large organizations',
    features: [
      '50,000 credits/month',
      'Everything in Pro',
      'Dedicated support',
      'SLA guarantee',
      'White-label option',
      'Custom integrations',
    ],
    cta: 'Contact Sales',
    href: '/contact',
    popular: false,
  },
]

const testimonials = [
  {
    content: "AI Studio Pro has transformed how we create content. We've reduced our production time by 80% and the quality is incredible.",
    author: 'Sarah Chen',
    role: 'Marketing Director',
    company: 'TechCorp Inc.',
  },
  {
    content: "The code generation feature saved us months of development time. It's like having an extra team of senior developers.",
    author: 'Michael Rodriguez',
    role: 'CTO',
    company: 'StartupXYZ',
  },
  {
    content: "Best investment we've made this year. The ROI is undeniable - we generate more content with fewer resources.",
    author: 'Emily Johnson',
    role: 'CEO',
    company: 'Creative Agency',
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-700 pt-24 pb-32">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Enterprise AI Platform
              <span className="block text-primary-200">for Modern Teams</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-primary-100">
              Generate videos, code, and content with the power of AI.
              Scale your creative output while reducing costs by 50%.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/signup" className="btn-primary bg-white text-primary-700 hover:bg-gray-100">
                Start Free Trial
              </Link>
              <Link href="/demo" className="text-sm font-semibold leading-6 text-white hover:text-primary-100">
                Watch Demo <span aria-hidden="true">→</span>
              </Link>
            </div>
            <p className="mt-4 text-sm text-primary-200">
              No credit card required • 100 free credits included
            </p>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="section-title">Everything you need to create at scale</h2>
            <p className="section-subtitle">
              Powerful AI tools designed for professionals who demand quality and speed.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-5xl">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="card-hover"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100">
                    <feature.icon className="h-6 w-6 text-primary-600" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900">{feature.name}</h3>
                  <p className="mt-2 text-gray-600">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 sm:py-32 bg-gray-50">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="section-title">Simple, transparent pricing</h2>
            <p className="section-subtitle">
              Choose the plan that fits your needs. Upgrade or downgrade anytime.
            </p>
          </div>
          <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-3">
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`relative card ${
                  plan.popular
                    ? 'ring-2 ring-primary-600 shadow-xl'
                    : 'ring-1 ring-gray-200'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center rounded-full bg-primary-600 px-4 py-1 text-xs font-semibold text-white">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
                  <div className="mt-4 flex items-baseline justify-center">
                    <span className="text-4xl font-bold tracking-tight text-gray-900">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="ml-1 text-lg text-gray-500">{plan.period}</span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-gray-500">{plan.description}</p>
                </div>
                <ul className="mt-8 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center">
                      <CheckIcon className="h-5 w-5 flex-shrink-0 text-primary-600" />
                      <span className="ml-3 text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`mt-8 block w-full text-center ${
                    plan.popular ? 'btn-primary' : 'btn-outline'
                  }`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="section-title">Loved by thousands of creators</h2>
            <p className="section-subtitle">
              See what our customers are saying about AI Studio Pro.
            </p>
          </div>
          <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.author}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="card"
              >
                <p className="text-gray-600 italic">&ldquo;{testimonial.content}&rdquo;</p>
                <div className="mt-6">
                  <p className="font-semibold text-gray-900">{testimonial.author}</p>
                  <p className="text-sm text-gray-500">
                    {testimonial.role} at {testimonial.company}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden bg-primary-600 py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to transform your workflow?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-primary-100">
              Join thousands of professionals using AI Studio Pro to create better content, faster.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/signup" className="btn-primary bg-white text-primary-700 hover:bg-gray-100">
                Get Started for Free
              </Link>
              <Link href="/pricing" className="text-sm font-semibold leading-6 text-white hover:text-primary-100">
                View Pricing <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
