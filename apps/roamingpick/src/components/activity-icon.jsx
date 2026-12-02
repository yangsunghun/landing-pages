const paths = {
  device: ['M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2z', 'M10 5h4M11 18h2'],
  map: ['M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3z', 'M9 3v15M15 6v15'],
  camera: ['M14.5 4l1.5 3h4a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V9a2 2 0 012-2h4l1.5-3z', 'M16 13a4 4 0 11-8 0 4 4 0 018 0z'],
  video: ['M15 10l6-4v12l-6-4', 'M4 5h9a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7a2 2 0 012-2z'],
  message: ['M21 11.5a8.5 8.5 0 01-8.5 8.5 10 10 0 01-4-.8L3 21l1.8-5.5a10 10 0 01-.8-4A8.5 8.5 0 0112.5 3H13a8.5 8.5 0 018 8v.5z', 'M8 11h8M8 14h5'],
  social: ['M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 00-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 000-7.8z'],
  tethering: ['M2 8.8a16 16 0 0120 0M5 12a11 11 0 0114 0M8.5 15.5a5.5 5.5 0 017 0', 'M12 19h.01'],
}

export default function ActivityIcon({ activity }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[activity].map((path) => <path key={path} d={path} />)}
    </svg>
  )
}
