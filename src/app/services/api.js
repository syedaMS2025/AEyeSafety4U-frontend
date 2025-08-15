const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://nishath2025-aeye4safety-backend.hf.space/api"

// Token management
const getToken = () => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token")
    console.log("Getting token from localStorage:", token)
    return token
  }
  return null
}

const setTokens = (accessToken) => {
  if (typeof window !== "undefined") {
    console.log("Storing token in localStorage:", accessToken)
    localStorage.setItem("access_token", accessToken)
  }
}

const setUserData = (userData) => {
  if (typeof window !== "undefined") {
    console.log("Storing user data in localStorage:", userData)
    localStorage.setItem("user_data", JSON.stringify(userData))
  }
}

const getUserData = () => {
  if (typeof window !== "undefined") {
    const userData = localStorage.getItem("user_data")
    if (userData) {
      try {
        return JSON.parse(userData)
      } catch (error) {
        console.error("Failed to parse stored user data:", error)
        localStorage.removeItem("user_data")
      }
    }
  }
  return null
}

const clearTokens = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("access_token")
    localStorage.removeItem("user_data")
  }
}

// Auth API calls
export const authAPI = {
  login: async (username, password) => {
    console.log("Attempting login with:", { username, password })

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.log("Login error:", errorData)
      throw new Error(errorData.error || "Login failed")
    }

    const data = await response.json()
    console.log("Login successful, full response:", data)
    console.log("Token to store:", data.access_token || data.token)
    setTokens(data.access_token || data.token)
    
    // Store user data if provided
    if (data.user) {
      console.log("Storing user data from login:", data.user)
      setUserData(data.user)
    }
    
    return data
  },

  register: async (username, email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        email,
        password,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      let errorMessage = "Registration failed"

      if (errorData.error) {
        errorMessage = errorData.error
      }

      throw new Error(errorMessage)
    }

    const data = await response.json()
    console.log("Registration successful, full response:", data)
    console.log("Token to store:", data.access_token || data.token)
    setTokens(data.access_token || data.token)
    
    // Store user data if provided
    if (data.user) {
      console.log("Storing user data from registration:", data.user)
      setUserData(data.user)
    }
    
    return data
  },

  getCurrentUser: async () => {
    const token = getToken()
    console.log("Getting current user with token:", token)

    // First try to get cached user data
    const cachedUser = getUserData()
    if (cachedUser) {
      console.log("Found cached user data:", cachedUser)
      // Still fetch from server to ensure data is up to date, but return cached data immediately
      // You can uncomment the next line if you want to return cached data without server verification
      // return cachedUser
    }

    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || "Failed to get user data")
    }

    const data = await response.json()
    const user = data.user || data
    
    // Update cached user data
    setUserData(user)
    
    return user
  },

  logout: () => {
    clearTokens()
  },
}

// Profile API calls
export const profileAPI = {
  getProfile: async () => {
    const token = getToken()
    console.log("=== GET PROFILE REQUEST ===")
    console.log("Token:", token)
    console.log("URL:", `${API_BASE_URL}/auth/profile`)
    
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })

    console.log("Response status:", response.status)
    console.log("Response headers:", Object.fromEntries(response.headers.entries()))

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.log("Error response:", errorData)
      throw new Error(errorData.error || "Failed to get profile")
    }

    const data = await response.json()
    console.log("=== GET PROFILE RESPONSE ===")
    console.log("Raw response data:", JSON.stringify(data, null, 2))
    
    // Extract user data from the response - backend sends {user: {...}}
    const user = data.user || data
    console.log("Extracted user data:", JSON.stringify(user, null, 2))
    
    return user
  },

  updateProfile: async (profileData) => {
    const token = getToken()
    console.log("=== UPDATE PROFILE REQUEST ===")
    console.log("Token:", token)
    console.log("URL:", `${API_BASE_URL}/auth/profile`)
    console.log("Data being sent:", JSON.stringify(profileData, null, 2))
    
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(profileData),
    })

    console.log("Update response status:", response.status)
    console.log("Update response headers:", Object.fromEntries(response.headers.entries()))

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.log("Update error response:", errorData)
      throw new Error(errorData.error || "Failed to update profile")
    }

    const data = await response.json()
    console.log("=== UPDATE PROFILE RESPONSE ===")
    console.log("Update response data:", JSON.stringify(data, null, 2))
    
    // Extract user data from the response - backend sends {message: ..., user: {...}}
    const user = data.user || data
    console.log("Extracted updated user data:", JSON.stringify(user, null, 2))
    
    // Update cached user data
    setUserData(user)
    
    return user
  },

  deleteProfile: async () => {
    const token = getToken()
    // Flask backend doesn't have delete profile, so we'll clear local data
    clearTokens()
    return {}
  },
}

// Scan API calls
export const scanAPI = {
  scanProduct: async (imageFile) => {
    const token = getToken()
    console.log("Scanning with token:", token)

    const formData = new FormData()
    formData.append("image", imageFile)

    const headers = {}
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const response = await fetch(`${API_BASE_URL}/inference/analyze-image`, {
      method: "POST",
      headers: headers,
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.log("Scan error:", errorData)
      
      if (response.status === 401) {
        throw new Error("Please login to scan products. The backend requires authentication.")
      }
      
      if (errorData.error && errorData.error.includes("timeout")) {
        throw new Error("Analysis timed out. The AI model is taking too long. Please try again with a clearer image.")
      }
      
      if (errorData.error && errorData.error.includes("referenced before assignment")) {
        throw new Error("Backend error occurred. Please try again or contact support.")
      }
      
      throw new Error(errorData.error || errorData.msg || "Failed to scan product")
    }

    return await response.json()
  },
}

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!getToken()
}

// Export helper functions for user data management
export const getCachedUserData = getUserData
export const setCachedUserData = setUserData
export const clearUserData = clearTokens

// Test function for debugging profile persistence
export const testProfilePersistence = async () => {
  console.log("=== TESTING PROFILE PERSISTENCE ===")
  
  try {
    // Step 1: Save test data (using backend field names and array format)
    const testData = {
      age: 25,
      dietary_restrictions: ["Vegetarian"],
      allergies: ["Nuts"],
      medical_conditions: ["None"]
    }
    
    console.log("Step 1: Saving test data...")
    const saveResult = await profileAPI.updateProfile(testData)
    console.log("Save result:", saveResult)
    
    // Step 2: Immediately retrieve the data
    console.log("Step 2: Retrieving data immediately...")
    const retrieveResult = await profileAPI.getProfile()
    console.log("Retrieve result:", retrieveResult)
    
    // Step 3: Compare what we sent vs what we got back
    console.log("Step 3: Comparison...")
    console.log("Sent:", testData)
    console.log("Received:", {
      age: retrieveResult.age,
      dietary_restrictions: retrieveResult.dietary_restrictions,
      allergies: retrieveResult.allergies,
      medical_conditions: retrieveResult.medical_conditions
    })
    
    const matches = {
      age: testData.age === retrieveResult.age,
      dietary_restrictions: JSON.stringify(testData.dietary_restrictions) === JSON.stringify(retrieveResult.dietary_restrictions),
      allergies: JSON.stringify(testData.allergies) === JSON.stringify(retrieveResult.allergies),
      medical_conditions: JSON.stringify(testData.medical_conditions) === JSON.stringify(retrieveResult.medical_conditions)
    }
    
    console.log("Data matches:", matches)
    
    return { success: true, testData, retrieveResult, matches }
  } catch (error) {
    console.error("Test failed:", error)
    return { success: false, error: error.message }
  }
}
