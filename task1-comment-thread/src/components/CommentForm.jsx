import { useEffect, useId, useRef, useState } from 'react'

export const MAX_LENGTH = 500

/**
 * Reusable composer used for new comments, replies and edits.
 * Ctrl/⌘ + Enter submits, Escape cancels.
 */
export default function CommentForm({
  onSubmit,
  onCancel,
  initialValue = '',
  placeholder = 'Share your thoughts…',
  submitLabel = 'Post',
  autoFocus = false,
  compact = false,
}) {
  const [text, setText] = useState(initialValue)
  const ref = useRef(null)
  const id = useId()
  const trimmed = text.trim()
  const remaining = MAX_LENGTH - text.length
  const canSubmit = trimmed.length > 0 && remaining >= 0 && trimmed !== initialValue.trim()

  // Auto-grow the textarea with its content.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [text])

  useEffect(() => {
    if (!autoFocus || !ref.current) return
    const el = ref.current
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
  }, [autoFocus])

  const submit = (event) => {
    event?.preventDefault()
    if (!canSubmit) return
    onSubmit(trimmed)
    setText('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) submit(event)
    if (event.key === 'Escape' && onCancel) onCancel()
  }

  return (
    <form className={`composer${compact ? ' composer--compact' : ''}`} onSubmit={submit}>
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>
      <textarea
        id={id}
        ref={ref}
        rows={compact ? 2 : 3}
        value={text}
        maxLength={MAX_LENGTH + 50}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className="composer__footer">
        <span
          className={`composer__counter${remaining < 50 ? ' is-warning' : ''}${remaining < 0 ? ' is-error' : ''}`}
          aria-live="polite"
        >
          {remaining}
        </span>
        <span className="composer__hint">Ctrl + Enter to send</span>
        <div className="composer__actions">
          {onCancel && (
            <button type="button" className="btn btn--ghost" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn--primary" disabled={!canSubmit}>
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  )
}
