import { ChevronLeft, ChevronRight } from './Icons'

/** Shared header + footer navigation for each wizard step. */
export default function StepLayout({ title, subtitle, children, onBack, onNext, nextLabel = 'Continue', nextDisabled }) {
  return (
    <section className="step" aria-labelledby="step-title">
      <header className="step__header">
        <h2 id="step-title">{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </header>

      <div className="step__body">{children}</div>

      <footer className="step__footer">
        {onBack ? (
          <button type="button" className="btn btn--ghost" onClick={onBack}>
            <ChevronLeft width={18} height={18} /> Back
          </button>
        ) : (
          <span />
        )}
        {/* onNext === 'form' submits the details form; otherwise it is a click handler. */}
        <button
          type={onNext === 'form' ? 'submit' : 'button'}
          form={onNext === 'form' ? 'details-form' : undefined}
          className="btn btn--primary"
          disabled={nextDisabled}
          onClick={typeof onNext === 'function' ? onNext : undefined}
        >
          {nextLabel} <ChevronRight width={18} height={18} />
        </button>
      </footer>
    </section>
  )
}
