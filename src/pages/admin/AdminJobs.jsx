import { useState } from 'react'
import { useStoreValue } from '../../components/admin/useStore.js'
import { getJobs, createJob, updateJob, deleteJob } from '../../data/store.js'

const empty = { title: '', location: '', type: 'Full-time', description: '', active: true }

export default function AdminJobs() {
  const [jobs] = useStoreValue(getJobs) 
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    if (editingId) {
      updateJob(editingId, form)
    } else {
      createJob(form)
    }
    setForm(empty)
    setEditingId(null)
  }

  const edit = (j) => {
    setForm({ ...empty, ...j })
    setEditingId(j.id)
  }

  const cancelEdit = () => {
    setForm(empty)
    setEditingId(null)
  }

  const list = jobs || []

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-navy mb-6">Jobs</h1>

      <form onSubmit={submit} className="bg-white border rounded-lg p-4 mb-8 space-y-3">
        <input
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="Job title"
          className="w-full border rounded px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            value={form.location}
            onChange={(e) => set('location', e.target.value)}
            placeholder="Location"
            className="border rounded px-3 py-2 text-sm"
          />
          <select
            value={form.type}
            onChange={(e) => set('type', e.target.value)}
            className="border rounded px-3 py-2 text-sm"
          >
            {['Full-time', 'Part-time', 'Contract', 'Internship'].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <textarea
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Job description"
          rows={3}
          className="w-full border rounded px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <button type="submit" className="btn-navy text-sm">
            {editingId ? 'Save changes' : 'Post job'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="text-sm px-4 py-2 border rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2">
        {list.length === 0 && (
          <p className="text-sm text-gray-500">No jobs posted yet.</p>
        )}
        {list.map((j) => (
          <div
            key={j.id}
            className="bg-white border rounded-lg p-3 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-sm font-medium text-navy truncate">{j.title}</div>
              <div className="text-xs text-gray-500">
                {j.type} · {j.location} · {j.active !== false ? 'live' : 'hidden'} · {j.postedAt}
              </div>
            </div>
            <div className="flex gap-2 text-xs shrink-0">
              <button
                onClick={() => updateJob(j.id, { active: j.active === false ? true : false })}
                className="px-3 py-1 border rounded"
              >
                {j.active === false ? 'Publish' : 'Unpublish'}
              </button>
              <button
                onClick={() => edit(j)}
                className="px-3 py-1 border rounded"
              >
                Edit
              </button>
              <button
                onClick={() => {
                  if (confirm(`Delete "${j.title}"?`)) deleteJob(j.id)
                }}
                className="px-3 py-1 border border-red-400 text-red-600 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}