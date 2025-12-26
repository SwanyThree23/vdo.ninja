import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/components/providers/AuthProvider'
import { AnalyticsProvider } from '@/components/providers/AnalyticsProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Studio Pro - Enterprise AI Platform',
  description: 'Production-ready AI platform with video generation, code creation, and content optimization.',
  keywords: ['AI', 'video generation', 'code generation', 'content creation', 'SaaS'],
  authors: [{ name: 'AI Studio Pro' }],
  openGraph: {
    title: 'AI Studio Pro - Enterprise AI Platform',
    description: 'Production-ready AI platform with video generation, code creation, and content optimization.',
    url: 'https://aistudio.pro',
    siteName: 'AI Studio Pro',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Studio Pro - Enterprise AI Platform',
    description: 'Production-ready AI platform with video generation, code creation, and content optimization.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <AnalyticsProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  iconTheme: {
                    primary: '#10B981',
                    secondary: '#fff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#EF4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </AnalyticsProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
