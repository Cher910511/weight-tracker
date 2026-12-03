import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase.js'
import Auth from './components/Auth.jsx'
import ProfileSetup from './components/ProfileSetup.jsx'
import Dashboard from './components/Dashboard.jsx'

export default function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [booted, setBooted] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setBooted(true)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (!session) setProfile(null)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return
    let active = true
    supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (active && !error) setProfile(data)
      })
    return () => {
      active = false
    }
  }, [session])

  if (!booted) {
    return (
      <div className="screen center">
        <p className="muted">加载中…</p>
      </div>
    )
  }

  if (!session) {
    return <Auth />
  }

  if (!profile || !profile.height_cm) {
    return <ProfileSetup session={session} profile={profile} onSaved={setProfile} />
  }

  return <Dashboard session={session} profile={profile} onProfileChange={setProfile} />
}
