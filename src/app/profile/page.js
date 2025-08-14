"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProfilePage from '../components/ProfilePage'
import { authAPI, isAuthenticated } from '../services/api'

export default function ProfileRoute() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0) // Add refresh key to force re-render

  useEffect(() => {
    const checkAuth = async () => {
      setLoading(true)
      setUser(null) // Reset user state
      
      if (isAuthenticated()) {
        try {
          const userData = await authAPI.getCurrentUser()
          console.log("Profile page: Current user data:", userData)
          setUser(userData)
        } catch (error) {
          console.error("Auth check failed:", error)
          authAPI.logout()
          setUser(null)
        }
      }
      setLoading(false)
    }

    checkAuth()
  }, []) // Empty dependency array is fine here

  // Add window focus listener to refresh data when user comes back to the app
  useEffect(() => {
    const handleFocus = () => {
      if (isAuthenticated() && user) {
        console.log("Window focused, refreshing profile data")
        setRefreshKey(prev => prev + 1) // Force ProfilePage to refresh
      }
    }

    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [user])

  const handleLogout = () => {
    authAPI.logout()
    setUser(null)
    router.push('/')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <ProfilePage
      key={refreshKey} // Use refresh key to force re-mount when needed
      user={user}
      onLogout={handleLogout}
      onNavigateToLogin={() => router.push('/login')}
      onNavigateToRegister={() => router.push('/register')}
    />
  )
}
