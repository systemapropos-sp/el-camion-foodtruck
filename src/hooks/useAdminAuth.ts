import { useState, useCallback } from 'react'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'camion2024'

export function useAdminAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('camion_admin') === 'true'
  })
  const [error, setError] = useState<string | null>(null)

  const login = useCallback((password: string) => {
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem('camion_admin', 'true')
      setIsAuthenticated(true)
      setError(null)
      return true
    }
    setError('Contraseña incorrecta')
    return false
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem('camion_admin')
    setIsAuthenticated(false)
    setError(null)
  }, [])

  return { isAuthenticated, error, login, logout }
}
