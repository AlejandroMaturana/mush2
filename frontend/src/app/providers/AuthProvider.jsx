import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { setAccessToken, clearAccessToken, getAccessToken } from '../../shared/api/tokenStore'
import { refreshSession } from '../../shared/api/axiosInstance'
import { logout as apiLogout } from '../../features/auth/api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('mush2_user')
    return stored ? JSON.parse(stored) : null
  })

  const login = useCallback((userData, accessToken) => {
    setUser(userData)
    localStorage.setItem('mush2_user', JSON.stringify(userData))
    setAccessToken(accessToken)
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiLogout()
    } catch (err) {
      console.error('Backend logout failed (best-effort):', err)
    }
    setUser(null)
    localStorage.removeItem('mush2_user')
    clearAccessToken()
  }, [])

  const getToken = useCallback(() => getAccessToken(), [])

  // After a reload the access token (memory) is gone but the httpOnly refresh
  // cookie survives. Restore the session up front instead of letting the first
  // protected request fail and risking a spurious logout.
  useEffect(() => {
    if (!user || getAccessToken()) return
    refreshSession().catch(() => {})
  }, [user])

  return (
    <AuthContext.Provider value={{ user, login, logout, getToken }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export default AuthContext
