import { useCopy } from '../locale'
import { clamp01, lerp } from '../lib/motion'

const ORDER = ['vault', 'horizon', 'concourse', 'prism']

const MOTION = {
  vault: { drift: 10, inner: -14 },
  horizon: { drift: -8, inner: -18 },
  concourse: { drift: 16, inner: -12 },
  prism: { drift: 6, inner: -16 },
}

export function OutsideStage({ progress, onOpenCase }) {
  const copy = useCopy()
  const pieces = ORDER.map((id) => copy.cases.find((item) => item.id === id)).filter(Boolean)
  const travel = clamp01(progress)

  return (
    <div className="outside" aria-label="Selected works">
      <div className="outside-field" style={{ transform: `translate3d(0, ${lerp(6, -46, travel)}%, 0)` }}>
        {pieces.map((item) => {
          const motion = MOTION[item.id]
          return (
            <article
              key={item.id}
              className={`outside-piece outside-piece--${item.id}`}
              style={{ transform: `translate3d(0, ${travel * motion.drift}%, 0)` }}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onOpenCase?.(item.id)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                onOpenCase?.(item.id)
              }}
              role="button"
              tabIndex={0}
            >
              <p>{item.city}</p>
              <h2>{item.name}</h2>
              <div className="outside-piece__media">
                <img
                  src={item.image}
                  alt=""
                  draggable="false"
                  style={{ transform: `translate3d(0, ${lerp(0, motion.inner, travel)}%, 0) scale(1.14)` }}
                />
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
