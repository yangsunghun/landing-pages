import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import GlobeScene from './experience/globe'
import { bindPainter } from './experience/links'
import { DEFAULT_CONCEPT } from './experience/concepts'
import { REGIONS } from './experience/regions'
import { dossierOpen, setTarget, subscribeJourney } from './experience/journey'
import { LangSwitch, useCopy } from './locale'
import { ConceptTools } from './components/concept-tools'
import { CurtainLoader } from './components/curtain-loader'
import { MeridianMark } from './components/meridian-mark'
import { ProjectDialog } from './components/project-dialog'
import { requestGlobeFocus } from './experience/globe-focus'
import { setActiveRegion } from './experience/active-region'
import { HalftoneVeil } from './components/halftone-veil'
import { SceneNav } from './components/scene-nav'
import { useHeaderOnDark } from './hooks/use-header-on-dark'
import { useLenisScroll } from './hooks/use-lenis-scroll'
import { useSceneInView } from './hooks/use-scene-in-view'
import { useSmoothPointer } from './hooks/use-smooth-pointer'
import { bindIntroGate } from './lib/intro-gate'
import { AnatomyStage } from './components/anatomy-stage'
import { ArchiveStage } from './components/archive-stage'
import { SpacesStage } from './components/spaces-stage'
import { DoorScene, EnterScene, PracticeStage, WorkStage } from './scenes'

function Loader() {
  const copy = useCopy()
  const { progress, active, total } = useProgress()
  const ready = total > 0 && !active && progress === 100
  if (ready) return null

  return (
    <div className="loader" role="status">
      <MeridianMark size={24} className="loader__mark" />
      <strong>{copy.brand}</strong>
      <span>{total === 0 ? copy.loader : `${Math.round(progress)}%`}</span>
    </div>
  )
}

function paintCards(root, points) {
  if (!root) {
    setActiveRegion(null, 0)
    return
  }
  if (!points.length) {
    setActiveRegion(null, 0)
    return
  }
  const ranked = [...points].sort((a, b) => b.facing - a.facing)
  const lead = ranked[0]
  setActiveRegion(lead?.id, lead?.facing ?? 0)
  const placed = []
  ranked.forEach((point) => {
    const card = root.querySelector(`[data-region="${point.id}"]`)
    if (!card) return
    const crowded = placed.some((other) => Math.hypot(other.x - point.x, other.y - point.y) < 150)
    const shown = crowded ? 0 : Math.min(1, Math.max(0, point.facing))
    if (shown > 0.25) placed.push(point)
    const margin = 12
    const width = card.offsetWidth
    const onRight = point.x >= window.innerWidth * 0.5
    const preferred = onRight ? point.x + 16 : point.x - width - 16
    const x = Math.min(window.innerWidth - width - margin, Math.max(margin, preferred))
    card.dataset.side = x > point.x ? 'right' : 'left'
    const y = Math.min(window.innerHeight - card.offsetHeight - 72, Math.max(72, point.y - 26))
    const scale = Number.isFinite(point.scale) ? point.scale : 1
    card.style.opacity = String(shown)
    card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
    if (shown > 0.42) card.dataset.interactive = 'true'
    else card.removeAttribute('data-interactive')
  })
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value))
}

