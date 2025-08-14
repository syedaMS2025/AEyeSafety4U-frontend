"use client"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from 'next/navigation'
import LoginPage from "./components/LoginPage"
import RegisterPage from "./components/RegisterPage"
import ProfilePage from "./components/ProfilePage"
import ProductScanPage from "./components/ProductScanPage"
import LoadingSpinner from "./components/LoadingSpinner"
import { authAPI, isAuthenticated } from "./services/api"

export default function App() {
  const router = useRouter()
  const pathname = usePathname()
  // Derive current page from URL
  const currentPage = pathname === '/profile' ? 'profile'
                     : pathname === '/login' ? 'login'
                     : pathname === '/register' ? 'register'
                     : 'scan'
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true) // Add page initialization loading
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    // Check if user is already authenticated on app load
    const checkAuth = async () => {
      setPageLoading(true)
      
      if (isAuthenticated()) {
        try {
          const userData = await authAPI.getCurrentUser()
          console.log("getCurrentUser returned:", userData)
          console.log("userData properties:", {
            username: userData.username,
            email: userData.email,
            id: userData.id
          })
          setUser(userData)
        } catch (error) {
          console.error("Auth check failed:", error)
          authAPI.logout()
        }
      }
      
      // Small delay to prevent flash
      setTimeout(() => {
        setPageLoading(false)
      }, 500)
    }

    checkAuth()
  }, [])

  const handleLogin = async (username, password) => {
      router.push('/')
    try {
      const loginResult = await authAPI.login(username, password)
      console.log("Login result:", loginResult)
      const userData = await authAPI.getCurrentUser()
      console.log("After login, getCurrentUser returned:", userData)
      setUser(userData)
      setCurrentPage("scan")
    } catch (error) {
      throw error
    }
  }

  const handleRegister = async (username, email, password) => {
      router.push('/')
    try {
      // Register the user
      const registerResult = await authAPI.register(username, email, password)
      console.log("Register result:", registerResult)
      // Auto-login after successful registration
      const userData = await authAPI.getCurrentUser()
      console.log("After register, getCurrentUser returned:", userData)
      setUser(userData)
      // Redirect to scan page
      setCurrentPage("scan")
    } catch (error) {
      throw error
    }
  }

  const handleLogout = () => {
    authAPI.logout()
    setUser(null)
    router.push('/')
  }

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-[#f8fbfc]" style={{ fontFamily: '"DM Sans", system-ui, -apple-system, sans-serif' }}>
        <LoadingSpinner message="Loading application..." size="xlarge" />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fbfc]" style={{ fontFamily: '"DM Sans", system-ui, -apple-system, sans-serif' }}>
        <LoadingSpinner message="Initializing application..." size="xlarge" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8fbfc]" style={{ fontFamily: '"DM Sans", system-ui, -apple-system, sans-serif' }}>
      <ProductScanPage />
    </div>
  )
}
