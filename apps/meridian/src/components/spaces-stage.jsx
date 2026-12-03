import { useEffect, useRef, useState } from 'react'
import { useCopy } from '../locale'
import { clamp01, frameLoop, lerp } from '../lib/motion'

const BASE_ZOOM = 1.48
const HOLD_ZOOM = 2.15
const BASE_RADIUS = 92
const HOLD_RADIUS = 122

export function SpacesStage({ progress, live = true, onOpenCase }) {
  const copy = useCopy()
  const total = copy.spaces.length
  const scrollSlot = Math.min(total - 1, Math.max(0, Math.floor(progress * total * 0.999)))
  const [override, setOverride] = useState(null)
  const lastScrollProgress = useRef(progress)

  const bladeRefs = useRef([])
  const clipRefs = useRef([])
  const zoomImgRefs = useRef([])
  const ringRefs = useRef([])
  const badgeRefs = useRef([])

  const pressRef = useRef({ x: 0, y: 0, moved: false })
  const pointer = useRef({
    clientX: 0,
    clientY: 0,
    inside: false,
    holding: false,
    x: 0,
    y: 0,
    alpha: 0,
    zoom: BASE_ZOOM,
    radius: BASE_RADIUS,
    seeded: false,
  })

  useEffect(() => {
    if (override == null) {
      lastScrollProgress.current = progress
      return
    }
    if (Math.abs(progress - lastScrollProgress.current) > 0.07) {
      setOverride(null)
      lastScrollProgress.current = progress
    }
  }, [progress, override])

  const activeIndex = override ?? scrollSlot
  const activeRef = useRef(activeIndex)
  const wakeRef = useRef(() => {})
  activeRef.current = activeIndex

  useEffect(() => {
    pointer.current.seeded = false
    wakeRef.current()
  }, [activeIndex])

  useEffect(() => {
    if (!live) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(hover: none)').matches
    if (reduced || coarse) return undefined

    const onUp = () => {
      pointer.current.holding = false
      loop.wake()
    }

    const box = { left: 0, top: 0, width: 0, height: 0, idx: -1, valid: false }
    const measure = () => {
      const host = bladeRefs.current[activeRef.current]
      if (!host) {
        box.valid = false
        return
      }
      const rect = host.getBoundingClientRect()
      box.left = rect.left
      box.top = rect.top
      box.width = rect.width
      box.height = rect.height
      box.idx = activeRef.current
      box.valid = true
    }

    const loop = frameLoop(() => {
      const idx = activeRef.current
      const st = pointer.current
      let tx = st.x
      let ty = st.y

      if (st.inside && (!box.valid || box.idx !== idx)) measure()

      if (box.valid && st.inside) {
        tx = Math.min(box.width, Math.max(0, st.clientX - box.left))
        ty = Math.min(box.height, Math.max(0, st.clientY - box.top))
        if (!st.seeded) {
          st.x = tx
          st.y = ty
          st.seeded = true
        } else {
          st.x = lerp(st.x, tx, 0.24)
          st.y = lerp(st.y, ty, 0.24)
        }
      }

      const targetAlpha = st.inside ? 1 : 0
      const targetZoom = st.holding ? HOLD_ZOOM : BASE_ZOOM
      const targetRadius = st.holding ? HOLD_RADIUS : BASE_RADIUS

      st.alpha = lerp(st.alpha, targetAlpha, 0.18)
      st.zoom = lerp(st.zoom, targetZoom, 0.16)
      st.radius = lerp(st.radius, targetRadius, 0.16)

      copy.spaces.forEach((_, i) => {
        const clip = clipRefs.current[i]
        const zImg = zoomImgRefs.current[i]
        const ring = ringRefs.current[i]
        const badge = badgeRefs.current[i]

        if (i !== idx || st.alpha < 0.015) {
          if (clip) clip.style.clipPath = 'circle(0px at 50% 50%)'
          if (ring) ring.style.opacity = '0'
          return
        }

        const r = st.radius * st.alpha
        if (clip) {
          clip.style.clipPath = `circle(${r.toFixed(1)}px at ${st.x.toFixed(1)}px ${st.y.toFixed(1)}px)`
        }
        if (zImg) {
          const imgX = st.x * (1 - st.zoom)
          const imgY = st.y * (1 - st.zoom)
          zImg.style.transform = `translate3d(${imgX.toFixed(1)}px, ${imgY.toFixed(1)}px, 0) scale(${st.zoom.toFixed(3)})`
        }
        if (ring) {
          const size = r * 2
          ring.style.width = `${size.toFixed(1)}px`
          ring.style.height = `${size.toFixed(1)}px`
          ring.style.opacity = st.alpha.toFixed(3)
          ring.style.transform = `translate3d(${(st.x - r).toFixed(1)}px, ${(st.y - r).toFixed(1)}px, 0)`
        }
        if (badge) {
          badge.textContent = `${st.zoom.toFixed(1)}×`
        }
      })

      const positionSettled = !st.inside || (Math.abs(st.x - tx) < 0.5 && Math.abs(st.y - ty) < 0.5)
      return !(
        positionSettled &&
        Math.abs(st.alpha - targetAlpha) < 0.012 &&
        Math.abs(st.zoom - targetZoom) < 0.004 &&
        Math.abs(st.radius - targetRadius) < 0.5
      )
    })

    const onScroll = () => {
      box.valid = false
      if (pointer.current.inside) loop.wake()
    }

    wakeRef.current = () => loop.wake()
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('scroll', onScroll, { passive: true })
    loop.wake()

    return () => {
      wakeRef.current = () => {}
      loop.stop()
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('scroll', onScroll)
    }
  }, [live])

  const enter = clamp01(progress / 0.09)
  const leave = clamp01((progress - 0.9) / 0.1)

  return (
    <div
      className="spaces-stage"
      style={{
        opacity: (0.25 + enter * 0.75) * (1 - leave * 0.85),
        transform: `scale(${0.96 + enter * 0.04 - leave * 0.04})`,
      }}
    >
      <header className="spaces-head">
        <span className="spaces-head__label">{copy.spacesHeading}</span>
        <span className="spaces-head__hint">{copy.spacesHint}</span>
      </header>

      <div className="spaces-triptych">
        {copy.spaces.map((item, index) => {
          const isActive = index === activeIndex
          return (
            <article
              key={item.name}
              ref={(node) => {
                bladeRefs.current[index] = node
              }}
              className="spaces-blade"
              role="button"
              tabIndex={0}
              data-active={isActive ? 'true' : undefined}
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                if (!isActive) {
                  lastScrollProgress.current = progress
                  pointer.current.clientX = event.clientX
                  pointer.current.clientY = event.clientY
                  pointer.current.inside = true
                  pointer.current.seeded = false
                  setOverride(index)
                  wakeRef.current()
                  return
                }
                if (pressRef.current.moved || !onOpenCase) return
                onOpenCase(item.caseId)
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                if (!isActive) {
                  lastScrollProgress.current = progress
                  setOverride(index)
                  return
                }
                onOpenCase?.(item.caseId)
              }}
              onPointerEnter={(event) => {
                if (!isActive) return
                pointer.current.clientX = event.clientX
                pointer.current.clientY = event.clientY
                pointer.current.inside = true
                wakeRef.current()
              }}
              onPointerMove={(event) => {
                const dx = event.clientX - pressRef.current.x
                const dy = event.clientY - pressRef.current.y
                if (dx * dx + dy * dy > 64) pressRef.current.moved = true
                if (!isActive) return
                pointer.current.clientX = event.clientX
                pointer.current.clientY = event.clientY
                pointer.current.inside = true
                wakeRef.current()
              }}
              onPointerLeave={() => {
                if (!isActive) return
                pointer.current.inside = false
                pointer.current.holding = false
                wakeRef.current()
              }}
              onPointerDown={(event) => {
                pressRef.current = { x: event.clientX, y: event.clientY, moved: false }
                if (!isActive || event.button !== 0) return
                pointer.current.clientX = event.clientX
                pointer.current.clientY = event.clientY
                pointer.current.inside = true
                pointer.current.holding = true
                wakeRef.current()
              }}
            >
              <div className="spaces-blade__media">
                <img
                  className="spaces-blade__img spaces-blade__img--base"
                  src={item.image}
                  alt={item.name}
                  decoding="async"
                  draggable="false"
                />
                <div
                  ref={(node) => {
                    clipRefs.current[index] = node
                  }}
                  className="spaces-blade__loupe-clip"
                  aria-hidden="true"
                >
                  <img
                    ref={(node) => {
                      zoomImgRefs.current[index] = node
                    }}
                    className="spaces-blade__img spaces-blade__img--zoom"
                    src={item.image}
                    alt=""
                    decoding="async"
                    draggable="false"
                  />
                </div>
                <div
                  ref={(node) => {
                    ringRefs.current[index] = node
                  }}
                  className="spaces-loupe-ring"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 200 200" className="spaces-loupe-ring__svg">
                    <circle cx="100" cy="100" r="98" className="spaces-loupe-ring__outer" />
                    <circle cx="100" cy="100" r="92" className="spaces-loupe-ring__ticks" />
                    <line x1="100" y1="88" x2="100" y2="95" className="spaces-loupe-ring__cross" />
                    <line x1="100" y1="105" x2="100" y2="112" className="spaces-loupe-ring__cross" />
                    <line x1="88" y1="100" x2="95" y2="100" className="spaces-loupe-ring__cross" />
                    <line x1="105" y1="100" x2="112" y2="100" className="spaces-loupe-ring__cross" />
                  </svg>
                  <span
                    ref={(node) => {
                      badgeRefs.current[index] = node
                    }}
                    className="spaces-loupe-ring__badge"
                  >
                    1.5×
                  </span>
                </div>
                <div className="spaces-blade__scrim" aria-hidden="true" />
              </div>

              <div className="spaces-blade__spine" aria-hidden={isActive}>
                <span>{item.index}</span>
                <strong>{item.name}</strong>
              </div>

              <div className="spaces-blade__caption" aria-hidden={!isActive}>
                <div className="spaces-blade__meta">
                  <span>
                    {item.index} · {item.location}
                  </span>
                  <span>{item.spec}</span>
                </div>
                <div className="spaces-blade__footer">
                  <div className="spaces-blade__body">
                    <h2>{item.name}</h2>
                    <p>{item.text}</p>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
