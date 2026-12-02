const destinationArtwork = [
  ['도쿄 · 다낭', 'NRT ↔ DAD', 'mountain'],
  ['도쿄 · 뉴욕', 'NRT ↔ JFK', 'city'],
  ['도쿄 · 방콕', 'NRT ↔ BKK', 'temple'],
  ['인기 여행지', '다음 목적지를 골라보세요', 'flight'],
  ['도시와 휴양지', '거리부터 해변까지', 'coast'],
  ['다음 목적지', '여행지를 선택해 보세요', 'flight'],
  ['아시아 · 미국', '가까운 곳부터 먼 곳까지', 'city'],
  ['도쿄 · 다낭', '도시 여행부터 휴양까지', 'coast'],
  ['새로운 풍경', '여행지를 선택해 보세요', 'mountain'],
]

export default function DestinationCardArt({ index }) {
  const [name, route, kind] = destinationArtwork[index]
  return <div className="destination-card-art" aria-hidden="true">
    <span className="destination-card-index">{String(index + 1).padStart(2, '0')}</span>
    <strong className="destination-card-name">{name}</strong>
    <svg viewBox="0 0 200 160" fill="none">
      <circle cx="126" cy="57" r="43" fill="var(--destination-sun)" />
      {kind === 'mountain' && <>
        <path d="m12 133 68-98 68 98z" fill="var(--destination-land)" />
        <path d="m53 74 27-39 28 40-20-8-10 10-10-10z" fill="#fffaf1" />
        <path d="m105 133 30-47 44 47z" fill="var(--destination-ink)" opacity=".38" />
        <path d="M14 143h165M33 151h126" stroke="var(--destination-ink)" strokeOpacity=".35" strokeWidth="1.5" strokeLinecap="round" />
      </>}
      {kind === 'city' && <>
        <path d="M22 133V81h27v52M54 133V59h26v74M85 133V39h24v94M115 133V73h31v60M151 133V92h25v41" fill="var(--destination-land)" stroke="var(--destination-ink)" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M97 39V18M90 28h14M28 93h14m-14 9h14m19-31h12m-12 10h12m19-30h10m-10 11h10m19 24h18m-18 11h18M14 139h170" stroke="var(--destination-ink)" strokeWidth="1.5" strokeLinecap="round" />
      </>}
      {kind === 'temple' && <>
        <path d="M43 133V97h111v36M35 98h127L99 65zM57 74h85L99 41zM76 47h47L99 23z" fill="var(--destination-land)" stroke="var(--destination-ink)" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M99 23V9M64 101v32M87 101v32M111 101v32M135 101v32M26 140h145M35 148h127" stroke="var(--destination-ink)" strokeWidth="1.5" strokeLinecap="round" />
      </>}
      {kind === 'coast' && <>
        <path d="M18 130q53-37 110-6t61 0v25H18z" fill="var(--destination-land)" />
        <path d="M27 137q33-14 63-2t67 0M45 147q28-10 56 0" stroke="var(--destination-ink)" strokeOpacity=".4" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M119 127q13-33 9-67M128 61q-29-24-44-7 24-1 44 7Zm0 0q23-26 43-9-24-3-43 9Zm0 0q-2-30 17-35-10 19-17 35Z" fill="var(--destination-ink)" stroke="var(--destination-ink)" strokeWidth="1.5" strokeLinejoin="round" />
      </>}
      {kind === 'flight' && <>
        <path d="M29 125c-23-39 28-78 69-56s77 1 69-35" stroke="var(--destination-ink)" strokeWidth="1.5" strokeDasharray="4 5" strokeLinecap="round" />
        <circle cx="29" cy="125" r="7" fill="#fffaf1" stroke="var(--destination-ink)" strokeWidth="2" />
        <circle cx="167" cy="34" r="7" fill="var(--destination-ink)" />
        <path d="m98 81 12-42 7-4 3 42 28 17 2 8-32-7-8 21-5 2-1-25-29-16 2-6z" fill="var(--destination-land)" stroke="var(--destination-ink)" strokeWidth="1.5" strokeLinejoin="round" transform="rotate(36 114 80)" />
      </>}
    </svg>
    <span className="destination-card-route">{route}</span>
  </div>
}