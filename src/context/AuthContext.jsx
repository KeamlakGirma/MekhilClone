import { createContext, useContext, useEffect, useState } from 'react'
import { getUsers, createUser } from '../data/store.js'

const AuthContext = createContext(null)
const STORAGE_KEY = 'mekhil_user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try { setUser(JSON.parse(raw)) } catch { /* ignore */ }
    }
    // Dev override: ?admin=1 in URL promotes to admin
    const params = new URLSearchParams(window.location.search)
    if (params.get('admin') === '1') {
      const promoted = { name: 'Admin', email: 'admin@mekhil.com', role: 'admin', enrolled: [] }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(promoted))
      setUser(promoted)
    }
  }, [])

  // const login = (email) => {
  //   const isAdmin = email === 'admin@mekhil.com'
  //   const u = {
  //     name: email.split('@')[0],
  //     email,
  //     firstName: 'Keamlak',
  //     lastName: 'Girma',
  //     role: isAdmin ? 'admin' : 'user',
  //     enrolled: ['finding-x-in-marketing'],
  //   }
  //   localStorage.setItem(STORAGE_KEY, JSON.stringify(u))
  //   setUser(u)
  // }

    const login = (email) => {
    const users = getUsers()
    const existing = users.find(u => u.email?.toLowerCase() === email.toLowerCase())

    let u
    if (existing) {
      // ✅ Real user — preserve their stored tags, role, etc.
      u = existing
    } else {
      // 🧪 First-time demo login — fabricate and persist so admin sees them
      const isAdmin = email === 'admin@mekhil.com'
      u = {
        id: 'u_' + Date.now(),
        name: email.split('@')[0],
        email,
        firstName: 'Demo',
        lastName: 'User',
        role: isAdmin ? 'admin' : 'user',
        tags: isAdmin ? ['masterclass', 'premium'] : [],
        enrolled: ['finding-x-in-marketing'],
        createdAt: new Date().toISOString(),
      }
      createUser(u)
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(u))
    setUser(u)
  }

  const signup = (payload) => {
    const u = { ...payload, role: 'user', enrolled: [] }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u))
    setUser(u)
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  const isAdmin = user?.role === 'admin'

  const hasTag = (requiredTags) => {
    if (isAdmin) return true
    if (!requiredTags || requiredTags.length === 0) return true
    if (!user?.tags) return false
    const reqs = Array.isArray(requiredTags) ? requiredTags : [requiredTags]
    return reqs.some(t => user.tags.includes(t))
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isAuthed: !!user, isAdmin, hasTag }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)