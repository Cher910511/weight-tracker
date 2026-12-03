import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function ProfileSetup({ session, profile, onSaved }) {
  const [nickname, setNickname] = useState(profile?.nickname || '')
  const [height, setHeight] = useState(profile?.height_cm || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .upsert({ id: session.user.id, nickname: nickname || '我', height_cm: Number(height) })
        .select()
        .single()
      if (error) throw error
      onSaved(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  return (
    <div className="screen">
      <div className="card auth-card">
        <h1>完善资料</h1>
        <p className="muted subtitle">先填一下身高，才能帮你算 BMI</p>
        <form onSubmit={handleSubmit}>
          <label>昵称</label>
          <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="你的昵称" />
          <label>身高 (cm)</label>
          <input
            type="number"
            step="0.1"
            min="80"
            max="250"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            placeholder="170"
            required
          />
          {error && <p className="msg error">{error}</p>}
          <button className="btn primary" disabled={busy}>
            {busy ? '保存中…' : '保存'}
          </button>
          <button type="button" className="btn ghost" onClick={handleLogout}>
            退出登录
          </button>
        </form>
      </div>
    </div>
  )
}
