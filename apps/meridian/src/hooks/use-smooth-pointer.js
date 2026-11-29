import { useEffect, useRef } from 'react'
import { frameLoop, lerp } from '../lib/motion'

export const smoothPointer = { x: 0, y: 0 }

const cssVars = { '--px': '', '--py': '', '--px-smooth': '', '--py-smooth': '' }

function writeVar(name, value) {
  const next = value.toFixed(3)
  if (cssVars[name] === next) return
  cssVars[name] = next
  document.documentElement.style.setProperty(name, next)
}

export function useSmoothPointer(enabled = true, amount = 0.08) {
  const smooth = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(hover: none)').matches
    if (reduced) return undefined

    const target = { x: 0, y: 0 }
    const follow = coarse ? 1 : amount
    const smoothOn = enabled

    const publishSmooth = (x, y) => {
      smoothPointer.x = x
      smoothPointer.y = y
      writeVar('--px-smooth', x)
      writeVar('--py-smooth', y)
    }

    let loop = null
    const onMove = (event) => {
      target.x = (event.clientX / window.innerWidth) * 2 - 1
      target.y = (event.clientY / window.innerHeight) * 2 - 1
      writeVar('--px', target.x)
      writeVar('--py', target.y)
      if (!smoothOn) publishSmooth(target.x, target.y)
      else loop?.wake()
    }

    window.addEventListener('pointermove', onMove)

    if (!smoothOn) {
      return () => window.removeEventListener('pointermove', onMove)
    }

    loop = frameLoop(() => {
      smooth.current.x = lerp(smooth.current.x, target.x, follow)
      smooth.current.y = lerp(smooth.current.y, target.y, follow)
      publishSmooth(smooth.current.x, smooth.current.y)
      return Math.abs(smooth.current.x - target.x) > 0.0008 || Math.abs(smooth.current.y - target.y) > 0.0008
    })
    loop.wake()

    return () => {
      window.removeEventListener('pointermove', onMove)
      loop.stop()
    }
  }, [amount, enabled])
}