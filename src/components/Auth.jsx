import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import ThemeSwitcher from './ThemeSwitcher.jsx'

// 用户名 → 内部虚拟邮箱。Supabase 只认邮箱，我们用虚拟邮箱做登录标识（用户看不到、也无需关心）。
function usernameToEmail(username) {
  return `${username.trim().toLowerCase()}@weight.app`
}

// 把 Supabase 的英文报错换成中文，友好一点
function friendly(msg) {
  if (/invalid login/i.test(msg)) return '用户名或密码错误'
  if (/already registered|already exists/i.test(msg)) return '这个用户名已经被注册了'
  if (/password/i.test(msg)) return '密码不符合要求（至少 6 位）'
  return msg
}

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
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
      const email = usernameToEmail(username)
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.session) {
          const { error: perr } = await supabase.from('profiles').upsert({
            id: data.user.id,
            nickname: username.trim(),
            height_cm: height ? Number(height) : null,
          })
          if (perr) throw perr
        } else {
          setNotice('注册成功！请稍等片刻后直接登录。')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (err) {
      setError(friendly(err.message))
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
          <label>用户名（英文 / 数字 / 下划线）</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="比如：cher"
            pattern="[A-Za-z0-9_]+"
            title="只能用英文字母、数字、下划线"
            autoComplete="username"
            required
          />

          {mode === 'signup' && (
            <>
              <label>身高 (cm)</label>
              <input
                type="number"
                step="0.1"
                min="80"
                max="250"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="比如：154"
                required
              />
            </>
          )}

          <label>密码</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="至少 6 位"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={6}
          />

          {error && <p className="msg error">{error}</p>}
          {notice && <p className="msg notice">{notice}</p>}

          <button className="btn primary" disabled={busy}>
            {busy ? '请稍候…' : mode === 'login' ? '登录' : '注册并开始'}
          </button>
        </form>

        <div className="center" style={{ marginTop: 16 }}>
          <ThemeSwitcher />
        </div>
      </div>
    </div>
  )
}
