import { useEffect, useRef, useState } from 'react'
import { copy } from '../copy'
import { clamp01, frameLoop } from '../lib/motion'

const COLS = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100]
const ROWS = [113, 226, 340, 453, 566]

function BlueprintSchematic({ item, showGrid, showMetrics }) {
  return (
    <svg
      className="anatomy-svg"
      viewBox="0 0 1200 680"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {showGrid && (
        <g className="anatomy-svg__grid">
          {COLS.map((x) => (
            <line
              key={`c-${x}`}
              x1={x}
              y1="28"
              x2={x}
              y2="652"
              className={x === 600 ? 'is-axis' : undefined}
            />
          ))}
          {ROWS.map((y) => (
            <line
              key={`r-${y}`}
              x1="28"
              y1={y}
              x2="1172"
              y2={y}
              className={y === 340 ? 'is-axis' : undefined}
            />
          ))}
          <rect x="28" y="28" width="1144" height="624" className="anatomy-svg__frame" />
          <line x1="28" y1="28" x2="1172" y2="652" className="anatomy-svg__diag" />
          <line x1="1172" y1="28" x2="28" y2="652" className="anatomy-svg__diag" />
          <circle cx="600" cy="340" r="196" className="anatomy-svg__circle" />
          <circle cx="600" cy="340" r="88" className="anatomy-svg__circle is-dashed" />
        </g>
      )}

      <g className="anatomy-svg__geometry">
        {item.mode === 'section' && (
          <>
            <polygon points="180,96 600,318 600,612 180,612" className="anatomy-svg__wire" />
            <polygon points="1020,96 600,318 600,612 1020,612" className="anatomy-svg__wire" />
            <line x1="180" y1="96" x2="1020" y2="96" className="anatomy-svg__dim" />
            <circle cx="600" cy="318" r="38" className="anatomy-svg__wire" />
          </>
        )}

        {item.mode === 'panel' && (
          <>
            <rect x="160" y="120" width="880" height="440" rx="6" className="anatomy-svg__wire" />
            <rect x="205" y="160" width="250" height="120" className="anatomy-svg__wire" />
            {[540, 660, 780, 900].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="220" r="34" className="anatomy-svg__wire" />
                <circle cx={cx} cy="220" r="10" className="anatomy-svg__wire" />
                <circle cx={cx} cy="360" r="28" className="anatomy-svg__wire" />
                <rect x={cx - 18} y="458" width="36" height="36" rx="18" className="anatomy-svg__wire" />
              </g>
            ))}
          </>
        )}

        {item.mode === 'facade' && (
          <>
            <polygon points="310,88 850,122 930,612 250,612" className="anatomy-svg__wire" />
            {[370, 460, 550, 640, 730, 820].map((x, idx) => (
              <line
                key={x}
                x1={x}
                y1={92 + idx * 5}
                x2={x - 36 + idx * 14}
                y2="612"
                className="anatomy-svg__wire"
              />
            ))}
            {[190, 290, 390, 490].map((y) => (
              <line key={y} x1="270" y1={y} x2="905" y2={y + 14} className="anatomy-svg__dim" />
            ))}
          </>
        )}
      </g>

      {showMetrics && (
        <g className="anatomy-svg__metrics">
          <line x1="180" y1="64" x2="1020" y2="64" className="anatomy-svg__measure" />
          <line x1="180" y1="54" x2="180" y2="74" className="anatomy-svg__measure" />
          <line x1="1020" y1="54" x2="1020" y2="74" className="anatomy-svg__measure" />
          <text x="600" y="54" textAnchor="middle" className="anatomy-svg__text">
            {item.datum}
          </text>

          <text x="48" y="56" className="anatomy-svg__text">
            {item.scale}
          </text>
          <text x="1152" y="56" textAnchor="end" className="anatomy-svg__text">
            DATUM 0.00 · {item.city}
          </text>

          {item.callouts.map((point) => (
            <g key={point.id} transform={`translate(${point.x}, ${point.y})`}>
              <circle cx="0" cy="0" r="14" className="anatomy-svg__target" />
              <circle cx="0" cy="0" r="3" className="anatomy-svg__dot" />
              <line x1="14" y1="-14" x2="42" y2="-36" className="anatomy-svg__leader" />
              <line x1="42" y1="-36" x2="218" y2="-36" className="anatomy-svg__leader" />
              <text x="46" y="-44" className="anatomy-svg__text">
                [{point.id}] {point.label}
              </text>
            </g>
          ))}

          <g transform="translate(48, 628)">
            <line x1="0" y1="0" x2="160" y2="0" className="anatomy-svg__measure" />
            <line x1="0" y1="-6" x2="0" y2="6" className="anatomy-svg__measure" />
            <line x1="80" y1="-4" x2="80" y2="4" className="anatomy-svg__measure" />
            <line x1="160" y1="-6" x2="160" y2="6" className="anatomy-svg__measure" />
            <text x="0" y="-10" className="anatomy-svg__text">
              0
            </text>
            <text x="80" y="-10" textAnchor="middle" className="anatomy-svg__text">
              500
            </text>
            <text x="160" y="-10" textAnchor="end" className="anatomy-svg__text">
              1000 MM
            </text>
          </g>
        </g>
      )}
    </svg>
  )
}

