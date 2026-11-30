import { useState } from 'react'
import { supabase } from '../supabase'

export default function Onboarding({ onDone }) {
  const [company, setCompany] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.rpc('create_company', {
      p_company_name: company.trim(),
      p_full_name: name.trim(),
    })
    setBusy(false)
    if (error) setError(error.message)
    else onDone()
  }

  return (
    <div className="center-screen">
      <form className="card narrow" onSubmit={submit}>
        <h1>Set up your company</h1>
        <p className="muted">You will be the owner. You can add your logo and GSTIN later in Settings.</p>
        <label>
          Company name
          <input required value={company} onChange={(e) => setCompany(e.target.value)} />
        </label>
        <label>
          Your name
          <input required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn primary" disabled={busy}>
          {busy ? 'Creating...' : 'Create company'}
        </button>
        <button type="button" className="link-btn" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </form>
    </div>
  )
}
