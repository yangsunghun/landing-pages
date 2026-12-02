import { useEffect, useRef, useState } from 'react'

const destinations = {
  jp: { name: '일본', dailyPrice: 1400 },
  vn: { name: '베트남', dailyPrice: 1100 },
  th: { name: '태국', dailyPrice: 1200 },
  us: { name: '미국', dailyPrice: 1900 },
}
const durations = [3, 5, 7, 15]
const tiers = [
  { data: '1GB', label: '지도와 메신저', multiplier: 1 },
  { data: '2GB', label: '사진 업로드와 SNS', multiplier: 1.5 },
  { data: '3GB', label: '영상 시청과 테더링', multiplier: 2 },
]
const amount = new Intl.NumberFormat('ko-KR')

export default function PlanFinder() {
  const [destination, setDestination] = useState('jp')
  const [days, setDays] = useState(5)
  const dialog = useRef(null)

  useEffect(() => {
    function openPlanFinder(event) {
      const trigger = event.target.closest('[data-open-plans], [data-plan-country]')
      if (!trigger) return
      event.preventDefault()
      event.stopPropagation()
      const country = trigger.dataset.planCountry
      if (Object.hasOwn(destinations, country)) setDestination(country)
      dialog.current.showModal()
    }
    // Handle these links before the template's smooth-scroll click handler.
    document.addEventListener('click', openPlanFinder, true)
    return () => document.removeEventListener('click', openPlanFinder, true)
  }, [])

  return (
    <dialog ref={dialog} className="roam-plan-dialog" aria-labelledby="roam-plan-title">
      <div className="roam-plan-header">
        <h2 id="roam-plan-title">여행 eSIM 요금제 비교</h2>
        <form method="dialog"><button type="submit" className="roam-close" aria-label="요금제 비교 닫기">닫기</button></form>
      </div>
      <div className="roam-plan-filters">
        <label>목적지
          <select value={destination} onChange={(event) => setDestination(event.target.value)} autoFocus>
            {Object.entries(destinations).map(([id, { name }]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>여행 기간
          <select value={days} onChange={(event) => setDays(Number(event.target.value))}>
            {durations.map((duration) => <option key={duration} value={duration}>{duration}일</option>)}
          </select>
        </label>
      </div>
      <ul className="roam-plan-rates" aria-live="polite" aria-label="예시 요금">
        {tiers.map((tier) => (
          <li key={tier.data}>
            <div><strong>매일 {tier.data}</strong><span>{tier.label}</span></div>
            <strong>{amount.format(destinations[destination].dailyPrice * days * tier.multiplier)}원</strong>
          </li>
        ))}
      </ul>
      <p>표시된 금액은 {days}일 예시 총액입니다. 데모에서는 요금제 비교를 체험할 수 있습니다.</p>
    </dialog>
  )
}