export function AnatomyStage({ progress, live = true, onOpenCase }) {
  const items = copy.anatomy
  const [selected, setSelected] = useState(0)
  const [showGrid, setShowGrid] = useState(true)
  const [showMetrics, setShowMetrics] = useState(true)
  const [autoScan, setAutoScan] = useState(false)

  const viewportRef = useRef(null)
  const xrayRef = useRef(null)
  const beamRef = useRef(null)
  const readoutRef = useRef(null)
  const boundsRef = useRef({ left: 0, width: 1 })
  const wakeRef = useRef(() => {})
  const pressRef = useRef({ x: 0, y: 0, moved: false })

  const stateRef = useRef({
    current: 0.5,
    target: 0.5,
    pointerControl: false,
    dragging: false,
    auto: false,
    progress: 0,
  })

  stateRef.current.auto = autoScan
  stateRef.current.progress = progress

  useEffect(() => {
    if (!stateRef.current.pointerControl && !stateRef.current.dragging) {
      stateRef.current.target = 0.18 + clamp01(progress) * 0.64
      wakeRef.current()
    }
  }, [progress])

  useEffect(() => {
    if (autoScan) wakeRef.current()
  }, [autoScan])

  useEffect(() => {
    const node = viewportRef.current
    if (!node) return undefined

    const updateBounds = () => {
      const rect = node.getBoundingClientRect()
      boundsRef.current.left = rect.left
      boundsRef.current.width = Math.max(1, rect.width)
      const split = Math.min(0.96, Math.max(0.04, stateRef.current.current))
      if (beamRef.current) {
        beamRef.current.style.transform = `translate3d(${(split * boundsRef.current.width).toFixed(1)}px, 0, 0)`
      }
      if (xrayRef.current) {
        xrayRef.current.style.clipPath = `inset(0 ${(100 - split * 100).toFixed(2)}% 0 0)`
      }
    }

    updateBounds()
    const ro = new ResizeObserver(updateBounds)
    ro.observe(node)
    window.addEventListener('scroll', updateBounds, { passive: true })

    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', updateBounds)
    }
  }, [])

  useEffect(() => {
    if (!live) return undefined

    const onUp = () => {
      stateRef.current.dragging = false
    }
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)

    const loop = frameLoop(() => {
      const s = stateRef.current
      if (s.auto && !s.dragging && !s.pointerControl) {
        s.target = 0.5 + Math.sin(performance.now() * 0.0014) * 0.36
      }

      s.current += (s.target - s.current) * 0.16
      const split = Math.min(0.96, Math.max(0.04, s.current))
      const pct = split * 100
      const px = split * boundsRef.current.width

      if (xrayRef.current) {
        xrayRef.current.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`
      }
      if (beamRef.current) {
        beamRef.current.style.transform = `translate3d(${px.toFixed(1)}px, 0, 0)`
      }
      if (readoutRef.current) {
        readoutRef.current.textContent = `${pct.toFixed(1)}%`
      }

      if (s.auto) return true
      return Math.abs(s.target - s.current) > 0.0006
    })

    wakeRef.current = loop.wake
    loop.wake()

    return () => {
      wakeRef.current = () => {}
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      loop.stop()
    }
  }, [live])

  const setFromClientX = (clientX) => {
    const { left, width } = boundsRef.current
    stateRef.current.target = Math.min(0.96, Math.max(0.04, (clientX - left) / width))
    wakeRef.current()
  }

  const item = items[selected] ?? items[0]
  const enter = clamp01(progress / 0.12)
  const leave = 1 - clamp01((progress - 0.9) / 0.1)
  const stageAlpha = Math.min(enter, leave)

  return (
    <div
      className="anatomy-stage"
      tabIndex={onOpenCase ? 0 : undefined}
      onMouseDown={(event) => {
        if (event.target.closest('button')) return
        event.preventDefault()
      }}
      onPointerDown={(event) => {
        pressRef.current = { x: event.clientX, y: event.clientY, moved: false }
      }}
      onPointerMove={(event) => {
        const dx = event.clientX - pressRef.current.x
        const dy = event.clientY - pressRef.current.y
        if (dx * dx + dy * dy > 64) pressRef.current.moved = true
      }}
      onClick={(event) => {
        if (!onOpenCase || pressRef.current.moved) return
        if (event.target.closest('button')) return
        onOpenCase(item.caseId)
      }}
      onKeyDown={(event) => {
        if (!onOpenCase || event.target !== event.currentTarget) return
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        onOpenCase(item.caseId)
      }}
      style={{
        opacity: 0.25 + stageAlpha * 0.75,
        transform: `translate3d(0, ${(1 - enter) * 20}px, 0)`,
      }}
    >
      <header className="anatomy-head">
        <div className="anatomy-head__left">
          <span className="anatomy-head__label">{copy.anatomyHeading}</span>
          <div className="anatomy-tabs" role="tablist" aria-label="Anatomy subjects">
            {items.map((entry, idx) => {
              const on = idx === selected
              return (
                <button
                  key={entry.name}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className={`anatomy-tab${on ? ' is-on' : ''}`}
                  onClick={() => setSelected(idx)}
                >
                  <span>{entry.index}</span>
                  <strong>{entry.name}</strong>
                </button>
              )
            })}
          </div>
        </div>

        <div className="anatomy-controls" role="group" aria-label="Blueprint layer controls">
          <button
            type="button"
            className={`anatomy-toggle${showGrid ? ' is-on' : ''}`}
            aria-pressed={showGrid}
            onClick={() => setShowGrid((v) => !v)}
          >
            GRID
          </button>
          <button
            type="button"
            className={`anatomy-toggle${showMetrics ? ' is-on' : ''}`}
            aria-pressed={showMetrics}
            onClick={() => setShowMetrics((v) => !v)}
          >
            METRICS
          </button>
          <button
            type="button"
            className={`anatomy-toggle${autoScan ? ' is-on' : ''}`}
            aria-pressed={autoScan}
            onClick={() => setAutoScan((v) => !v)}
          >
            AUTO SCAN
          </button>
        </div>
      </header>

      <div
        ref={viewportRef}
        className="anatomy-viewport"
        onPointerEnter={(event) => {
          if (window.matchMedia('(hover: none)').matches) return
          const rect = event.currentTarget.getBoundingClientRect()
          boundsRef.current.left = rect.left
          boundsRef.current.width = Math.max(1, rect.width)
          stateRef.current.pointerControl = true
          setFromClientX(event.clientX)
        }}
        onPointerMove={(event) => {
          if (window.matchMedia('(hover: none)').matches && !stateRef.current.dragging) return
          stateRef.current.pointerControl = true
          setFromClientX(event.clientX)
        }}
        onPointerLeave={() => {
          stateRef.current.pointerControl = false
          if (!stateRef.current.dragging && !stateRef.current.auto) {
            stateRef.current.target = 0.18 + clamp01(stateRef.current.progress) * 0.64
            wakeRef.current()
          }
        }}
        onPointerDown={(event) => {
          if (event.target.closest('button')) return
          const rect = event.currentTarget.getBoundingClientRect()
          boundsRef.current.left = rect.left
          boundsRef.current.width = Math.max(1, rect.width)
          stateRef.current.dragging = true
          stateRef.current.pointerControl = true
          setFromClientX(event.clientX)
        }}
      >
        <div className="anatomy-layer anatomy-layer--real">
          <img
            src={item.image}
            alt={item.name}
            decoding="async"
            draggable="false"
            className="anatomy-img anatomy-img--real"
          />
          <span className="anatomy-badge anatomy-badge--right">BUILT REALITY · {item.city}</span>
        </div>

        <div ref={xrayRef} className="anatomy-layer anatomy-layer--xray" aria-hidden="true">
          <img
            src={item.image}
            alt=""
            decoding="async"
            draggable="false"
            className="anatomy-img anatomy-img--xray"
          />
          <div className="anatomy-blueprint-tint" />
          <BlueprintSchematic item={item} showGrid={showGrid} showMetrics={showMetrics} />
          <span className="anatomy-badge anatomy-badge--left">WIREFRAME SPEC · {item.scale}</span>
        </div>

        <div ref={beamRef} className="anatomy-beam" aria-hidden="true">
          <div className="anatomy-beam__glow" />
          <div className="anatomy-beam__line" />
          <div className="anatomy-beam__knob">
            <span>◄</span>
            <i />
            <span>►</span>
          </div>
          <span ref={readoutRef} className="anatomy-beam__readout">
            50.0%
          </span>
        </div>
      </div>

      <footer className="anatomy-foot">
        <div className="anatomy-foot__copy">
          <span className="anatomy-foot__tag">
            {item.index} · {item.discipline} · {item.datum}
          </span>
          <p>{item.caption}</p>
        </div>

        <div className="anatomy-foot__actions">
          <span className="anatomy-foot__hint">{copy.anatomyHint}</span>
        </div>
      </footer>
    </div>
  )
}
