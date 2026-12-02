const runtimePath = '/assets/'
let ixReady

function loadScript(file) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = runtimePath + file
    script.onload = resolve
    script.onerror = () => reject(new Error('Unable to load ' + file))
    document.body.append(script)
  })
}

export function startAnimations() {
  ixReady ??= loadScript('jquery-3.5.1.min.js')
    .then(() => loadScript('ix2.min.js'))
  return ixReady
}

function attachUsageCounter(signal) {
  const counter = document.getElementById('percent-users')
  const choices = [...document.querySelectorAll('.btn-wrapper-disabler')]
  const activityData = [1.5, 2.5, 5, 1]
  let total = 1
  let displayed = total
  let frame

  for (const [index, choice] of choices.entries()) {
    choice.addEventListener('click', () => {
      if (choice.classList.contains('inactive')) return
      choice.classList.add('inactive')
      total += activityData[index]
      const from = displayed
      const start = performance.now()

      function update(time) {
        const progress = Math.min((time - start) / 600, 1)
        displayed = from + (total - from) * progress
        counter.textContent = Number(displayed.toFixed(1)).toLocaleString('ko-KR') + ' GB'
        if (progress < 1) frame = requestAnimationFrame(update)
      }

      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }, { signal })
  }

  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true })
}

function attachKeyboardControls(signal) {
  const controls = {
    '.video-btn-1': '출국 전 eSIM 설치 안내',
    '.video-btn-2': '현지 eSIM 연결 안내',
    '.cue-barrier-breaker-1': '비행기로 벽 부수기 첫 단계',
    '.cue-barrier-breaker-2': '비행기로 벽 부수기 두 번째 단계',
  }

  for (const [selector, label] of Object.entries(controls)) {
    const button = document.querySelector(selector)
    button.setAttribute('role', 'button')
    button.setAttribute('tabindex', '0')
    button.setAttribute('aria-label', label)
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      button.click()
    }, { signal })
  }
}

function attachBarrierMotion(signal) {
  const root = document.querySelector('.language-barrier-wrapper')
  const wall = root.querySelector('.barrier-darkness')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let timer
  let revealTimer
  let flight
  let flightImage
  let previousWallDisplay = wall.style.display

  function clearPending() {
    clearTimeout(timer)
    clearTimeout(revealTimer)
    flight?.cancel()
    flightImage?.remove()
    flight = undefined
    flightImage = undefined
  }

  root.querySelector('.cue-barrier-breaker-1').addEventListener('click', () => {
    root.dataset.barrierMotion = 'ready'
  }, { signal })

  root.querySelector('.cue-barrier-breaker-2').addEventListener('click', () => {
    clearPending()
    // IX2 기본 애니메이션이 좌측 이동을 시작하기 전에 비행기 이미지를 캡처.
    const image = root.querySelector('.barrier-breaker > img')
    const rect = image.getBoundingClientRect()
    flightImage = document.createElement('img')
    flightImage.src = image.currentSrc || image.src
    flightImage.alt = ''
    flightImage.setAttribute('aria-hidden', 'true')
    flightImage.className = 'barrier-flythrough'
    Object.assign(flightImage.style, {
      left: rect.left + 'px', top: rect.top + 'px',
      width: rect.width + 'px', height: rect.height + 'px',
    })
    root.append(flightImage)
    root.dataset.barrierMotion = 'charging'
    revealTimer = setTimeout(() => {
      root.dataset.barrierMotion = 'opening'
    }, reducedMotion.matches ? 0 : 530)
    const duration = reducedMotion.matches ? 140 : 1480
    flight = flightImage.animate(reducedMotion.matches
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
        { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1, offset: 0, easing: 'ease-in-out' },
        { transform: 'translate3d(-12vw,0,0) rotate(0deg)', opacity: 1, offset: .24, easing: 'cubic-bezier(.7,0,1,.5)' },
        { transform: 'translate3d(8vw,-4px,0) rotate(-1deg) scale(1.025)', opacity: 1, offset: .36, easing: 'cubic-bezier(.15,.65,.25,1)' },
        { transform: 'translate3d(' + (innerWidth - rect.left + rect.width * .1) + 'px,-30px,0) rotate(-3deg)', opacity: 1, offset: 1 },
      ], { duration, fill: 'forwards' })
    timer = setTimeout(() => {
      flightImage?.remove()
      flightImage = undefined
      flight = undefined
      root.dataset.barrierMotion = 'complete'
    }, duration + (reducedMotion.matches ? 20 : 80))
  }, { signal, capture: true })

  const observer = new MutationObserver(() => {
    const display = wall.style.display
    const wallReappeared = previousWallDisplay === 'none' && display !== 'none'
    previousWallDisplay = display
    if (wallReappeared) {
      clearPending()
      delete root.dataset.barrierMotion
    }
  })
  observer.observe(wall, { attributes: true, attributeFilter: ['style'] })
  signal.addEventListener('abort', () => {
    clearPending()
    observer.disconnect()
    delete root.dataset.barrierMotion
  }, { once: true })
}

export function attachDemos() {
  const controller = new AbortController()
  attachUsageCounter(controller.signal)
  attachKeyboardControls(controller.signal)
  attachBarrierMotion(controller.signal)
  return () => controller.abort()
}
