import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [height, setHeight] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  function switchMode(m) {
    setMode(m)
    setError('')
    setNotice('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.session) {
          // 邮箱确认已关闭时，注册即登录，直接写入档案
          const { error: perr } = await supabase.from('profiles').upsert({
            id: data.user.id,
            nickname: nickname || email.split('@')[0],
            height_cm: height ? Number(height) : null,
          })
          if (perr) throw perr
        } else {
          setNotice('注册成功！请到邮箱点击确认链接，然后回来登录。')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="screen">
      <div className="card auth-card">
        <h1 className="brand">⚖️ 体重记录</h1>
        <p className="muted subtitle">和朋友一起，记录每一天的体重</p>

        <div className="tabs">
          <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => switchMode('login')}>
            登录
          </button>
          <button className={mode === 'signup' ? 'tab active' : 'tab'} onClick={() => switchMode('signup')}>
            注册
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <label>昵称</label>
              <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="比如：小明" />
              <label>身高 (cm)</label>
              <input
                type="number"
                step="0.1"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="比如：170"
                required
              />
            </>
          )}
          <label>邮箱</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          <label>密码</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="至少 6 位"
            required
            minLength={6}
          />

          {error && <p className="msg error">{error}</p>}
          {notice && <p className="msg notice">{notice}</p>}

          <button className="btn primary" disabled={busy}>
            {busy ? '请稍候…' : mode === 'login' ? '登录' : '注册并开始'}
          </button>
        </form>
      </div>
    </div>
  )
}
