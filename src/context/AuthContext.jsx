// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)
const STORAGE_KEY = 'mekhil_user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try { setUser(JSON.parse(raw)) } catch { /* ignore */ }
    }
  }, [])

  // login now takes email AND password, and decides the role
  const login = (email, password) => {
    const isAdmin = email.trim().toLowerCase() === 'admin@mekhil.com' && password === 'admin'

    const u = {
      name: isAdmin ? 'Admin' : email.split('@')[0],
      email,
      firstName: isAdmin ? 'Admin' : 'Keamlak',
      lastName: isAdmin ? 'User' : 'Girma',
      role: isAdmin ? 'admin' : 'student',   // 👈 the new field
      enrolled: isAdmin ? [] : ['finding-x-in-marketing'],
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u))
    setUser(u)
    return u
  }

  const signup = (payload) => {
    const u = { ...payload, role: 'student', enrolled: [] } // new signups are always students
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u))
    setUser(u)
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        logout,
        isAuthed: !!user,
        isAdmin: user?.role === 'admin',   // 👈 convenience flag
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)