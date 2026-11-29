import { useEffect, useRef } from 'react'
import { smoothPointer } from '../hooks/use-smooth-pointer'
import { clamp01, frameLoop } from '../lib/motion'

function punchHole(ctx, x, y, radius) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, 'rgba(255, 255, 255, 0.96)')
  g.addColorStop(0.55, 'rgba(255, 255, 255, 0.38)')
  g.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

export function DoorEraserCanvas({ progress, reveal, opacity, hole, live = true }) {
  const view = useRef(null)
  const trail = useRef(null)
  const pointer = useRef({ x: 0.5, y: 0.46 })
  const size = useRef({ w: 0, h: 0 })
  const draw = useRef({ progress, reveal, opacity, hole })
  const wakeRef = useRef(() => {})
  const hidden = opacity < 0.02

  useEffect(() => {
    if (!live || hidden) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(hover: none)').matches
    if (reduced || coarse) return undefined

    const canvas = view.current
    if (!canvas) return undefined
    const trailEl = document.createElement('canvas')
    trail.current = trailEl
    let trailCtx = null
    let out = null

    const onMove = (event) => {
      const { w, h } = size.current
      if (!w) return
      pointer.current.x = event.clientX / w
      pointer.current.y = event.clientY / h
      loop.wake()
    }

    const layout = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const w = window.innerWidth
      const h = window.innerHeight
      size.current = { w, h, dpr }
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      trailEl.width = Math.floor(w * dpr)
      trailEl.height = Math.floor(h * dpr)
      trailCtx = trailEl.getContext('2d')
      out = canvas.getContext('2d')
      trailCtx?.setTransform(dpr, 0, 0, dpr, 0, 0)
      trailCtx?.clearRect(0, 0, w, h)
    }

    let decay = 0
    let lastPx = Number.NaN
    let lastPy = Number.NaN
    let lastPointerX = Number.NaN
    let lastPointerY = Number.NaN
    let lastProgress = Number.NaN
    let lastReveal = Number.NaN
    let lastOpacity = Number.NaN
    let lastHole = Number.NaN

    const loop = frameLoop(() => {
      if (!trailCtx || !out) return false
      const { w, h, dpr } = size.current
      const current = draw.current
      const px = smoothPointer.x
      const py = smoothPointer.y
      const moved =
        Math.abs(px - lastPx) > 0.001 ||
        Math.abs(py - lastPy) > 0.001 ||
        Math.abs(pointer.current.x - lastPointerX) > 0.001 ||
        Math.abs(pointer.current.y - lastPointerY) > 0.001
      const propsMoved =
        Math.abs(current.progress - lastProgress) > 0.0008 ||
        Math.abs(current.reveal - lastReveal) > 0.0008 ||
        Math.abs(current.opacity - lastOpacity) > 0.0008 ||
        Math.abs(current.hole - lastHole) > 0.0008
      lastPx = px
      lastPy = py
      lastPointerX = pointer.current.x
      lastPointerY = pointer.current.y
      lastProgress = current.progress
      lastReveal = current.reveal
      lastOpacity = current.opacity
      lastHole = current.hole

      trailCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      trailCtx.globalCompositeOperation = 'source-over'
      trailCtx.fillStyle = 'rgba(0, 0, 0, 0.055)'
      trailCtx.fillRect(0, 0, w, h)

      const cx = (0.5 + px * 0.07) * w
      const cy = (0.46 + py * 0.05) * h
      const openR = (0.14 + current.hole * 0.5) * Math.min(w, h)
      const ptrX = pointer.current.x * w
      const ptrY = pointer.current.y * h
      const brushR = 38 + Math.hypot(px, py) * 26

      trailCtx.globalCompositeOperation = 'source-over'
      punchHole(trailCtx, ptrX, ptrY, brushR)

      out.setTransform(dpr, 0, 0, dpr, 0, 0)
      out.clearRect(0, 0, w, h)
      out.globalAlpha = current.opacity
      out.fillStyle = '#000'
      out.fillRect(0, 0, w, h)
      out.globalCompositeOperation = 'destination-out'
      punchHole(out, cx, cy, openR * clamp01(current.progress / 0.12 + current.reveal * 0.35))
      out.drawImage(trailEl, 0, 0, w * dpr, h * dpr, 0, 0, w, h)
      out.globalCompositeOperation = 'source-over'
      out.globalAlpha = 1

      if (moved || propsMoved) decay = 0
      else decay += 1
      return moved || propsMoved || decay < 72
    })

    const onResize = () => {
      layout()
      decay = 0
      loop.wake()
    }

    wakeRef.current = () => loop.wake()
    layout()
    window.addEventListener('pointermove', onMove)
    window.addEventListener('resize', onResize)
    loop.wake()

    return () => {
      wakeRef.current = () => {}
      loop.stop()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      trail.current = null
    }
  }, [live, hidden])

  useEffect(() => {
    draw.current = { progress, reveal, opacity, hole }
    wakeRef.current()
  }, [progress, reveal, opacity, hole])

  if (opacity < 0.02) return null

  return <canvas ref={view} className="door-eraser-canvas" aria-hidden="true" />
}