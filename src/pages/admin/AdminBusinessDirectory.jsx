import { useState } from 'react'
import { useStoreValue } from '../../components/admin/useStore.js'
import {
  getBusinesses,
  createBusiness,
  updateBusiness,
  deleteBusiness,
} from '../../data/store.js'

const empty = {
  category: '', name: '', telephone: '', website: '', email: '',
  service: '', contact: '', location: '', logo: '',
}

const DEFAULT_CATEGORIES = [
  'Advertising and Printing', 'Automotive', 'Education and Development',
  'Event Services', 'Financial Services', 'Food and Dining', 'Furniture Services',
  'Government Companies', 'Health and Beauty', 'Hotels and Travel', 'Import and Export',
  'IT & Technology', 'Logistics', 'Non-Governmental Organizations', 'Professional Services',
  'Real Estate Services', 'Shopping', 'Others',
]

export default function AdminBusinessDirectory() {
  const [businesses] = useStoreValue(getBusinesses)
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const list = businesses || []

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.category) return
    if (editingId) updateBusiness(editingId, form)
    else createBusiness(form)
    setForm(empty); setEditingId(null)
  }

  const edit = (b) => { setForm({ ...empty, ...b }); setEditingId(b.id) }
  const cancel = () => { setForm(empty); setEditingId(null) }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-semibold text-navy mb-6">Business Directory</h1>

      <form onSubmit={submit} className="bg-white border rounded-lg p-4 mb-8 grid grid-cols-2 gap-3">
        <select
          value={form.category}
          onChange={(e) => set('category', e.target.value)}
          className="border rounded px-3 py-2 text-sm col-span-2"
        >
          <option value="">Select category</option>
          {DEFAULT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <input value={form.name}      onChange={e => set('name', e.target.value)}      placeholder="Business name *"    className="border rounded px-3 py-2 text-sm" />
        <input value={form.logo}      onChange={e => set('logo', e.target.value)}      placeholder="Logo URL"           className="border rounded px-3 py-2 text-sm" />
        <input value={form.telephone} onChange={e => set('telephone', e.target.value)} placeholder="Telephone"          className="border rounded px-3 py-2 text-sm" />
        <input value={form.website}   onChange={e => set('website', e.target.value)}   placeholder="Website"            className="border rounded px-3 py-2 text-sm" />
        <input value={form.email}     onChange={e => set('email', e.target.value)}     placeholder="Email"              className="border rounded px-3 py-2 text-sm" />
        <input value={form.contact}   onChange={e => set('contact', e.target.value)}   placeholder="Contact person"     className="border rounded px-3 py-2 text-sm" />
        <input value={form.location}  onChange={e => set('location', e.target.value)}  placeholder="Location"           className="border rounded px-3 py-2 text-sm col-span-2" />
        <input value={form.service}   onChange={e => set('service', e.target.value)}   placeholder="Service provided"   className="border rounded px-3 py-2 text-sm col-span-2" />

        <div className="col-span-2 flex gap-2">
          <button type="submit" className="btn-navy text-sm">
            {editingId ? 'Save changes' : 'Add business'}
          </button>
          {editingId && (
            <button type="button" onClick={cancel} className="text-sm px-4 py-2 border rounded">Cancel</button>
          )}
        </div>
      </form>

      <div className="space-y-2">
        {list.length === 0 && <p className="text-sm text-gray-500">No businesses yet.</p>}
        {list.map(b => (
          <div key={b.id} className="bg-white border rounded-lg p-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-medium text-navy truncate">{b.name}</div>
              <div className="text-xs text-gray-500">{b.category} · {b.location}</div>
            </div>
            <div className="flex gap-2 text-xs shrink-0">
              <button onClick={() => edit(b)} className="px-3 py-1 border rounded">Edit</button>
              <button
                onClick={() => { if (confirm(`Delete "${b.name}"?`)) deleteBusiness(b.id) }}
                className="px-3 py-1 border border-red-400 text-red-600 rounded"
              >Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}