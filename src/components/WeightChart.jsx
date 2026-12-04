import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'

function yDomain(data) {
  if (!data.length) return [0, 100]
  const ws = data.map((d) => d.weight)
  const min = Math.min(...ws)
  const max = Math.max(...ws)
  if (min === max) return [min - 1, max + 1]
  const pad = Math.max((max - min) * 0.25, 0.5)
  return [Math.max(0, min - pad), max + pad]
}

export default function WeightChart({ records, targetWeight }) {
  const data = records
    .map((r) => ({ date: r.record_date, weight: Number(r.weight_kg) }))
    .sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="chart" style={{ width: '100%', height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, bottom: 0, left: -12 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="date"
            tickFormatter={(d) => d.slice(5)}
            stroke="var(--ink-muted)"
            fontSize={12}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)' }}
          />
          <YAxis
            domain={yDomain(data)}
            stroke="var(--ink-muted)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={46}
            tickFormatter={(v) => v.toFixed(1)}
          />
          <Tooltip
            formatter={(value) => [`${Number(value).toFixed(1)} kg`, '体重']}
            labelFormatter={(label) => `日期 ${label}`}
            contentStyle={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              color: 'var(--ink)',
            }}
            labelStyle={{ color: 'var(--ink-secondary)' }}
            itemStyle={{ color: 'var(--ink)' }}
          />
          {targetWeight && (
            <ReferenceLine
              y={Number(targetWeight)}
              stroke="var(--ink-muted)"
              strokeDasharray="4 4"
              label={{ value: `目标 ${targetWeight}`, position: 'insideTopRight', fill: 'var(--ink-muted)', fontSize: 12 }}
            />
          )}
          <Line
            type="monotone"
            dataKey="weight"
            stroke="var(--accent)"
            strokeWidth={2}
            dot={{ r: 3, fill: 'var(--accent)', strokeWidth: 0 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
