import { useEffect, useState } from 'react'

/**
 * useState that is persisted to localStorage.
 * Falls back gracefully when storage is unavailable (private mode, quota, SSR).
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw !== null) return JSON.parse(raw)
    } catch {
      /* ignore corrupted or inaccessible storage */
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage full or blocked — keep working in memory */
    }
  }, [key, value])

  return [value, setValue]
}
