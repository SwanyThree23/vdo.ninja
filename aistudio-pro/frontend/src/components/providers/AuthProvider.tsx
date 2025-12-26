'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import api, { User } from '@/lib/api'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (email: string, password: string, name?: string, referralCode?: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchUser = useCallback(async () => {
    if (typeof window === 'undefined') return

    const accessToken = localStorage.getItem('accessToken')
    if (!accessToken) {
      setUser(null)
      setIsLoading(false)
      return
    }

    try {
      const response = await api.getMe()
      if (response.success && response.data?.user) {
        setUser(response.data.user)
      } else {
        setUser(null)
        api.clearTokens()
      }
    } catch {
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await api.login(email, password)
      if (response.success && response.data) {
        api.setTokens(response.data.accessToken, response.data.refreshToken)
        setUser(response.data.user)
        router.push('/dashboard')
        return { success: true }
      }
      return { success: false, error: response.error || 'Login failed' }
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (
    email: string,
    password: string,
    name?: string,
    referralCode?: string
  ) => {
    setIsLoading(true)
    try {
      const response = await api.signup(email, password, name, referralCode)
      if (response.success && response.data) {
        api.setTokens(response.data.accessToken, response.data.refreshToken)
        setUser(response.data.user)
        router.push('/dashboard')
        return { success: true }
      }
      return { success: false, error: response.error || 'Signup failed' }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    await api.logout()
    setUser(null)
    router.push('/')
  }

  const refreshUser = async () => {
    await fetchUser()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
