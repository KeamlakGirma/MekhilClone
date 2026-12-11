import { useState } from 'react'
import { useStore } from '../../context/StoreContext.jsx'

const empty = { title: '', location: '', type: 'Full-time', description: '', active: true }

export default function AdminJobs() {
  const { store, addJob, updateJob, deleteJob } = useStore()
  const [form, setForm] = useState(empty)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    addJob(form)
    setForm(empty)
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-navy mb-6">Jobs</h1>

      <form onSubmit={submit} className="bg-white border rounded-lg p-4 mb-8 space-y-3">
        <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Job title" className="w-full border rounded px-3 py-2 text-sm" />
        <div className="grid grid-cols-2 gap-3">
          <input value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="Location" className="border rounded px-3 py-2 text-sm" />
          <select value={form.type} onChange={(e) => set('type', e.target.value)} className="border rounded px-3 py-2 text-sm">
            {['Full-time', 'Part-time', 'Contract', 'Internship'].map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <textarea value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Description" rows={3} className="w-full border rounded px-3 py-2 text-sm" />
        <button type="submit" className="btn-navy text-sm">Post job</button>
      </form>

      <div className="space-y-2">
        {store.jobs.map((j) => (
          <div key={j.id} className="bg-white border rounded-lg p-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-navy">{j.title}</div>
              <div className="text-xs text-gray-500">{j.type} · {j.location} · {j.active ? 'live' : 'hidden'}</div>
            </div>
            <div className="flex gap-2 text-xs">
              <button onClick={() => updateJob(j.id, { active: !j.active })} className="px-3 py-1 border rounded">
                {j.active ? 'Unpublish' : 'Publish'}
              </button>
              <button onClick={() => deleteJob(j.id)} className="px-3 py-1 border border-red-400 text-red-600 rounded">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}