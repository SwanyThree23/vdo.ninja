'use client'

import { useEffect, ReactNode } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import posthog from 'posthog-js'

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY
const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com'

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Initialize PostHog
    if (POSTHOG_KEY && typeof window !== 'undefined') {
      posthog.init(POSTHOG_KEY, {
        api_host: POSTHOG_HOST,
        capture_pageview: false, // We'll capture manually
        persistence: 'localStorage',
      })
    }
  }, [])

  useEffect(() => {
    // Track page views
    if (POSTHOG_KEY && pathname) {
      const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '')
      posthog.capture('$pageview', { $current_url: url })
    }
  }, [pathname, searchParams])

  return <>{children}</>
}

// Analytics helper functions
export const analytics = {
  identify: (userId: string, traits?: Record<string, unknown>) => {
    if (POSTHOG_KEY) {
      posthog.identify(userId, traits)
    }
  },

  track: (event: string, properties?: Record<string, unknown>) => {
    if (POSTHOG_KEY) {
      posthog.capture(event, properties)
    }
  },

  reset: () => {
    if (POSTHOG_KEY) {
      posthog.reset()
    }
  },

  setPersonProperties: (properties: Record<string, unknown>) => {
    if (POSTHOG_KEY) {
      posthog.people.set(properties)
    }
  },
}
