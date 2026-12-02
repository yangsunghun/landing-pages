import { useEffect, useRef } from 'react'
import ActivityIcon from './activity-icon.jsx'

export default function JourneyVisual({ variant }) {
  const cardRef = useRef(null)

  useEffect(() => {
    if (variant !== 'chat' || !cardRef.current) return
    const card = cardRef.current
    const layers = []
    for (let layer = card.parentElement; layer && !layer.classList.contains('spot-bg') && !layer.classList.contains('showcase-bg'); layer = layer.parentElement) {
      layers.push(layer)
    }
    function keepReadable() {
      const rotation = layers.reduce((angle, layer) => {
        const matrix = new DOMMatrixReadOnly(getComputedStyle(layer).transform)
        return angle + Math.atan2(matrix.b, matrix.a)
      }, 0)
      card.style.transform = 'rotate(' + (-rotation * 180 / Math.PI) + 'deg)'
    }
    const observer = new MutationObserver(keepReadable)
    for (const layer of layers) observer.observe(layer, { attributes: true, attributeFilter: ['style'] })
    keepReadable()
    return () => {
      observer.disconnect()
    }
  }, [variant])

  if (variant === 'map') return (
    <div className="journey-map" aria-hidden="true">
      <div className="journey-map-grid" />
      <svg className="journey-route" viewBox="0 0 400 400" fill="none">
        <path className="journey-street" d="M-20 95h170l90 90h180M70-20v165l110 110v165M-20 300h150l100-100h190M300-20v130l-90 90v220" />
        <path className="journey-route-line" d="M112 280v-95h105v-68h72" />
        <circle cx="112" cy="280" r="11" fill="#f9f5ec" stroke="#173f35" strokeWidth="4" />
        <circle cx="289" cy="117" r="18" fill="#ec9a60" />
        <circle cx="289" cy="117" r="6" fill="#fffaf1" />
      </svg>
      <div className="journey-map-caption"><ActivityIcon activity="map" /><span>오늘의 목적지<strong>가고 싶은 곳으로</strong></span><b>↗</b></div>
      <span className="journey-location">내 위치</span>
    </div>
  )
  return (
    <div ref={cardRef} className="journey-chat" aria-hidden="true">
      <div className="journey-chat-header"><span className="journey-avatar"><ActivityIcon activity="message" /></span><span>여행 소식<small>가족과 친구에게</small></span><i /></div>
      <div className="journey-chat-bubble">잘 도착했어?<span>방금 전</span></div>
      <div className="journey-chat-bubble sent">응, 이제 여행 시작!<span>전송됨</span></div>
      <div className="journey-chat-photo"><svg viewBox="0 0 240 130" fill="none"><circle cx="178" cy="35" r="17" fill="#f2bc91"/><path d="M0 130 72 36l66 94M93 130l64-73 83 73" fill="#527b68"/><path d="m45 71 27-35 25 36-26-12z" fill="#f7f3ea"/></svg><span><ActivityIcon activity="camera" />지금 이 풍경도 함께</span></div>
    </div>
  )
}
