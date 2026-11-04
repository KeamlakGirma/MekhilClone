import { useState } from 'react'
import { getTags, createTag, deleteTag } from '../../data/store.js'
import { useStoreValue } from '../../components/admin/useStore.js'
import AdminModal from '../../components/admin/AdminModal.jsx'

const COLORS = ['bg-navy', 'bg-cyan', 'bg-emerald-600', 'bg-purple-600', 'bg-orange-500', 'bg-red-500']

export default function AdminTags() {
  const [tags] = useStoreValue(getTags)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', color: 'bg-navy' })

  const submit = () => {
    if (!form.name) return alert('Name required')
    createTag(form)
    setOpen(false)
    setForm({ name: '', description: '', color: 'bg-navy' })
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <h2 className="text-navy font-semibold text-lg">Access Tags</h2>
        <button onClick={() => setOpen(true)} className="btn-primary text-sm px-4 py-1.5">+ Create Tag</button>
      </div>

      <div className="bg-white rounded-lg shadow-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-navy text-xs uppercase">
            <tr>
              <th className="text-left px-6 py-3">Tag ID</th>
              <th className="text-left px-6 py-3">Name</th>
              <th className="text-left px-6 py-3">Description</th>
              <th className="text-left px-6 py-3">Color</th>
              <th className="text-right px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tags.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-10 text-gray-400">No tags created yet.</td></tr>
            ) : tags.map(t => (
              <tr key={t.id} className="border-t hover:bg-gray-50">
                <td className="px-6 py-4 font-mono text-xs text-gray-500">{t.id}</td>
                <td className="px-6 py-4 font-medium text-navy">
                  <span className={`inline-block px-3 py-1 rounded-full text-white text-xs ${t.color}`}>
                    {t.name}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600">{t.description || '—'}</td>
                <td className="px-6 py-4"><div className={`w-6 h-6 rounded-full ${t.color}`} /></td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => { if(confirm('Delete tag? It will be removed from all users.')) deleteTag(t.id) }} className="text-red-500 text-xs hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal open={open} onClose={() => setOpen(false)} title="Create Tag">
        <div className="space-y-4">
          <div>
            <label className="text-xs text-gray-600">Tag Name *</label>
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded-md px-3 py-2 text-sm mt-1" placeholder="e.g. Masterclass Access" />
          </div>
          <div>
            <label className="text-xs text-gray-600">Description</label>
            <input value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full border rounded-md px-3 py-2 text-sm mt-1" placeholder="Brief explanation of what this tag unlocks" />
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-2 block">Badge Color</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-8 h-8 rounded-full ${c} ${form.color === c ? 'ring-2 ring-offset-2 ring-navy' : ''}`}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setOpen(false)} className="text-sm px-4 py-2 border rounded">Cancel</button>
            <button onClick={submit} className="btn-primary text-sm px-6 py-2">Create Tag</button>
          </div>
        </div>
      </AdminModal>
    </div>
  )
}