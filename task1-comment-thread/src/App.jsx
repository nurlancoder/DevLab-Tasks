import { useEffect, useMemo, useState } from 'react'
import Avatar from './components/Avatar'
import Comment from './components/Comment'
import CommentForm from './components/CommentForm'
import ConfirmDialog from './components/ConfirmDialog'
import { ThreadContext } from './components/ThreadContext'
import { Chat, Moon, Refresh, Sun } from './components/Icons'
import { useComments } from './hooks/useComments'
import { useTheme } from './hooks/useTheme'
import { countNodes, sortComments } from './utils/commentTree'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'top', label: 'Top' },
  { value: 'oldest', label: 'Oldest' },
]

/** Re-render periodically so relative timestamps ("2 minutes ago") stay fresh. */
function useNow(interval = 30_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(id)
  }, [interval])
  return now
}

export default function App() {
  const { comments, total, addComment, reply, edit, remove, vote, reset, currentUser } = useComments()
  const [theme, toggleTheme] = useTheme()
  const [sort, setSort] = useState('newest')
  const [pendingDelete, setPendingDelete] = useState(null)
  const now = useNow()

  const sorted = useMemo(() => sortComments(comments, sort), [comments, sort])

  const ctx = useMemo(
    () => ({ currentUser, now, reply, edit, vote, requestDelete: setPendingDelete }),
    [currentUser, now, reply, edit, vote],
  )

  const pendingReplies = pendingDelete ? countNodes(pendingDelete.replies) : 0

  return (
    <ThreadContext.Provider value={ctx}>
      <div className="page">
        <header className="topbar">
          <div className="brand">
            <span className="brand__logo">
              <Chat width={18} height={18} />
            </span>
            <div>
              <h1>Discussion</h1>
              <p>
                {total} {total === 1 ? 'comment' : 'comments'}
              </p>
            </div>
          </div>
          <div className="topbar__actions">
            <button type="button" className="icon-btn" onClick={reset} title="Reset demo data" aria-label="Reset demo data">
              <Refresh />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>

        <main className="card">
          <section className="new-comment" aria-label="Write a comment">
            <Avatar user={currentUser} size={40} />
            <CommentForm onSubmit={addComment} />
          </section>

          <div className="toolbar">
            <h2 className="toolbar__title">All comments</h2>
            <div className="segmented" role="radiogroup" aria-label="Sort comments">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={sort === opt.value}
                  className={sort === opt.value ? 'is-active' : ''}
                  onClick={() => setSort(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {sorted.length === 0 ? (
            <div className="empty">
              <Chat width={40} height={40} />
              <h3>No comments yet</h3>
              <p>Be the first to start the conversation.</p>
            </div>
          ) : (
            <div className="thread">
              {sorted.map((comment) => (
                <Comment key={comment.id} comment={comment} />
              ))}
            </div>
          )}
        </main>

        <footer className="footer">
          DevLab · Task 1 — Comment Thread · Data is stored locally in your browser
        </footer>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete comment?"
        description={
          pendingReplies > 0
            ? `This comment and its ${pendingReplies} ${pendingReplies === 1 ? 'reply' : 'replies'} will be permanently removed.`
            : 'This comment will be permanently removed.'
        }
        onConfirm={() => pendingDelete && remove(pendingDelete.id)}
        onClose={() => setPendingDelete(null)}
      />
    </ThreadContext.Provider>
  )
}
