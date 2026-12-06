import { createContext, useContext, useMemo, useState } from 'react'
import { getTokenUser, loginUser, logoutUser, readStoredToken, registerUser, storeToken } from '../services/auth.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readStoredToken())
  const [user, setUser] = useState(() => getTokenUser(readStoredToken()))

  async function register(details) {
    const result = await registerUser(details)
    storeToken(result.token)
    setToken(result.token)
    setUser(result.user)
  }

  async function login(details) {
    const result = await loginUser(details)
    storeToken(result.token)
    setToken(result.token)
    setUser(result.user)
  }

  async function logout() {
    await logoutUser(token)
    setToken(null)
    setUser(null)
  }

  const value = useMemo(() => ({ user, token, isAuthenticated: Boolean(user), register, login, logout }), [user, token])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used within AuthProvider')
  return value
}
