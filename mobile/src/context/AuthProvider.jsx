// src/context/AuthProvider.jsx
import * as LocalAuthentication from 'expo-local-authentication'
import { useEffect, useState } from 'react'
import * as api from '../api.js'
import { clearTokens, loadTokens, saveTokens } from '../storage/tokens.js'
import { AuthContext } from './AuthContext.js'

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('checking')
  const [biometricLocked, setBiometricLocked] = useState(false)

  useEffect(() => {
    api.setUnauthorizedHandler(() => setUser(null))
  }, [])

  useEffect(() => {
    let ignore = false
    async function restoreSession() {
      try {
        if (await loadTokens()) {
          const hasHardware = await LocalAuthentication.hasHardwareAsync()
          const enrolled = await LocalAuthentication.isEnrolledAsync()
          if (hasHardware && enrolled) {
            if (!ignore) setBiometricLocked(true)
          } else {
            const me = await api.fetchMe()
            if (!ignore) setUser(me)
          }
        }
      } catch {
        await clearTokens()
      } finally {
        if (!ignore) setStatus('ready')
      }
    }
    restoreSession()
    return () => { ignore = true }
  }, [])

  async function unlockBiometric() {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Войдите в ТехноМаркет',
      cancelLabel: 'Отмена',
    })
    if (result.success) {
      setBiometricLocked(false)
      try {
        const me = await api.fetchMe()
        setUser(me)
      } catch {
        await clearTokens()
        setUser(null)
      }
    }
  }

  async function login(username, password) {
    const tokens = await api.login(username, password)
    await saveTokens(tokens)
    setUser(await api.fetchMe())
  }

  async function register(data) {
    await api.register(data)
    await login(data.username, data.password)
  }

  async function logout() {
    await clearTokens()
    setUser(null)
    setBiometricLocked(false)
  }

  const value = { user, status, biometricLocked, unlockBiometric, login, register, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider