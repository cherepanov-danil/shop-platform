import { useEffect, useState } from 'react'
import { ThemeContext } from './ThemeContext.js'

const STORAGE_KEY = 'technomarket-theme'

function getSystemTheme() {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function resolve(theme) {
  return theme === 'system' ? getSystemTheme() : theme
}

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'system'
    } catch {
      return 'system'
    }
  })

  useEffect(() => {
    const apply = () => {
      document.documentElement.dataset.theme = resolve(theme)
    }
    apply()

    if (theme !== 'system') return undefined

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handle = () => apply()
    if (mq.addEventListener) mq.addEventListener('change', handle)
    else mq.addListener(handle)

    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', handle)
      else mq.removeListener(handle)
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // localStorage недоступен — молча игнорируем
    }
  }, [theme])

  const value = { theme, setTheme }
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export default ThemeProvider