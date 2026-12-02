import { useEffect, useRef } from 'react'
import ActivityIcon from './activity-icon.jsx'
import JourneyVisual from './journey-visual.jsx'

export default function JourneyShowcase() {
  const sectionRef = useRef(null)
  useEffect(() => {
    const section = sectionRef.current
    const original = document.getElementById('places')
    function syncEntry() { section.hidden = original.style.display === 'none' }
    const entryObserver = new MutationObserver(syncEntry)
    entryObserver.observe(original, { attributes: true, attributeFilter: ['style'] })
    syncEntry()
    let frame
    let visible = false
    const smooth = (value) => { const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t) }
    function render() {
      frame = undefined
      if (!visible) return
      const rect = section.getBoundingClientRect()
      const p = Math.max(0, Math.min(1, (-rect.top + innerHeight * .2) / rect.height))
      const stage = p / .7 * 4
      const values = {
        '--showcase-map': 1 - smooth((stage - 2.8) / .4),
        '--showcase-chat': smooth((stage - .65) / .35) * (1 - smooth((stage - 2.8) / .4)),
        '--showcase-orbit': smooth((stage - 1.55) / .4) * (1 - smooth((stage - 2.8) / .4)),
        '--showcase-signal': smooth((stage - 2.8) / .4) * (1 - smooth((p - .77) / .13)),
        '--showcase-angle': p * 100 + 'deg',
      }
      for (const [name, value] of Object.entries(values)) section.style.setProperty(name, value)
    }
    function schedule() { if (visible && frame === undefined) frame = requestAnimationFrame(render) }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) schedule() })
    observer.observe(section)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => { entryObserver.disconnect(); observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule) }
  }, [])

  return (
    <div ref={sectionRef} id="journey-use"   className={"journey-showcase"}>
      <div className={"showcase-bg"}>
        <div className={"showcase-ill-shootingstar-wrapper"}>
          <div  className={"showcase-ill ill4"}>
            <span className="journey-connect-token"><ActivityIcon activity="tethering" /></span>
            <div  className={"showcase-ill-shootingstar"}>
              <span className="journey-signal-token"><ActivityIcon activity="device" /></span>
            </div>
            <div className={"showcase-shootingstar-core"} />
          </div>
        </div>
        <div  className={"showcase-ill-wrapper"}>
          <div className={"showcase-ill ill1"}>
            <JourneyVisual variant="map" />
          </div>
          <div  className={"showcase-ill ill2"}>
            <JourneyVisual variant="chat" />
          </div>
          <div  className={"showcase-ill ill3"}>
            <div className={"showcase-ill-circles-wrapper cw1"}>
              <div  className={"showcase-ill-circle c1"}>
                <div  className={"showcase-ill-compl-wrapper cw1"}>
                  <div className={"showcase-compl-1"} />
                  <div className={"showcase-compl-2"} />
                  <div  className={"showcase-compl-3"}>
                    <span className="journey-orbit-token"><ActivityIcon activity="camera" /></span>
                  </div>
                </div>
              </div>
              <div  className={"showcase-ill-circle c2"} />
              <div  className={"showcase-ill-circle c3"} />
              <div  className={"showcase-ill-circle c4"} />
            </div>
            <div className={"showcase-ill-circles-wrapper sw2"}>
              <div  className={"showcase-ill-circle c5"} />
              <div  className={"showcase-ill-circle c6"}>
                <div  className={"showcase-ill-compl-wrapper cw3"}>
                  <span className="journey-orbit-token"><ActivityIcon activity="tethering" /></span>
                </div>
              </div>
              <div  className={"showcase-ill-circle c7"}>
                <div  className={"showcase-ill-compl-wrapper cw4"}>
                  <span className="journey-orbit-token"><ActivityIcon activity="message" /></span>
                </div>
              </div>
              <div  className={"showcase-ill-circle c8"}>
                <div  className={"showcase-ill-compl-wrapper cw2"}>
                  <span className="journey-orbit-token"><ActivityIcon activity="map" /></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={"showcase-content-wrapper webis"}>
        <div className={"showcase-content-col lmtr-narrow"}>
          <div  className={"cue-showcase-main"} />
          <div  className={"cue-showcase-global"} />
          <div  className={"cue-showcase-connected"} />
          <div  className={"cue-showcase-complex"} />
          <div  className={"cue-showcase-uncomplicated"} />
          <div className={"showcase-content-section wcs1"}>
            <div className="journey-eyebrow">01 · 길 찾기</div>
            <div className={"p-huge p-bold"}>{"여행 중에도"}</div>
            <h2 className={"h-huge p-bold mb-0"}>처음 가는 곳도<br /><span>지도로 찾아가요.</span></h2>
            <p className="journey-description">숙소까지 가는 길이나 근처 식당을 지도에서 찾아보세요.</p>
          </div>
          <div className={"showcase-content-section wcs1"}>
            <div className="journey-eyebrow">02 · 연락하기</div>
            <div className={"p-huge p-bold"}>{"여행 중에도"}</div>
            <h2 className={"h-huge p-bold mb-0"}>여행 소식도<br /><span>바로 전해요.</span></h2>
            <p className="journey-description">가족이나 친구에게 잘 도착했다고 연락해 보세요.</p>
          </div>
          <div className={"showcase-content-section wcs1"}>
            <div className="journey-eyebrow">03 · 기록하기</div>
            <div className={"p-huge p-bold"}>{"여행 중에도"}</div>
            <h2 className={"h-huge p-bold mb-0"}>오늘 찍은 사진도<br /><span>바로 보내요.</span></h2>
            <p className="journey-description">찍은 사진을 보내거나 SNS에 올려보세요.</p>
          </div>
          <div className={"showcase-content-section wcs1"}>
            <div className="journey-eyebrow">04 · 현지 연결</div>
            <div className={"p-huge p-bold"}>{"도착하는 순간부터"}</div>
            <h2 className={"h-huge p-bold mb-0"}>현지에 도착하면<br /><span>데이터를 켜세요.</span></h2>
            <p className="journey-description">미리 설치한 eSIM을 켜고, 데이터 회선을 여행용으로 바꾸세요.</p>
          </div>
        </div>
      </div>
      <div className={"showcase-content-wrapper urready"}>
        <div className={"showcase-content-col"}>
          <div className={"showcase-urready-section"}>
            <div className={"p-huge p-bold"}><span className="journey-ending-label">출국 전 확인할 것</span>여행 데이터는,<br /><span className="journey-ending-accent">출국 전에 준비하세요.</span></div>
          </div>
          <div className={"showcase-urready-section global"}>
            <div   className={"h-huge p-bold mb-0"}>어디로<br /><span className="journey-ending-accent">떠나시나요?</span></div>
          </div>
          <div className={"showcase-urready-section"}>
            <div className={"showcase-globe-wrapper"}>
              <div className={"showcase-globe"} aria-hidden="true"><div className="journey-destination-board"><span>다음 여행지</span><div><b>NRT</b><i>→</i><strong>도쿄</strong></div><div><b>BKK</b><i>→</i><strong>방콕</strong></div><div><b>DAD</b><i>→</i><strong>다낭</strong></div><small>여행지와 일정에 맞춰 골라보세요.</small></div></div>
            </div>
          </div>
        </div>
      </div>
      <div className={"showcase-bg-gradient"} />
    </div>
  )
}

