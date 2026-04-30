// Purpose: Auth context — manages JWT tokens, user info, login/logout across the app

import React, { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

const AuthContext = createContext(null)

function decodeJWT(token) {
  try {
    const payload = token.split('.')[1]
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null)
  const [role, setRole]   = useState(null)
  const [loading, setLoading] = useState(true)

  // Restore session from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      const decoded = decodeJWT(token)
      if (decoded) {
        setUser({ username: decoded.username || decoded.user_id, ...decoded })
        setRole(decoded.role || null)
      }
    }
    setLoading(false)
  }, [])

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login/', { username, password })
    const { access, refresh } = data

    localStorage.setItem('accessToken', access)
    localStorage.setItem('refreshToken', refresh)

    const decoded = decodeJWT(access)
    // Fetch full user profile to get role
    const meRes = await api.get('/auth/me/', {
      headers: { Authorization: `Bearer ${access}` },
    })
    const userData = meRes.data
    setUser(userData)
    setRole(userData.role)
    localStorage.setItem('userRole', userData.role)
    localStorage.setItem('userId', userData.id)

    return userData.role
  }

  const logout = () => {
    localStorage.clear()
    setUser(null)
    setRole(null)
    window.location.href = '/login'
  }

  return (
    <AuthContext.Provider value={{ user, role, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
