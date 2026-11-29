import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { copy } from '../copy'
import { clamp01, easeInOutSine, frameLoop, lerp } from '../lib/motion'

const ZOOM_MAX = 2.8
const ZOOM_DETAIL = 2.3
const PLATE_SIZE = {
  vault: [1080, 1620],
  pulse: [1080, 720],
  horizon: [1600, 1067],
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function axisLimit(frame, span) {
  if (span <= frame + 0.5) return [0.5, 0.5]
  const edge = frame / (2 * span)
  return [edge, 1 - edge]
}

export function AnatomyStage({ progress, live = true, onOpenCase }) {
  const items = copy.anatomy
  const frameRef = useRef(null)
  const imgRef = useRef(null)
  const ruleRef = useRef(null)
  const handleRef = useRef(null)
  const zoomRef = useRef(null)
  const wakeRef = useRef(() => {})
  const liveRef = useRef(live)
  const selectedRef = useRef(0)
  const [selected, setSelected] = useState(0)
  const [shown, setShown] = useState(0)
  const [locked, setLocked] = useState(false)
  const motion = useRef({
    u: 0.5,
    v: 0.42,
    z: 1,
    tu: 0.5,
    tv: 0.42,
    tz: 1,
    iw: PLATE_SIZE.vault[0],
    ih: PLATE_SIZE.vault[1],
    fw: 0,
    fh: 0,
    baseW: 0,
    baseH: 0,
    ruleW: 0,
    engaged: false,
    hover: -1,
    lock: -1,
    inside: false,
    dragging: false,
    ruling: false,
    reduced: false,
    tourT: 0,
    tourIndex: 0,
    moved: 0,
    blockClick: false,
    label: '',
  })

  const item = items[selected] ?? items[0]
  const point = shown >= 0 ? item.callouts[shown] : null
  const enter = clamp01(progress / 0.12)
  const leave = 1 - clamp01((progress - 0.9) / 0.1)
  const stageAlpha = Math.min(enter, leave)

  const fit = () => {
    const frame = frameRef.current
    const img = imgRef.current
    const rule = ruleRef.current
    const m = motion.current
    if (!frame || !img || !m.iw || !m.ih) return
    const fw = frame.clientWidth
    const fh = frame.clientHeight
    if (!fw || !fh) return
    const cover = Math.max(fw / m.iw, fh / m.ih)
    m.fw = fw
    m.fh = fh
    m.baseW = m.iw * cover
    m.baseH = m.ih * cover
    m.ruleW = rule?.clientWidth ?? 0
    img.style.width = `${m.baseW}px`
    img.style.height = `${m.baseH}px`
  }

  const wake = () => wakeRef.current()

  const focusPoint = (index, zoom = ZOOM_DETAIL) => {
    const plate = items[selectedRef.current]
    const next = plate?.callouts[index]
    if (!next) return
    const m = motion.current
    m.tu = next.u
    m.tv = next.v
    m.tz = zoom
    setShown(index)
    wake()
  }

  useEffect(() => {
    liveRef.current = live
    if (live) wake()
  }, [live])

  useEffect(() => {
    selectedRef.current = selected
    const plate = items[selected]
    const size = PLATE_SIZE[plate?.caseId]
    const m = motion.current
    if (size) {
      m.iw = size[0]
      m.ih = size[1]
    }
    m.engaged = false
    m.hover = -1
    m.lock = -1
    m.tourT = 0
    m.tourIndex = 0
    m.tu = 0.5
    m.tv = 0.42
    m.tz = 1
    setShown(0)
    setLocked(false)
    fit()
    wake()
  }, [selected, items])

  useLayoutEffect(() => {
    if (zoomRef.current) zoomRef.current.textContent = motion.current.label || '×1.00'
  })

  useLayoutEffect(() => {
    fit()
    const frame = frameRef.current
    if (!frame) return undefined
    const observer = new ResizeObserver(() => {
      fit()
      wake()
    })
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const m = motion.current
    m.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let last = performance.now()

    const loop = frameLoop(() => {
      const now = performance.now()
      const dt = Math.min(34, now - last)
      last = now
      const plate = items[selectedRef.current]
      const points = plate?.callouts ?? []
      const handsOff =
        !m.engaged && m.hover < 0 && !m.dragging && !m.ruling && !m.inside && !m.reduced

      if (liveRef.current && handsOff && points.length > 0) {
        m.tourT += dt
        const span = 5200
        const hold = 0.58
        const travel = 1 - hold
        const t = (m.tourT % (span * points.length)) / span
        const index = Math.floor(t) % points.length
        const f = t - Math.floor(t)
        const from = points[index]
        const to = points[(index + 1) % points.length]
        if (f < hold) {
          m.tu = from.u
          m.tv = from.v
          m.tz = ZOOM_DETAIL
        } else {
          const p = easeInOutSine((f - hold) / travel)
          m.tu = from.u + (to.u - from.u) * p
          m.tv = from.v + (to.v - from.v) * p
          m.tz = ZOOM_DETAIL + (1.25 - ZOOM_DETAIL) * Math.sin(p * Math.PI)
        }
        const lit = f < hold + travel * 0.45 ? index : (index + 1) % points.length
        if (lit !== m.tourIndex) {
          m.tourIndex = lit
          setShown(lit)
        }
      }

      const dw = m.baseW * Math.max(m.z, m.tz)
      const dh = m.baseH * Math.max(m.z, m.tz)
      if (m.baseW) {
        const [minU, maxU] = axisLimit(m.fw, dw)
        const [minV, maxV] = axisLimit(m.fh, dh)
        m.tu = clamp(m.tu, minU, maxU)
        m.tv = clamp(m.tv, minV, maxV)
      }

      const follow = m.reduced ? 1 : 1 - Math.exp(-dt / 140)
      m.u = m.dragging ? m.tu : lerp(m.u, m.tu, follow)
      m.v = m.dragging ? m.tv : lerp(m.v, m.tv, follow)
      m.z = m.ruling ? m.tz : lerp(m.z, m.tz, follow)

      if (m.baseW) {
        const [minU, maxU] = axisLimit(m.fw, m.baseW * m.z)
        const [minV, maxV] = axisLimit(m.fh, m.baseH * m.z)
        m.u = clamp(m.u, minU, maxU)
        m.v = clamp(m.v, minV, maxV)
      }

      const img = imgRef.current
      if (img && m.baseW) {
        const z = m.z
        const width = m.baseW * z
        const height = m.baseH * z
        const x = clamp(m.fw / 2 - m.u * width, Math.min(0, m.fw - width), 0)
        const y = clamp(m.fh / 2 - m.v * height, Math.min(0, m.fh - height), 0)
        img.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${z.toFixed(4)})`
      }

      const handle = handleRef.current
      if (handle && m.ruleW) {
        const travel = Math.max(0, m.ruleW - 1)
        const x = ((m.z - 1) / (ZOOM_MAX - 1)) * travel
        handle.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`
      }

      const label = `×${m.z.toFixed(2)}`
      if (label !== m.label) {
        m.label = label
        if (zoomRef.current) zoomRef.current.textContent = label
        ruleRef.current?.setAttribute('aria-valuenow', m.z.toFixed(2))
      }

      const moving =
        Math.abs(m.u - m.tu) > 0.0015 ||
        Math.abs(m.v - m.tv) > 0.0015 ||
        Math.abs(m.z - m.tz) > 0.004
      return moving || m.dragging || m.ruling || (liveRef.current && handsOff)
    })

    wakeRef.current = () => loop.wake()
    fit()
    loop.wake()
    return () => loop.stop()
  }, [items])

  const onFrameDown = (event) => {
    if (event.button !== 0) return
    const m = motion.current
    m.dragging = true
    m.originX = event.clientX
    m.originY = event.clientY
    m.originU = m.u
    m.originV = m.v
    m.moved = 0
    event.currentTarget.setPointerCapture?.(event.pointerId)
    wake()
  }

  const onFrameMove = (event) => {
    const m = motion.current
    if (!m.dragging || !m.baseW) return
    const dx = event.clientX - m.originX
    const dy = event.clientY - m.originY
    m.moved = Math.abs(dx) + Math.abs(dy)
    if (m.moved <= 8) return
    m.engaged = true
    if (m.lock >= 0) {
      m.lock = -1
      setLocked(false)
    }
    if (m.tz < 1.65) m.tz = 1.9
    event.currentTarget.classList.add('is-dragging')
    const width = m.baseW * Math.max(m.z, 1)
    const height = m.baseH * Math.max(m.z, 1)
    m.tu = m.originU - dx / width
    m.tv = m.originV - dy / height
    wake()
  }

  const onFrameUp = (event) => {
    const m = motion.current
    if (!m.dragging) return
    m.dragging = false
    if (m.moved > 8) m.blockClick = true
    event.currentTarget.classList.remove('is-dragging')
    wake()
  }

  const zoomFromPointer = (event) => {
    const rule = ruleRef.current
    const m = motion.current
    if (!rule) return
    const rect = rule.getBoundingClientRect()
    const t = clamp01((event.clientX - rect.left) / Math.max(1, rect.width))
    m.tz = 1 + t * (ZOOM_MAX - 1)
    m.ruling = true
    m.engaged = true
    if (m.lock >= 0) focusPoint(m.lock, m.tz)
    wake()
  }

  const releaseRule = () => {
    const m = motion.current
    if (!m.ruling) return
    m.ruling = false
    m.blockClick = true
    if (m.tz <= 1.05 && m.lock < 0) {
      m.engaged = false
      m.tu = 0.5
      m.tv = 0.42
      setShown(m.tourIndex)
      setLocked(false)
    }
    wake()
  }

  return (
    <div
      className="anatomy-stage"
      tabIndex={onOpenCase ? 0 : undefined}
      onMouseDown={(event) => {
        if (event.target.closest('button, .anatomy-rule')) return
        event.preventDefault()
      }}
      onClick={(event) => {
        const m = motion.current
        if (m.blockClick) {
          m.blockClick = false
          return
        }
        if (!onOpenCase) return
        if (event.target.closest('button, .anatomy-rule')) return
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
        <span className="anatomy-head__label">{copy.anatomyHeading}</span>
        <div className="anatomy-tabs" role="tablist" aria-label="Anatomy plates">
          {items.map((entry, index) => {
            const on = index === selected
            return (
              <button
                key={entry.name}
                type="button"
                role="tab"
                aria-selected={on}
                className={`anatomy-tab${on ? ' is-on' : ''}`}
                onClick={() => setSelected(index)}
              >
                <span>{entry.index}</span>
                <strong>{entry.name}</strong>
              </button>
            )
          })}
        </div>
      </header>

      <div className="anatomy-plate">
        <aside className="anatomy-plate__meta">
          <span className="anatomy-plate__index">{item.index}</span>
          <strong>{item.name}</strong>
          <span>
            {item.discipline} · {item.city}
          </span>
          <span>{item.scale}</span>
        </aside>

        <figure className="anatomy-plate__figure">
          <div
            className="anatomy-plate__frame"
            ref={frameRef}
            onPointerEnter={() => {
              motion.current.inside = true
            }}
            onPointerLeave={() => {
              motion.current.inside = false
              wake()
            }}
            onPointerDown={onFrameDown}
            onPointerMove={onFrameMove}
            onPointerUp={onFrameUp}
            onPointerCancel={onFrameUp}
          >
            <img
              ref={imgRef}
              src={item.image}
              alt={item.name}
              decoding="async"
              draggable="false"
              onLoad={(event) => {
                const m = motion.current
                m.iw = event.currentTarget.naturalWidth || m.iw
                m.ih = event.currentTarget.naturalHeight || m.ih
                fit()
                wake()
              }}
            />
            <div className="anatomy-finder" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>
          <div
            className="anatomy-rule"
            ref={ruleRef}
            role="slider"
            tabIndex={0}
            aria-label="Magnification"
            aria-valuemin={1}
            aria-valuemax={ZOOM_MAX}
            aria-valuenow={1}
            onPointerDown={(event) => {
              if (event.button !== 0) return
              event.preventDefault()
              event.currentTarget.setPointerCapture?.(event.pointerId)
              zoomFromPointer(event)
            }}
            onPointerMove={(event) => {
              if (!motion.current.ruling) return
              zoomFromPointer(event)
            }}
            onPointerUp={releaseRule}
            onPointerCancel={releaseRule}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
              event.preventDefault()
              event.stopPropagation()
              const m = motion.current
              const dir = event.key === 'ArrowRight' ? 1 : -1
              m.tz = clamp(m.z + dir * 0.18, 1, ZOOM_MAX)
              m.engaged = true
              if (m.lock >= 0) focusPoint(m.lock, m.tz)
              if (m.tz <= 1.05 && m.lock < 0) {
                m.engaged = false
                m.tu = 0.5
                m.tv = 0.42
                setShown(m.tourIndex)
              }
              wake()
            }}
          >
            <span className="anatomy-rule__ticks" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="anatomy-rule__handle" ref={handleRef} aria-hidden="true" />
          </div>
          <div className="anatomy-rule__meta">
            <span ref={zoomRef} />
            <span>{locked ? 'LOCKED' : 'DRAG TO LOOK'}</span>
          </div>
          <figcaption>
            <span>{point ? `${point.id} · ${point.label}` : item.datum}</span>
            <p>{item.caption}</p>
          </figcaption>
        </figure>

        <ol className="anatomy-plate__notes">
          {item.callouts.map((entry, index) => {
            const on = index === shown
            return (
              <li key={entry.id} className={on ? 'is-on' : undefined}>
                <button
                  type="button"
                  aria-pressed={locked && on}
                  onMouseEnter={() => {
                    const m = motion.current
                    m.hover = index
                    focusPoint(index)
                  }}
                  onMouseLeave={() => {
                    const m = motion.current
                    if (m.hover !== index) return
                    m.hover = -1
                    if (m.lock >= 0) focusPoint(m.lock)
                    else if (!m.engaged) setShown(m.tourIndex)
                    else setShown(-1)
                    wake()
                  }}
                  onFocus={() => {
                    motion.current.hover = index
                    focusPoint(index)
                  }}
                  onBlur={() => {
                    const m = motion.current
                    if (m.hover !== index) return
                    m.hover = -1
                    if (m.lock >= 0) focusPoint(m.lock)
                    else if (!m.engaged) setShown(m.tourIndex)
                    wake()
                  }}
                  onClick={() => {
                    const m = motion.current
                    if (m.lock === index) {
                      m.lock = -1
                      m.engaged = false
                      setLocked(false)
                      if (m.hover !== index) {
                        m.tu = 0.5
                        m.tv = 0.42
                        m.tz = 1
                        setShown(m.tourIndex)
                      }
                      wake()
                      return
                    }
                    m.lock = index
                    m.engaged = true
                    setLocked(true)
                    focusPoint(index)
                  }}
                >
                  <span>{entry.id}</span>
                  <p>{entry.label}</p>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