export default function App() {
  const copy = useCopy()
  const [journey, setJourney] = useState(0)
  const [concept, setConcept] = useState(DEFAULT_CONCEPT)
  const [play, setPlay] = useState({
    active: 0,
    local: [0, 0, 0, 0, 0, 0, 0, 0],
    reveal: 0,
    armed: false,
  })
  const [introBurst, setIntroBurst] = useState(0)
  const [openCaseId, setOpenCaseId] = useState(null)
  const [globeDpr, setGlobeDpr] = useState(1.75)
  const field = useRef(null)
  const scenes = useRef([])
  const swapLock = useRef(false)
  const measureRef = useRef(() => {})

  const { scrollTo, lenisRef } = useLenisScroll(() => measureRef.current())

  useEffect(() => {
    const query = window.matchMedia('(max-width: 860px)')
    const apply = () => setGlobeDpr(query.matches ? 1 : 1.75)
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [])
  const sceneLive = useSceneInView(scenes)
  useHeaderOnDark(scenes)
  const smoothPointer = sceneLive.slice(0, 7).some(Boolean)
  useSmoothPointer(smoothPointer)

  useEffect(() => {
    document.documentElement.dataset.concept = concept
  }, [concept])

  useEffect(() => {
    const lenis = lenisRef.current
    const root = document.documentElement
    if (!openCaseId) {
      root.classList.remove('is-modal-open')
      if (!root.classList.contains('is-intro-locked')) lenis?.start()
      return undefined
    }

    const y = window.scrollY
    lenis?.stop()
    root.classList.add('is-modal-open')
    const pin = () => {
      if (Math.abs(window.scrollY - y) > 0.5) window.scrollTo(0, y)
    }
    const onKey = (event) => {
      if (![' ', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) return
      if (event.target instanceof Element && event.target.closest('.case-dialog')) return
      event.preventDefault()
    }
    window.addEventListener('scroll', pin)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', pin)
      window.removeEventListener('keydown', onKey)
    }
  }, [openCaseId, lenisRef])

  useEffect(() => subscribeJourney(setJourney), [])
  useEffect(() => bindPainter((points) => paintCards(field.current, points)), [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || window.scrollY > 48) return undefined
    if (sessionStorage.getItem('meridian-intro-played')) return undefined

    let cleanup = () => {}
    let attempts = 0
    const wait = window.setInterval(() => {
      attempts += 1
      const lenis = lenisRef.current
      if (!lenis && attempts < 120) return
      window.clearInterval(wait)
      cleanup = bindIntroGate({
        lenis: lenis ?? null,
        onStart: () => {
          sessionStorage.setItem('meridian-intro-played', '1')
          setIntroBurst((value) => value + 1)
        },
      })
    }, 50)

    return () => {
      window.clearInterval(wait)
      cleanup()
    }
  }, [lenisRef])

  useEffect(() => {
    let frame = 0
    let viewH = 0
    let metrics = []

    const refresh = () => {
      const scroll = window.scrollY
      viewH = window.innerHeight
      metrics = scenes.current.map((node) => {
        if (!node) return null
        const rect = node.getBoundingClientRect()
        return { top: rect.top + scroll, height: rect.height }
      })
    }

    const measure = () => {
      if (window.innerHeight !== viewH || metrics.length !== scenes.current.length) refresh()
      const view = viewH
      const scroll = window.scrollY
      const local = metrics.map((metric) => {
        if (!metric) return 0
        const total = Math.max(1, metric.height - view)
        return clamp01(-(metric.top - scroll) / total)
      })
      let active = 0
      metrics.forEach((metric, index) => {
        if (!metric) return
        const top = metric.top - scroll
        const bottom = top + metric.height
        if (top <= view * 0.4 && bottom >= view * 0.6) active = index
      })
      const doorProgress = local[6] ?? 0
      const globeProgress = local[7] ?? 0
      const globe = metrics[7]
      const globeTop = globe ? globe.top - scroll : 0
      const globeBottom = globe ? globeTop + globe.height : 0
      const doorReveal = clamp01((doorProgress - 0.48) / 0.42)
      const globeReveal = clamp01((globeProgress - 0.02) / 0.38)
      const reveal = Math.max(doorReveal, globeReveal)
      const armed = globe ? globeTop <= view * 0.08 && globeBottom >= view * 0.8 : false
      const journeyDrive = Math.max(doorReveal * 0.42, globeProgress * 0.9)
      setTarget(journeyDrive * 0.16)
      setPlay((current) => {
        const sameActive = current.active === active
        const sameReveal = Math.abs(current.reveal - reveal) < 0.01
        const sameArmed = current.armed === armed
        const sameLocal =
          current.local.length === local.length &&
          current.local.every((value, index) => Math.abs(value - local[index]) < 0.004)
        if (sameActive && sameReveal && sameArmed && sameLocal) return current
        return { active, local, reveal, armed }
      })
      document.documentElement.classList.toggle('is-globe', armed)
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    const onResize = () => {
      refresh()
      onScroll()
    }

    measureRef.current = measure
    refresh()
    measure()

    window.addEventListener('resize', onResize)
    if (reduced) window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      if (reduced) window.removeEventListener('scroll', onScroll)
      measureRef.current = () => {}
      document.documentElement.classList.remove('is-globe')
    }
  }, [])

  const selectConcept = (id) => {
    if (id === concept || swapLock.current) return
    swapLock.current = true
    document.documentElement.classList.add('theme-switching')
    setConcept(id)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.remove('theme-switching')
        swapLock.current = false
      })
    })
  }

  const goToScene = (index) => {
    const node = scenes.current[index]
    if (node) scrollTo(node, { offset: 0 })
  }

  const goToPracticeStep = (stepIndex) => {
    const node = scenes.current[1]
    if (!node) return
    const total = Math.max(0, node.offsetHeight - window.innerHeight)
    const ratio = copy.practice.length > 1 ? stepIndex / (copy.practice.length - 1) : 0
    scrollTo(node.offsetTop + total * ratio)
  }

  const handleLocateGlobe = (caseItem) => {
    setOpenCaseId(null)
    requestAnimationFrame(() => {
      lenisRef.current?.start()
      const globeNode = scenes.current[7]
      if (globeNode) {
        const settle = Math.max(0, globeNode.offsetHeight - window.innerHeight * 1.04)
        scrollTo(globeNode.offsetTop + settle)
      }
      if (caseItem) {
        requestGlobeFocus({ lat: caseItem.lat, lng: caseItem.lng })
      }
    })
  }

  const door = play.local[6] ?? 0
  const open = dossierOpen(journey)
  const stylesOn = play.reveal > 0.65
  const globeActive = play.reveal > 0.05 || door > 0.42 || play.armed

  return (
    <>
      <CurtainLoader />
      <HalftoneVeil />
      <Canvas
        className="stage"
        frameloop={globeActive ? 'always' : 'never'}
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          pointerEvents: 'none',
          opacity: play.reveal,
        }}
        camera={{ fov: 30, near: 0.1, far: 160, position: [0, 1.15, 9.8] }}
        dpr={[1, globeDpr]}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#000000']} />
        <Suspense fallback={null}>
          <GlobeScene concept={concept} armed={play.armed} active={globeActive} />
        </Suspense>
      </Canvas>
      <div
        className={`veil${play.reveal > 0.32 ? ' is-globe-veil' : ''}`}
        style={{ opacity: play.reveal * (0.75 + open * 0.25) }}
      />
      <button
        type="button"
        className="mark slot-btn scene-tab"
        onClick={() => scrollTo(0)}
      >
        <MeridianMark size={17} className="mark__icon" />
        <span className="slot-btn__mask">
          <span className="slot-btn__a">{copy.brand}</span>
          <span className="slot-btn__b">TOP</span>
        </span>
      </button>

      <div className="chrome-right">
        <LangSwitch />
        <SceneNav labels={copy.scenes} active={play.active} onPick={goToScene} />
        <ConceptTools
          concept={concept}
          stylesOn={stylesOn}
          reveal={play.reveal}
          onSelect={selectConcept}
        />
      </div>

      <main>
        <section
          className="scene scene-solid scene-enter"
          ref={(node) => {
            scenes.current[0] = node
          }}
        >
          <div className="scene-sticky">
            <EnterScene progress={play.local[0]} live={sceneLive[0]} introBurst={introBurst} />
          </div>
        </section>

        <section
          className="scene scene-solid scene-practice"
          ref={(node) => {
            scenes.current[1] = node
          }}
        >
          <div className="scene-sticky">
            <PracticeStage
              progress={play.local[1] ?? 0}
              live={sceneLive[1]}
              onSelectStep={goToPracticeStep}
              onOpenCase={setOpenCaseId}
            />
          </div>
        </section>

        <section
          className="scene scene-solid scene-spaces"
          ref={(node) => {
            scenes.current[2] = node
          }}
        >
          <div className="scene-sticky">
            <SpacesStage
              progress={play.local[2] ?? 0}
              live={sceneLive[2]}
              onOpenCase={setOpenCaseId}
            />
          </div>
        </section>

        <section
          className="scene scene-solid scene-anatomy"
          ref={(node) => {
            scenes.current[3] = node
          }}
        >
          <div className="scene-sticky">
            <AnatomyStage
              progress={play.local[3] ?? 0}
              live={sceneLive[3]}
              onOpenCase={setOpenCaseId}
            />
          </div>
        </section>

        <section
          className="scene scene-solid scene-work"
          ref={(node) => {
            scenes.current[4] = node
          }}
        >
          <div className="scene-sticky">
            <WorkStage progress={play.local[4] ?? 0} onOpenCase={setOpenCaseId} />
          </div>
        </section>

        <section
          className="scene scene-solid scene-archive"
          ref={(node) => {
            scenes.current[5] = node
          }}
        >
          <div className="scene-sticky">
            <ArchiveStage
              progress={play.local[5] ?? 0}
              live={sceneLive[5]}
              onOpenCase={setOpenCaseId}
            />
          </div>
        </section>

        <section
          className="scene scene-door"
          data-section-dark=""
          ref={(node) => {
            scenes.current[6] = node
          }}
          style={{ background: `rgba(0, 0, 0, ${1 - clamp01((door - 0.5) / 0.4)})` }}
        >
          <div className="scene-sticky">
            <DoorScene progress={door} reveal={play.reveal} live={sceneLive[6]} />
          </div>
        </section>

        <section
          className="scene scene-globe"
          data-section-dark=""
          ref={(node) => {
            scenes.current[7] = node
          }}
          aria-label={copy.officesLabel}
        >
          <div className="scene-sticky globe-sticky">
            <div className="globe-copy">
              <h2>{copy.officesLabel}</h2>
              <p>{copy.officesSub}</p>
            </div>
          </div>
        </section>
      </main>

      <div
        className={`field${play.reveal > 0.55 ? ' is-ready' : ''}`}
        ref={field}
        style={{ opacity: play.reveal }}
        aria-hidden={play.reveal < 0.5}
      >
        {REGIONS.map((region, index) => {
          const office = copy.offices[index]
          const [city, category, year] = (office?.kicker ?? '').split(' · ')
          return (
            <article
              key={region.id}
              className="card"
              data-region={region.id}
              role="button"
              tabIndex={play.armed ? 0 : -1}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (office?.caseId) setOpenCaseId(office.caseId)
              }}
              onKeyDown={(event) => {
                if ((event.key === 'Enter' || event.key === ' ') && office?.caseId) {
                  event.preventDefault()
                  setOpenCaseId(office.caseId)
                }
              }}
            >
              <i className="dot" />
              <p className="card__meta">
                <span>{city}</span>
                <span>
                  {category}
                  {year ? ` · ${year}` : ''}
                </span>
              </p>
              <h2>{office?.title}</h2>
              <p className="body">{office?.text}</p>
            </article>
          )
        })}
      </div>

      <ProjectDialog
        caseId={openCaseId}
        onClose={() => setOpenCaseId(null)}
        onSelectCase={setOpenCaseId}
        onLocateGlobe={handleLocateGlobe}
      />

      <p className="sr-only">{copy.assist}</p>
      <Loader />
    </>
  )
}
