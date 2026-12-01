import { memo, useState } from 'react'
import Avatar from './Avatar'
import CommentForm from './CommentForm'
import { useThread } from './ThreadContext'
import { getScore } from '../utils/commentTree'
import { formatFullDate, formatRelativeTime } from '../utils/format'
import { Pencil, Reply, ThumbDown, ThumbUp, Trash } from './Icons'

/** Replies deeper than this are no longer indented further, keeping mobile layouts readable. */
const MAX_VISUAL_DEPTH = 4

function Comment({ comment, depth = 0 }) {
  const { currentUser, now, reply, edit, vote, requestDelete } = useThread()
  const [mode, setMode] = useState(null) // null | 'reply' | 'edit'
  const [collapsed, setCollapsed] = useState(false)

  const isOwner = comment.author.id === currentUser.id
  const myVote = comment.votes[currentUser.id]
  const { likes, dislikes } = getScore(comment)
  const replyCount = comment.replies.length

  return (
    <article className="comment">
      <Avatar user={comment.author} size={depth === 0 ? 40 : 32} />

      <div className="comment__main">
        <header className="comment__header">
          <span className="comment__author">{comment.author.name}</span>
          {isOwner && <span className="badge">You</span>}
          <span className="comment__handle">{comment.author.handle}</span>
          <span className="dot" aria-hidden="true">·</span>
          <time dateTime={new Date(comment.createdAt).toISOString()} title={formatFullDate(comment.createdAt)}>
            {formatRelativeTime(comment.createdAt, now)}
          </time>
          {comment.editedAt && (
            <span className="comment__edited" title={`Edited ${formatFullDate(comment.editedAt)}`}>
              (edited)
            </span>
          )}
        </header>

        {mode === 'edit' ? (
          <CommentForm
            compact
            autoFocus
            initialValue={comment.text}
            submitLabel="Save"
            onSubmit={(text) => {
              edit(comment.id, text)
              setMode(null)
            }}
            onCancel={() => setMode(null)}
          />
        ) : (
          <p className="comment__text">{comment.text}</p>
        )}

        <div className="comment__actions">
          <button
            type="button"
            className={`chip${myVote === 'like' ? ' is-like' : ''}`}
            aria-pressed={myVote === 'like'}
            aria-label={`Like (${likes})`}
            onClick={() => vote(comment.id, 'like')}
          >
            <ThumbUp /> {likes}
          </button>
          <button
            type="button"
            className={`chip${myVote === 'dislike' ? ' is-dislike' : ''}`}
            aria-pressed={myVote === 'dislike'}
            aria-label={`Dislike (${dislikes})`}
            onClick={() => vote(comment.id, 'dislike')}
          >
            <ThumbDown /> {dislikes}
          </button>
          <button
            type="button"
            className={`chip chip--text${mode === 'reply' ? ' is-active' : ''}`}
            onClick={() => setMode(mode === 'reply' ? null : 'reply')}
          >
            <Reply /> Reply
          </button>
          {isOwner && (
            <>
              <button
                type="button"
                className={`chip chip--text${mode === 'edit' ? ' is-active' : ''}`}
                onClick={() => setMode(mode === 'edit' ? null : 'edit')}
              >
                <Pencil /> Edit
              </button>
              <button type="button" className="chip chip--text chip--danger" onClick={() => requestDelete(comment)}>
                <Trash /> Delete
              </button>
            </>
          )}
        </div>

        {mode === 'reply' && (
          <div className="comment__reply-form">
            <CommentForm
              compact
              autoFocus
              placeholder={`Reply to ${comment.author.name}…`}
              submitLabel="Reply"
              onSubmit={(text) => {
                reply(comment.id, text)
                setMode(null)
                setCollapsed(false)
              }}
              onCancel={() => setMode(null)}
            />
          </div>
        )}

        {replyCount > 0 && (
          <div className={`comment__replies${depth >= MAX_VISUAL_DEPTH ? ' is-flat' : ''}`}>
            <button
              type="button"
              className="thread-toggle"
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((c) => !c)}
            >
              {collapsed ? `Show ${replyCount} ${replyCount === 1 ? 'reply' : 'replies'}` : 'Hide replies'}
            </button>
            {!collapsed &&
              comment.replies.map((child) => <MemoComment key={child.id} comment={child} depth={depth + 1} />)}
          </div>
        )}
      </div>
    </article>
  )
}

const MemoComment = memo(Comment)
export default MemoComment
