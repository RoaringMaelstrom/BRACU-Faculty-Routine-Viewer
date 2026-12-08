export type Theme = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

/** localStorage key. The inline script in index.html reads the same key. */
export const THEME_STORAGE_KEY = 'theme'

export const THEME_ORDER: readonly Theme[] = ['system', 'light', 'dark']

export function isTheme(value: unknown): value is Theme {
  return value === 'system' || value === 'light' || value === 'dark'
}

/** Anything unreadable or invalid falls back to following the system. */
export function parseStoredTheme(value: string | null | undefined): Theme {
  return isTheme(value) ? value : 'system'
}

export function resolveTheme(theme: Theme, systemPrefersDark: boolean): ResolvedTheme {
  if (theme === 'system') return systemPrefersDark ? 'dark' : 'light'
  return theme
}

/** system -> light -> dark -> system */
export function nextTheme(theme: Theme): Theme {
  return THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length]
}
