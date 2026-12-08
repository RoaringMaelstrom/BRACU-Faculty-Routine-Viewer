import { createContext, useContext } from 'react'
import type { ResolvedTheme, Theme } from '@/lib/theme'

export interface ThemeContextValue {
  /** The user's choice: system, light or dark. */
  theme: Theme
  /** What is actually applied right now. */
  resolvedTheme: ResolvedTheme
  setTheme: (theme: Theme) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}
