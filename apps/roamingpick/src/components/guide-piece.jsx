import ActivityIcon from './activity-icon.jsx'

export default function GuidePiece({ icon, label, value, variant = 'chip' }) {
  return (
    <div className={`guide-piece guide-piece--${variant}`}>
      <ActivityIcon activity={icon} />
      {label && <span>{label}</span>}
      {value && <strong>{value}</strong>}
      {variant === 'panel' && <div className="guide-panel-lines" aria-hidden="true"><i /><i /><i /></div>}
    </div>
  )
}
