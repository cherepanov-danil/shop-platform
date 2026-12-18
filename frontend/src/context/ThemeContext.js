import { createContext, useContext } from 'react'

export const ThemeContext = createContext(null)

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === null) {
    throw new Error('useTheme можно вызывать только внутри ThemeProvider')
  }
  return context
}