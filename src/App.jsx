import { useEffect, useState } from 'react'
import { supabase, isConfigured } from './supabase'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Materials from './pages/Materials'
import Placeholder from './pages/Placeholder'

const NAV = ['Quotes', 'Clients', 'Materials', 'Settings']

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = still loading
  const [profile, setProfile] = useState(undefined) // undefined = loading, null = no company yet
  const [loadError, setLoadError] = useState('')
  const [page, setPage] = useState('Materials')

  useEffect(() => {
    if (!isConfigured) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  async function loadProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, company_id, full_name, role, companies(name)')
      .eq('id', userId)
      .maybeSingle()
    if (error) {
      setLoadError(error.message)
      return
    }
    setLoadError('')
    setProfile(data) // null when the user has not created a company yet
  }

  useEffect(() => {
    if (session) loadProfile(session.user.id)
    else setProfile(undefined)
  }, [session])

  if (!isConfigured) {
    return (
      <div className="center-screen">
        <div className="card narrow">
          <h1>Connection details missing</h1>
          <p>
            Copy <code>.env.example</code> to <code>.env</code>, add your Supabase project URL and
            publishable key, then restart the dev server.
          </p>
        </div>
      </div>
    )
  }

  if (session === undefined) return <div className="center-screen">Loading...</div>
  if (!session) return <Login />
  if (loadError) {
    return (
      <div className="center-screen">
        <div className="card narrow">
          <h1>Could not load your account</h1>
          <p className="error">{loadError}</p>
          <button className="btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </div>
    )
  }
  if (profile === undefined) return <div className="center-screen">Loading...</div>
  if (profile === null) return <Onboarding onDone={() => loadProfile(session.user.id)} />

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">MH</div>
          <div>
            <div className="brand-name">Media Hive Solutions</div>
            <div className="brand-sub">Quote Builder</div>
          </div>
        </div>
        <nav>
          {NAV.map((item) => (
            <button
              key={item}
              className={'nav-item' + (page === item ? ' active' : '')}
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="who">{profile.full_name}</div>
          <div className="who-sub">{profile.companies?.name}</div>
          <button className="link-btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </aside>
      <main className="main">
        {page === 'Materials' ? (
          <Materials profile={profile} />
        ) : (
          <Placeholder title={page} />
        )}
      </main>
    </div>
  )
}
