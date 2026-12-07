import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

function today() {
  return new Date().toISOString().slice(0, 10)
}

export default function RecordForm({ userId, onChanged }) {
  const [date, setDate] = useState(today())
  const [weight, setWeight] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setMsg('')
    setBusy(true)
    const { error } = await supabase.from('weight_records').upsert(
      { user_id: userId, record_date: date, weight_kg: Number(weight), note: note || null },
      { onConflict: 'user_id,record_date' },
    )
    setBusy(false)
    if (error) {
      setMsg('保存失败：' + error.message)
      return
    }
    setMsg('已保存 ✓')
    setWeight('')
    setNote('')
    onChanged()
  }

  return (
    <section className="card">
      <h2>记录体重</h2>
      <form className="record-form" onSubmit={handleSubmit}>
        <div className="field">
          <label>日期</label>
          <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className="field">
          <label>体重 (kg)</label>
          <input
            type="number"
            step="0.01"
            min="20"
            max="300"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="60.55"
            required
          />
        </div>
        <div className="field grow">
          <label>备注（可选）</label>
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="比如：今天吃多了…" />
        </div>
        <div className="field actions">
          <button className="btn primary" disabled={busy}>
            保存
          </button>
        </div>
      </form>
      {msg && <p className="msg notice">{msg}</p>}
      <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>
        同一天再次保存会覆盖当天的记录。
      </p>
    </section>
  )
}
