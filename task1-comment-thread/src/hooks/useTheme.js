import { useEffect } from 'react'
import { useLocalStorage } from './useLocalStorage'

const prefersDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true

export function useTheme() {
  const [theme, setTheme] = useLocalStorage('devlab:theme', () => (prefersDark() ? 'dark' : 'light'))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  return [theme, toggle]
}
