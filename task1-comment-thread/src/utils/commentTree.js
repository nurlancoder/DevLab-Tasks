/**
 * Pure, immutable helpers for working with a recursive comment tree.
 * Every function returns a new tree and never mutates its input.
 */

/** Apply `updater` to the comment with `id`, wherever it lives in the tree. */
export function updateNode(nodes, id, updater) {
  return nodes.map((node) => {
    if (node.id === id) return updater(node)
    if (node.replies.length === 0) return node
    const replies = updateNode(node.replies, id, updater)
    return replies === node.replies ? node : { ...node, replies }
  })
}

/** Remove the comment with `id` (and its whole sub-thread). */
export function removeNode(nodes, id) {
  return nodes
    .filter((node) => node.id !== id)
    .map((node) =>
      node.replies.length ? { ...node, replies: removeNode(node.replies, id) } : node,
    )
}

/** Append `reply` to the replies of the comment with `parentId`. */
export function addReply(nodes, parentId, reply) {
  return updateNode(nodes, parentId, (node) => ({
    ...node,
    replies: [...node.replies, reply],
  }))
}

/** Total number of comments in the tree, including nested replies. */
export function countNodes(nodes) {
  return nodes.reduce((total, node) => total + 1 + countNodes(node.replies), 0)
}

/**
 * Toggle a user's vote. Clicking the same vote again removes it,
 * clicking the opposite vote switches it.
 */
export function applyVote(node, userId, type) {
  const current = node.votes[userId]
  const votes = { ...node.votes }
  if (current === type) delete votes[userId]
  else votes[userId] = type
  return { ...node, votes }
}

export function getScore(node) {
  const values = Object.values(node.votes)
  const likes = values.filter((v) => v === 'like').length
  return { likes, dislikes: values.length - likes }
}

/** Sort top-level comments. Replies always stay in chronological order. */
export function sortComments(nodes, mode) {
  const copy = [...nodes]
  if (mode === 'top') {
    return copy.sort((a, b) => {
      const sa = getScore(a)
      const sb = getScore(b)
      return sb.likes - sb.dislikes - (sa.likes - sa.dislikes) || b.createdAt - a.createdAt
    })
  }
  if (mode === 'oldest') return copy.sort((a, b) => a.createdAt - b.createdAt)
  return copy.sort((a, b) => b.createdAt - a.createdAt)
}

export function createComment(text, author) {
  return {
    id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    text: text.trim(),
    author,
    createdAt: Date.now(),
    editedAt: null,
    votes: {},
    replies: [],
  }
}
