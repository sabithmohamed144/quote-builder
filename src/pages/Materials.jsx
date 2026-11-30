import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

const blank = { name: '', category: '', unit: '', wholesale_price: '', margin_pct: '', gst_rate: '' }

export default function Materials({ profile }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(null) // null = closed, object = add or edit
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    const { data, error } = await supabase
      .from('materials')
      .select('*')
      .eq('is_active', true)
      .order('category')
      .order('name')
    if (error) setError(error.message)
    else {
      setError('')
      setRows(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))
  }, [rows, search])

  // Live preview only. The saved retail price is always calculated by the database.
  const preview =
    form && form.wholesale_price !== ''
      ? Math.round(Number(form.wholesale_price) * (1 + Number(form.margin_pct || 0) / 100) * 100) / 100
      : null

  function openEdit(r) {
    setForm({
      id: r.id,
      name: r.name,
      category: r.category,
      unit: r.unit,
      wholesale_price: String(r.wholesale_price),
      margin_pct: String(r.margin_pct),
      gst_rate: String(r.gst_rate),
    })
  }

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const values = {
      name: form.name.trim(),
      category: form.category.trim(),
      unit: form.unit.trim(),
      wholesale_price: Number(form.wholesale_price),
      margin_pct: Number(form.margin_pct || 0),
      gst_rate: Number(form.gst_rate || 0),
    }
    const { error } = form.id
      ? await supabase.from('materials').update(values).eq('id', form.id)
      : await supabase.from('materials').insert({ ...values, company_id: profile.company_id })
    setSaving(false)
    if (error) {
      setError(error.message)
      return
    }
    setForm(null)
    load()
  }

  async function remove(r) {
    if (!window.confirm('Remove ' + r.name + ' from the rate card? Existing quotes keep their rates.')) return
    const { error } = await supabase.from('materials').update({ is_active: false }).eq('id', r.id)
    if (error) setError(error.message)
    else load()
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Materials and rates</h1>
          <p className="muted">Wholesale price, margin and GST for everything you quote.</p>
        </div>
        <button className="btn primary" onClick={() => setForm({ ...blank })}>Add material</button>
      </div>

      {error && <p className="error banner">{error}</p>}

      {form && (
        <form className="card form-card" onSubmit={save}>
          <h2>{form.id ? 'Edit material' : 'Add material'}</h2>
          <div className="grid">
            <label>
              Name
              <input required value={form.name} onChange={(e) => setField('name', e.target.value)} />
            </label>
            <label>
              Category
              <input required value={form.category} onChange={(e) => setField('category', e.target.value)} />
            </label>
            <label>
              Unit
              <input
                required
                placeholder="bag, kg, cu ft"
                value={form.unit}
                onChange={(e) => setField('unit', e.target.value)}
              />
            </label>
            <label>
              Wholesale price (₹)
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.wholesale_price}
                onChange={(e) => setField('wholesale_price', e.target.value)}
              />
            </label>
            <label>
              Margin (%)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.margin_pct}
                onChange={(e) => setField('margin_pct', e.target.value)}
              />
            </label>
            <label>
              GST (%)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.gst_rate}
                onChange={(e) => setField('gst_rate', e.target.value)}
              />
            </label>
          </div>
          <p className="muted">
            {preview !== null ? 'Retail price will be about ' + inr.format(preview) + '.' : 'Enter a wholesale price to see the retail price.'}
          </p>
          <div className="actions">
            <button className="btn primary" disabled={saving}>{saving ? 'Saving...' : 'Save material'}</button>
            <button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="card table-card">
        <div className="table-tools">
          <input
            className="search"
            placeholder="Search by name or category"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="empty">Loading materials...</p>
        ) : shown.length === 0 ? (
          <p className="empty">
            {rows.length === 0
              ? 'No materials yet. Add your first one to start quoting.'
              : 'Nothing matches that search.'}
          </p>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Category</th>
                  <th>Unit</th>
                  <th className="num">Wholesale</th>
                  <th className="num">Margin</th>
                  <th className="num">Retail</th>
                  <th className="num">GST</th>
                  <th>Updated</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{r.category}</td>
                    <td>{r.unit}</td>
                    <td className="num mono">{inr.format(r.wholesale_price)}</td>
                    <td className="num mono">{r.margin_pct}%</td>
                    <td className="num mono">{inr.format(r.retail_price)}</td>
                    <td className="num mono">{r.gst_rate}%</td>
                    <td>{new Date(r.price_updated_at).toLocaleDateString('en-IN')}</td>
                    <td className="row-actions">
                      <button className="link-btn" onClick={() => openEdit(r)}>Edit</button>
                      <button className="link-btn danger" onClick={() => remove(r)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
