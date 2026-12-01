import { useCallback, useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import {
  addReply,
  applyVote,
  countNodes,
  createComment,
  removeNode,
  updateNode,
} from '../utils/commentTree'
import { CURRENT_USER, createSeedComments } from '../utils/seed'

const STORAGE_KEY = 'devlab:comment-thread:v2'

/** All comment-thread state and actions in one place. */
export function useComments() {
  const [comments, setComments] = useLocalStorage(STORAGE_KEY, createSeedComments)

  const addComment = useCallback(
    (text) => setComments((prev) => [createComment(text, CURRENT_USER), ...prev]),
    [setComments],
  )

  const reply = useCallback(
    (parentId, text) =>
      setComments((prev) => addReply(prev, parentId, createComment(text, CURRENT_USER))),
    [setComments],
  )

  const edit = useCallback(
    (id, text) =>
      setComments((prev) =>
        updateNode(prev, id, (node) => ({ ...node, text: text.trim(), editedAt: Date.now() })),
      ),
    [setComments],
  )

  const remove = useCallback(
    (id) => setComments((prev) => removeNode(prev, id)),
    [setComments],
  )

  const vote = useCallback(
    (id, type) =>
      setComments((prev) => updateNode(prev, id, (node) => applyVote(node, CURRENT_USER.id, type))),
    [setComments],
  )

  const reset = useCallback(() => setComments(createSeedComments()), [setComments])

  const total = useMemo(() => countNodes(comments), [comments])

  return { comments, total, addComment, reply, edit, remove, vote, reset, currentUser: CURRENT_USER }
}
