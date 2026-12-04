import { calcBMI, classifyBMI, formatWeight } from '../lib/bmi.js'

export default function Stats({ records, profile }) {
  const sorted = [...records].sort((a, b) => a.record_date.localeCompare(b.record_date))
  const latest = sorted.length ? sorted[sorted.length - 1] : null
  const previous = sorted.length >= 2 ? sorted[sorted.length - 2] : null

  const weights = records.map((r) => Number(r.weight_kg))
  const current = latest ? Number(latest.weight_kg) : null
  const change = current != null && previous ? current - Number(previous.weight_kg) : null

  const bmi = calcBMI(current, profile.height_cm)
  const bmiClass = classifyBMI(bmi)

  const min = weights.length ? Math.min(...weights) : null
  const max = weights.length ? Math.max(...weights) : null
  const avg = weights.length ? weights.reduce((s, v) => s + v, 0) / weights.length : null

  return (
    <div className="stats">
      <div className="stat hero stat-duo">
        <div className="duo-cell">
          <span className="stat-label">当前体重</span>
          <span className="stat-value">
            {formatWeight(current)}
            <small> kg</small>
          </span>
          {change != null && (
            <div>
              <span className={'delta ' + (change > 0 ? 'up' : change < 0 ? 'down' : 'flat')}>
                {change > 0 ? '▲' : change < 0 ? '▼' : '—'} {Math.abs(change).toFixed(1)} kg
              </span>
              <span className="muted"> · 较上次</span>
            </div>
          )}
        </div>

        <div className="duo-divider" />

        <div className="duo-cell">
          <div className="stat-label-row">
            <span className="stat-label">BMI</span>
            <span className="badge" style={{ color: bmiClass.color, borderColor: bmiClass.color }}>
              {bmiClass.label}
            </span>
          </div>
          <span className="stat-value">{bmi != null ? bmi.toFixed(1) : '—'}</span>
        </div>
      </div>

      <div className="stat-grid">
        <div className="mini">
          <span className="stat-label">最低</span>
          <b>{formatWeight(min)}</b>
        </div>
        <div className="mini">
          <span className="stat-label">最高</span>
          <b>{formatWeight(max)}</b>
        </div>
        <div className="mini">
          <span className="stat-label">平均</span>
          <b>{formatWeight(avg)}</b>
        </div>
        <div className="mini">
          <span className="stat-label">记录数</span>
          <b>{records.length}</b>
        </div>
      </div>
    </div>
  )
}
