import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useCopy } from '../locale'
import {
  LIGHT_TEMPS,
  buildSceneGeometry,
  clampLightOutside,
  computeVisibility,
  hasLineOfSight,
} from '../experience/light-lab'
import { clamp01, frameLoop, lerp } from '../lib/motion'

const MAX_LAMPS = 3

function drawPolyPath(ctx, poly) {
  if (!poly.length) return
  ctx.beginPath()
  ctx.moveTo(poly[0][0], poly[0][1])
  for (let i = 1; i < poly.length; i += 1) {
    ctx.lineTo(poly[i][0], poly[i][1])
  }
  ctx.closePath()
}

function drawDraftingReveal(ctx, geo, temp) {
  const { cx, cy, scale } = geo
  const step = Math.max(26, scale * 0.16)
  const extent = scale * 1.35

  ctx.save()
  ctx.strokeStyle = temp.mid
  ctx.lineWidth = 0.75
  ctx.globalAlpha = 0.32
  ctx.beginPath()
  for (let offset = -extent; offset <= extent; offset += step) {
    ctx.moveTo(cx + offset, cy - extent)
    ctx.lineTo(cx + offset, cy + extent)
    ctx.moveTo(cx - extent, cy + offset)
    ctx.lineTo(cx + extent, cy + offset)
  }
  ctx.stroke()

  // Concentric calibration rings & degree ticks revealed by light
  ctx.globalAlpha = 0.45
  ;[0.38, 0.72, 1.06].forEach((r) => {
    ctx.beginPath()
    ctx.arc(cx, cy, r * scale, 0, Math.PI * 2)
    ctx.stroke()
  })

  ctx.beginPath()
  const tickR0 = 1.04 * scale
  const tickR1 = 1.1 * scale
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2
    ctx.moveTo(cx + Math.cos(a) * tickR0, cy + Math.sin(a) * tickR0)
    ctx.lineTo(cx + Math.cos(a) * tickR1, cy + Math.sin(a) * tickR1)
  }
  ctx.stroke()
  ctx.restore()
}

