import { supabase } from '../lib/supabase.js'

export default function RecordsList({ userId, records, onChanged }) {
  const sorted = [...records].sort((a, b) => b.record_date.localeCompare(a.record_date))

  async function handleDelete(id) {
    if (!window.confirm('确定删除这条记录吗？')) return
    await supabase.from('weight_records').delete().eq('id', id)
    onChanged()
  }

  if (!sorted.length) return null

  return (
    <section className="card">
      <h2>全部记录</h2>
      <ul className="records">
        {sorted.map((r) => (
          <li key={r.id}>
            <span className="date">{r.record_date}</span>
            <span className="weight">{Number(r.weight_kg).toFixed(1)} kg</span>
            {r.note && <span className="note">{r.note}</span>}
            <button className="icon-btn" onClick={() => handleDelete(r.id)} title="删除">
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
