import { useEffect } from 'react'
import { useCopy } from '../locale'
import { SlotButton } from './slot-button'

export function ProjectDialog({ caseId, onClose, onSelectCase, onLocateGlobe }) {
  const copy = useCopy()
  const index = copy.cases.findIndex((item) => item.id === caseId)
  const item = index >= 0 ? copy.cases[index] : null

  useEffect(() => {
    if (!item) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        const next = copy.cases[(index + 1) % copy.cases.length]
        if (next) onSelectCase(next.id)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        const prev = copy.cases[(index - 1 + copy.cases.length) % copy.cases.length]
        if (prev) onSelectCase(prev.id)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [item, index, onClose, onSelectCase, copy])

  if (!item) return null

  const prevCase = copy.cases[(index - 1 + copy.cases.length) % copy.cases.length]
  const nextCase = copy.cases[(index + 1) % copy.cases.length]
  const serial = String(index + 1).padStart(2, '0')
  const total = String(copy.cases.length).padStart(2, '0')

  return (
    <div
      className="case-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-dialog-title"
      data-lenis-prevent=""
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <article className="case-dialog" data-lenis-prevent="">
        <header className="case-dialog__top">
          <div className="case-dialog__crumb">
            <span>
              {serial} / {total}
            </span>
            <i>{item.category}</i>
            <span>
              {item.city} · {item.coords}
            </span>
          </div>
          <SlotButton
            className="case-dialog__close"
            labelA={copy.closeA}
            labelB={copy.closeB}
            onClick={onClose}
          />
        </header>

        <div className="case-dialog__body">
          <div className="case-dialog__hero">
            <img src={item.image} alt={item.name} decoding="async" draggable="false" />
          </div>

          <div className="case-dialog__content">
            <div className="case-dialog__main">
              <div className="case-dialog__titleblock">
                <p className="case-dialog__meta">{item.year}</p>
                <h2 id="case-dialog-title">{item.name}</h2>
                <p className="case-dialog__scope">{item.scope}</p>
              </div>
              <div className="case-dialog__copy">
                <p className="case-dialog__lead">{item.summary}</p>
                <p className="case-dialog__outcome">{item.outcome}</p>
              </div>
            </div>

            <dl className="case-dialog__metrics">
              {item.metrics.map((metric) => (
                <div key={metric.label} className="case-dialog__metric">
                  <dt>{metric.label}</dt>
                  <dd>{metric.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <footer className="case-dialog__foot">
          <div className="case-dialog__step">
            <button
              type="button"
              className="case-dialog__nav"
              onClick={() => prevCase && onSelectCase(prevCase.id)}
            >
              ← {prevCase.name}
            </button>
            <button
              type="button"
              className="case-dialog__nav"
              onClick={() => nextCase && onSelectCase(nextCase.id)}
            >
              {nextCase.name} →
            </button>
          </div>

          <button
            type="button"
            className="case-dialog__locate"
            onClick={() => onLocateGlobe(item)}
          >
            <span>{copy.locate}</span>
            <i aria-hidden="true">↗</i>
          </button>
        </footer>
      </article>
    </div>
  )
}