export function AnatomyStage({ progress, live = true, onOpenCase }) {
  const copy = useCopy()
  const items = copy.anatomy
  const [selected, setSelected] = useState(0)
  const [tempIndex, setTempIndex] = useState(0)
  const [planVisible, setPlanVisible] = useState(false)
  const [lampCount, setLampCount] = useState(1)
  const [focusedPin, setFocusedPin] = useState(-1)

  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const pinRefs = useRef([])
  const wakeRef = useRef(() => {})

  const stateRef = useRef({
    w: 0,
    h: 0,
    dpr: 1,
    geo: null,
    live,
    selected: 0,
    tempIndex: 0,
    planVisible: false,
    focusedPin: -1,
    reduced: false,
    inside: false,
    pointerX: 0,
    pointerY: 0,
    // Primary hand lamp
    lx: 0,
    ly: 0,
    seeded: false,
    // Secondary pinned lamps: [{ x, y, tempIndex }]
    pinned: [],
    dragLamp: -1,
    downX: 0,
    downY: 0,
    moved: 0,
    time: 0,
    litSmooth: [0, 0, 0],
  })

  const item = items[selected] ?? items[0]
  const enter = clamp01(progress / 0.12)
  const leave = 1 - clamp01((progress - 0.9) / 0.1)
  const stageAlpha = Math.min(enter, leave)

  // Sync reactive controls into loop ref
  useEffect(() => {
    const st = stateRef.current
    st.live = live
    if (live) wakeRef.current()
  }, [live])

  useEffect(() => {
    const st = stateRef.current
    st.tempIndex = tempIndex
    wakeRef.current()
  }, [tempIndex])

  useEffect(() => {
    const st = stateRef.current
    st.planVisible = planVisible
    wakeRef.current()
  }, [planVisible])

  useEffect(() => {
    const st = stateRef.current
    st.focusedPin = focusedPin
    wakeRef.current()
  }, [focusedPin])

  const rebuildGeometry = (planIdx) => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return
    const w = stage.clientWidth
    const h = stage.clientHeight
    if (!w || !h) return
    const small = window.matchMedia('(max-width: 860px)').matches
    const dpr = small ? 1 : Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    const st = stateRef.current
    st.w = w
    st.h = h
    st.dpr = dpr
    st.geo = buildSceneGeometry(planIdx, w, h)
    if (!st.seeded) {
      st.lx = st.geo.idle.cx + st.geo.idle.rx * 0.45
      st.ly = st.geo.idle.cy - st.geo.idle.ry * 0.4
      st.seeded = true
    }
    // Position marker DOM nodes immediately
    st.geo.markers.forEach((m, idx) => {
      const node = pinRefs.current[idx]
      if (!node) return
      node.style.transform = `translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, 0)`
      node.dataset.side = m.x >= w * 0.5 ? 'right' : 'left'
    })
  }

  useLayoutEffect(() => {
    rebuildGeometry(selected)
    wakeRef.current()
  }, [selected])

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    const observer = new ResizeObserver(() => {
      rebuildGeometry(stateRef.current.selected)
      wakeRef.current()
    })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  const selectPlan = (idx) => {
    if (idx === selected) return
    const st = stateRef.current
    st.selected = idx
    st.pinned = []
    st.focusedPin = -1
    st.litSmooth = [0, 0, 0]
    setLampCount(1)
    setFocusedPin(-1)
    setSelected(idx)
    rebuildGeometry(idx)
    wakeRef.current()
  }

  const clearLamps = () => {
    stateRef.current.pinned = []
    setLampCount(1)
    wakeRef.current()
  }

  // Main 60fps raycast & volumetric light loop (sleeps when off-screen)
  useEffect(() => {
    const st = stateRef.current
    st.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let last = performance.now()

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: false }) ?? null

    const loop = frameLoop(() => {
      if (!st.live || !st.geo || !ctx) return false

      const now = performance.now()
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      st.time += dt

      const geo = st.geo
      const { w, h, dpr } = st
      const { polygons, segments, endpoints, markers } = geo

      // Determine primary lamp target
      let tx = st.lx
      let ty = st.ly
      if (st.focusedPin >= 0 && markers[st.focusedPin]) {
        tx = markers[st.focusedPin].idealX
        ty = markers[st.focusedPin].idealY
      } else if (st.inside && st.dragLamp < 0) {
        tx = st.pointerX
        ty = st.pointerY
      } else {
        tx = geo.idle.cx
        ty = geo.idle.cy
      }

      const follow = st.reduced ? 1 : 1 - Math.exp(-dt * 11)
      st.lx = lerp(st.lx, tx, follow)
      st.ly = lerp(st.ly, ty, follow)

      // Assemble all active lights (primary + pinned)
      const [clx, cly] = clampLightOutside(st.lx, st.ly, polygons)
      const lights = [{ x: clx, y: cly, temp: LIGHT_TEMPS[st.tempIndex], label: 'L1', pinned: false }]
      st.pinned.forEach((lamp, i) => {
        const [px, py] = clampLightOutside(lamp.x, lamp.y, polygons)
        lights.push({
          x: px,
          y: py,
          temp: LIGHT_TEMPS[lamp.tempIndex] ?? LIGHT_TEMPS[0],
          label: `L${i + 2}`,
          pinned: true,
        })
      })

      const radius = Math.max(w, h) * 0.66

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, w, h)

      // 1. Render additive volumetric visibility cones + soft penumbra + revealed blueprint grid
      ctx.globalCompositeOperation = 'lighter'

      const penumbraOffsets =
        dpr > 1
          ? [
              [0, 0, 1.0],
              [5.5, -3.5, 0.28],
              [-5.5, 3.5, 0.28],
            ]
          : [[0, 0, 1]]

      lights.forEach((light) => {
        const mainPoly = computeVisibility(light.x, light.y, segments, endpoints)

        // Core + soft penumbra passes
        penumbraOffsets.forEach(([ox, oy, weight], passIdx) => {
          const px = light.x + ox
          const py = light.y + oy
          const poly = passIdx === 0 ? mainPoly : computeVisibility(px, py, segments, endpoints)
          if (poly.length < 3) return
          drawPolyPath(ctx, poly)
          const grad = ctx.createRadialGradient(px, py, 2, px, py, radius)
          grad.addColorStop(0, light.temp.core)
          grad.addColorStop(0.24, light.temp.mid)
          grad.addColorStop(0.62, light.temp.far)
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
          ctx.save()
          ctx.globalAlpha = weight
          ctx.fillStyle = grad
          ctx.fill()
          ctx.restore()
        })

        // Reveal hidden architectural drafting grid strictly inside illuminated polygon
        if (mainPoly.length >= 3) {
          ctx.save()
          drawPolyPath(ctx, mainPoly)
          ctx.clip()
          drawDraftingReveal(ctx, geo, light.temp)
          ctx.restore()
        }
      })

      // 2. Solid obsidian architecture monoliths (carving sharp shadows)
      ctx.globalCompositeOperation = 'source-over'
      const edgeAlpha = st.planVisible ? 0.44 : 0.17
      polygons.forEach((poly) => {
        drawPolyPath(ctx, poly)
        ctx.fillStyle = '#05080d'
        ctx.fill()
        ctx.strokeStyle = `rgba(214, 234, 248, ${edgeAlpha})`
        ctx.lineWidth = 1
        ctx.stroke()
      })

      // 3. Lit-edge specular rim highlights where light strikes obstacle walls
      ctx.globalCompositeOperation = 'lighter'
      lights.forEach((light) => {
        ctx.strokeStyle = light.temp.rim
        ctx.lineWidth = 1.6
        for (let s = 4; s < segments.length; s += 1) {
          const seg = segments[s]
          const mx = (seg[0] + seg[2]) * 0.5
          const my = (seg[1] + seg[3]) * 0.5
          const dx = light.x - mx
          const dy = light.y - my
          const dist = Math.hypot(dx, dy)
          if (dist > radius * 0.92) continue
          // Segment outward normal check
          const sx = seg[2] - seg[0]
          const sy = seg[3] - seg[1]
          const nx = sy
          const ny = -sx
          if (nx * dx + ny * dy <= 0) continue
          if (!hasLineOfSight(light.x, light.y, mx, my, segments, seg[4])) continue
          const intensity = Math.pow(1 - dist / (radius * 0.92), 1.45) * 0.85
          ctx.globalAlpha = intensity
          ctx.beginPath()
          ctx.moveTo(seg[0], seg[1])
          ctx.lineTo(seg[2], seg[3])
          ctx.stroke()
        }
      })

      // 4. Crisp luminous studio lamp orbs
      ctx.globalCompositeOperation = 'source-over'
      lights.forEach((light) => {
        ctx.save()
        // Outer halo
        const halo = ctx.createRadialGradient(light.x, light.y, 1, light.x, light.y, light.pinned ? 22 : 28)
        halo.addColorStop(0, light.temp.glow)
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(light.x, light.y, light.pinned ? 22 : 28, 0, Math.PI * 2)
        ctx.fill()

        // Crosshair ring
        ctx.strokeStyle = light.temp.dot
        ctx.globalAlpha = light.pinned ? 0.82 : 0.65
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(light.x, light.y, light.pinned ? 9 : 11, 0, Math.PI * 2)
        ctx.stroke()

        // Bright filament core
        ctx.globalAlpha = 1
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(light.x, light.y, 2.8, 0, Math.PI * 2)
        ctx.fill()

        // Subtle lamp tag (L1, L2, L3)
        ctx.font = '500 9px ui-monospace, SFMono-Regular, Menlo, monospace'
        ctx.fillStyle = light.temp.dot
        ctx.globalAlpha = 0.78
        ctx.fillText(light.label, light.x + 14, light.y + 3)
        ctx.restore()
      })

      ctx.restore()

      // 5. Compute real raycast illumination for each architectural callout marker
      let pinsMoving = false
      markers.forEach((m, idx) => {
        let best = 0
        for (let l = 0; l < lights.length; l += 1) {
          const light = lights[l]
          const dist = Math.hypot(m.x - light.x, m.y - light.y)
          if (dist > radius * 0.78) continue
          if (!hasLineOfSight(light.x, light.y, m.x, m.y, segments)) continue
          const strength = clamp01(1 - dist / (radius * 0.78))
          if (strength > best) best = strength
        }
        const targetLit = st.focusedPin === idx ? 1 : best
        const prev = st.litSmooth[idx]
        const next = lerp(prev, targetLit, st.reduced ? 1 : 0.16)
        st.litSmooth[idx] = next
        if (Math.abs(next - targetLit) > 0.012) pinsMoving = true
        const node = pinRefs.current[idx]
        if (node && Math.abs(next - prev) > 0.008) {
          node.style.setProperty('--lit', next.toFixed(3))
          node.dataset.lit = next > 0.22 ? 'true' : 'false'
        }
      })

      const lampSettled = Math.hypot(st.lx - tx, st.ly - ty) < 0.6
      return !lampSettled || pinsMoving || st.dragLamp >= 0
    })

    wakeRef.current = () => loop.wake()
    if (st.live) loop.wake()
    return () => loop.stop()
  }, [])

  // Pointer handlers for moving light, dropping lamps, or dragging pinned lamps
  const getLocal = (event) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return [0, 0]
    return [event.clientX - rect.left, event.clientY - rect.top]
  }

  const onPointerMove = (event) => {
    const st = stateRef.current
    const [x, y] = getLocal(event)
    st.pointerX = x
    st.pointerY = y
    st.inside = true
    if (st.dragLamp >= 0 && st.pinned[st.dragLamp]) {
      st.moved += Math.hypot(x - st.downX, y - st.downY)
      st.downX = x
      st.downY = y
      st.pinned[st.dragLamp].x = x
      st.pinned[st.dragLamp].y = y
    }
    wakeRef.current()
  }

  const onPointerCancel = () => {
    const st = stateRef.current
    st.dragLamp = -1
    st.inside = false
    st.moved = 48
  }

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.target.closest('button, .anatomy-dossier, .light-pin')) return
    const st = stateRef.current
    const [x, y] = getLocal(event)
    st.pointerX = x
    st.pointerY = y
    st.inside = true
    st.downX = x
    st.downY = y
    st.moved = 0
    if (st.focusedPin >= 0) setFocusedPin(-1)

    // Check if grabbing an existing pinned lamp
    const hitIdx = st.pinned.findIndex((lamp) => Math.hypot(lamp.x - x, lamp.y - y) < 24)
    if (hitIdx >= 0) {
      st.dragLamp = hitIdx
      event.currentTarget.setPointerCapture?.(event.pointerId)
    }
    wakeRef.current()
  }

  const onPointerUp = (event) => {
    if (event.target.closest('button, .anatomy-dossier, .light-pin')) return
    const st = stateRef.current
    const [x, y] = getLocal(event)

    // If short-clicked an existing pinned lamp -> pick it back up (remove)
    if (st.dragLamp >= 0) {
      const idx = st.dragLamp
      st.dragLamp = -1
      if (st.moved < 8) {
        st.pinned.splice(idx, 1)
        setLampCount(1 + st.pinned.length)
      }
      wakeRef.current()
      return
    }

    // A cancelled touch is the browser taking the gesture for scrolling.
    if (st.moved > 12) {
      st.moved = 0
      return
    }

    // Short-click empty darkroom -> drop a new pinned lamp (max 2 extra, replaces oldest if full)
    if (Math.hypot(x - st.downX, y - st.downY) < 10) {
      if (st.pinned.length >= MAX_LAMPS - 1) st.pinned.shift()
      st.pinned.push({ x, y, tempIndex: st.tempIndex })
      setLampCount(1 + st.pinned.length)
      wakeRef.current()
    }
  }

  return (
    <div
      ref={stageRef}
      className="anatomy-stage light-stage"
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerLeave={() => {
        stateRef.current.inside = false
        stateRef.current.dragLamp = -1
      }}
      style={{
        opacity: 0.2 + stageAlpha * 0.8,
      }}
    >
      <canvas ref={canvasRef} className="light-canvas" aria-hidden="true" />

      {/* Top monumental title — 1:1 visual rhyme with Section 08 Globe */}
      <header className="anatomy-copy">
        <h2>{copy.anatomyHeading}</h2>
        <p>{copy.anatomySub}</p>
      </header>

      {/* Light-revealed architectural callout pins */}
      <div className="light-pins" aria-label="Architectural light markers">
        {item.callouts.map((entry, idx) => {
          const on = focusedPin === idx
          return (
            <button
              key={`${item.caseId}-${entry.id}`}
              type="button"
              ref={(node) => {
                pinRefs.current[idx] = node
              }}
              className={`light-pin${on ? ' is-focused' : ''}`}
              aria-pressed={on}
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.stopPropagation()
                setFocusedPin((cur) => (cur === idx ? -1 : idx))
              }}
            >
              <i className="light-pin__dot" aria-hidden="true" />
              <span className="light-pin__card">
                <span className="light-pin__head">
                  <strong>{entry.id}</strong>
                  <span>{entry.label}</span>
                </span>
                {on && <span className="light-pin__detail">{entry.detail}</span>}
              </span>
            </button>
          )
        })}
      </div>

      {/* Bottom floating studio dock */}
      <footer className="anatomy-dock light-dock">
        {/* Left: architectural floorplan switcher + clickable project dossier */}
        <div className="anatomy-dock__left">
          <div className="anatomy-models" role="tablist" aria-label="Architectural plans">
            {items.map((entry, idx) => {
              const on = idx === selected
              return (
                <button
                  key={entry.caseId}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className={`anatomy-model-btn${on ? ' is-on' : ''}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={(event) => {
                    event.stopPropagation()
                    selectPlan(idx)
                  }}
                >
                  <span>{entry.index}</span>
                  <strong>{entry.name}</strong>
                </button>
              )
            })}
          </div>

          <article
            className="anatomy-dossier"
            role="button"
            tabIndex={onOpenCase ? 0 : -1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation()
              onOpenCase?.(item.caseId)
            }}
            onKeyDown={(event) => {
              if (!onOpenCase) return
              if (event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              onOpenCase(item.caseId)
            }}
          >
            <div className="anatomy-dossier__row">
              <strong>{item.name}</strong>
              <span>
                {item.discipline} · {item.city} · {item.scale}
              </span>
            </div>
            <p>{item.datum}</p>
          </article>
        </div>

        {/* Center: light color temperature + dropped lamp counter */}
        <div className="light-dock__center">
          <div className="anatomy-modes" role="group" aria-label="Light temperature">
            {LIGHT_TEMPS.map((temp, idx) => (
              <button
                key={temp.id}
                type="button"
                className={`anatomy-pill${tempIndex === idx ? ' is-on' : ''}`}
                aria-pressed={tempIndex === idx}
                onMouseDown={(event) => event.preventDefault()}
                onClick={(event) => {
                  event.stopPropagation()
                  setTempIndex(idx)
                }}
              >
                <i className="light-swatch" style={{ background: temp.dot }} aria-hidden="true" />
                {temp.label}
              </button>
            ))}
          </div>

          <div className="light-counter">
            <span>
              LAMPS <em>{lampCount}</em> / {MAX_LAMPS}
            </span>
            {lampCount > 1 && (
              <button
                type="button"
                className="anatomy-pill is-hot"
                onMouseDown={(event) => event.preventDefault()}
                onClick={(event) => {
                  event.stopPropagation()
                  clearLamps()
                }}
              >
                CLEAR
              </button>
            )}
          </div>
        </div>

        {/* Right: darkroom vs visible plan edge mode */}
        <div className="anatomy-dock__right">
          <div className="anatomy-modes" role="group" aria-label="Plan visibility">
            <button
              type="button"
              className={`anatomy-pill${!planVisible ? ' is-on' : ''}`}
              aria-pressed={!planVisible}
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.stopPropagation()
                setPlanVisible(false)
              }}
            >
              DARKROOM
            </button>
            <button
              type="button"
              className={`anatomy-pill${planVisible ? ' is-on' : ''}`}
              aria-pressed={planVisible}
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.stopPropagation()
                setPlanVisible(true)
              }}
            >
              PLAN
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
