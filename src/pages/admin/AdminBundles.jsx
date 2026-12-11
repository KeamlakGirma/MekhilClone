import { useState } from 'react'
import { useStore } from '../../context/StoreContext.jsx'

const empty = { title: '', description: '', courseIds: [], price: 0, priceOriginal: 0, currency: 'Br', thumbnail: '' }

export default function AdminBundles() {
  const { store, addBundle, updateBundle, deleteBundle } = useStore()
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const toggleCourse = (id) =>
    setForm((f) => ({
      ...f,
      courseIds: f.courseIds.includes(id) ? f.courseIds.filter((x) => x !== id) : [...f.courseIds, id],
    }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    if (editingId) updateBundle(editingId, form)
    else addBundle(form)
    setForm(empty); setEditingId(null)
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-semibold text-navy mb-6">Bundles</h1>

      <form onSubmit={submit} className="bg-white border rounded-lg p-4 mb-8 space-y-3">
        <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Bundle title" className="w-full border rounded px-3 py-2 text-sm" />
        <textarea value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Description" rows={2} className="w-full border rounded px-3 py-2 text-sm" />
        <input value={form.thumbnail} onChange={(e) => set('thumbnail', e.target.value)} placeholder="Thumbnail URL" className="w-full border rounded px-3 py-2 text-sm" />
        <div className="grid grid-cols-3 gap-3">
          <input type="number" value={form.price} onChange={(e) => set('price', Number(e.target.value))} placeholder="Price" className="border rounded px-3 py-2 text-sm" />
          <input type="number" value={form.priceOriginal} onChange={(e) => set('priceOriginal', Number(e.target.value))} placeholder="Original price" className="border rounded px-3 py-2 text-sm" />
          <input value={form.currency} onChange={(e) => set('currency', e.target.value)} placeholder="Currency" className="border rounded px-3 py-2 text-sm" />
        </div>

        <div>
          <div className="text-xs font-medium text-navy mb-1">Courses in bundle</div>
          <div className="grid grid-cols-2 gap-1 max-h-48 overflow-y-auto border rounded p-2">
            {store.courses.map((c) => (
              <label key={c.id} className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={form.courseIds.includes(c.id)} onChange={() => toggleCourse(c.id)} />
                {c.title}
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button type="submit" className="btn-navy text-sm">{editingId ? 'Save' : 'Create bundle'}</button>
          {editingId && <button type="button" onClick={() => { setForm(empty); setEditingId(null) }} className="text-sm px-4 py-2 border rounded">Cancel</button>}
        </div>
      </form>

      <div className="space-y-2">
        {store.bundles.map((b) => (
          <div key={b.id} className="bg-white border rounded-lg p-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-navy">{b.title}</div>
              <div className="text-xs text-gray-500">{b.courseIds.length} courses · {b.currency}{b.price}</div>
            </div>
            <div className="flex gap-2 text-xs">
              <button onClick={() => { setForm(b); setEditingId(b.id) }} className="px-3 py-1 border rounded">Edit</button>
              <button onClick={() => deleteBundle(b.id)} className="px-3 py-1 border border-red-400 text-red-600 rounded">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}