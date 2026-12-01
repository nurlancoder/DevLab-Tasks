import { createContext, useContext } from 'react'

/** Shares thread actions with every nested <Comment> without prop drilling. */
export const ThreadContext = createContext(null)

export function useThread() {
  const ctx = useContext(ThreadContext)
  if (!ctx) throw new Error('useThread must be used inside <ThreadContext.Provider>')
  return ctx
}
