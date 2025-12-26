'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import api, { User } from '@/lib/api'

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

export function useAuth() {
  const router = useRouter()
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  })

  const fetchUser = useCallback(async () => {
    const accessToken = localStorage.getItem('accessToken')
    if (!accessToken) {
      setState({ user: null, isLoading: false, isAuthenticated: false })
      return
    }

    try {
      const response = await api.getMe()
      if (response.success && response.data?.user) {
        setState({
          user: response.data.user,
          isLoading: false,
          isAuthenticated: true,
        })
      } else {
        setState({ user: null, isLoading: false, isAuthenticated: false })
      }
    } catch {
      setState({ user: null, isLoading: false, isAuthenticated: false })
    }
  }, [])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  const login = async (email: string, password: string) => {
    setState((prev) => ({ ...prev, isLoading: true }))

    const response = await api.login(email, password)

    if (response.success && response.data) {
      api.setTokens(response.data.accessToken, response.data.refreshToken)
      setState({
        user: response.data.user,
        isLoading: false,
        isAuthenticated: true,
      })
      router.push('/dashboard')
      return { success: true }
    }

    setState((prev) => ({ ...prev, isLoading: false }))
    return { success: false, error: response.error || 'Login failed' }
  }

  const signup = async (
    email: string,
    password: string,
    name?: string,
    referralCode?: string
  ) => {
    setState((prev) => ({ ...prev, isLoading: true }))

    const response = await api.signup(email, password, name, referralCode)

    if (response.success && response.data) {
      api.setTokens(response.data.accessToken, response.data.refreshToken)
      setState({
        user: response.data.user,
        isLoading: false,
        isAuthenticated: true,
      })
      router.push('/dashboard')
      return { success: true }
    }

    setState((prev) => ({ ...prev, isLoading: false }))
    return { success: false, error: response.error || 'Signup failed' }
  }

  const logout = async () => {
    await api.logout()
    setState({ user: null, isLoading: false, isAuthenticated: false })
    router.push('/')
  }

  const refreshUser = async () => {
    await fetchUser()
  }

  return {
    ...state,
    login,
    signup,
    logout,
    refreshUser,
  }
}
