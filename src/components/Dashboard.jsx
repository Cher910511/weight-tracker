import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase.js'
import Stats from './Stats.jsx'
import WeightChart from './WeightChart.jsx'
import RecordForm from './RecordForm.jsx'
import RecordsList from './RecordsList.jsx'
import ThemeSwitcher from './ThemeSwitcher.jsx'
import BmiScale from './BmiScale.jsx'
import { calcBMI } from '../lib/bmi.js'

export default function Dashboard({ session, profile, onProfileChange }) {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadRecords = useCallback(async () => {
    const { data, error } = await supabase
      .from('weight_records')
      .select('*')
      .eq('user_id', session.user.id)
      .order('record_date', { ascending: true })
    if (error) setError(error.message)
    else setRecords(data || [])
    setLoading(false)
  }, [session.user.id])

  // 当前体重 → BMI（给体型鉴定器用）
  const latestWeight = records.length ? Number(records[records.length - 1].weight_kg) : null
  const bmi = calcBMI(latestWeight, profile.height_cm)

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>⚖️ 体重记录</h1>
          <p className="muted">你好，{profile.nickname || '朋友'}</p>
        </div>
        <div className="topbar-actions">
          <ThemeSwitcher />
          <button className="btn ghost" onClick={handleLogout}>
            退出
          </button>
        </div>
      </header>

      {error && <p className="msg error">{error}</p>}

      <BmiScale bmi={bmi} />

      <Stats records={records} profile={profile} />

      <section className="card">
        <h2>体重趋势</h2>
        {loading ? (
          <p className="muted">加载中…</p>
        ) : records.length === 0 ? (
          <p className="muted">还没有记录，先在下面记一笔吧 👇</p>
        ) : (
          <WeightChart records={records} targetWeight={profile.target_weight} />
        )}
      </section>

      <RecordForm userId={session.user.id} onChanged={loadRecords} />
      <RecordsList userId={session.user.id} records={records} onChanged={loadRecords} />
    </div>
  )
}
