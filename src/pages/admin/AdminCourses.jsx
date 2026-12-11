// src/pages/admin/AdminCourses.jsx
import { useState } from 'react'
import { useStore } from '../../context/StoreContext.jsx'

const emptyCourse = {
  title: '',
  category: 'Marketing',
  price: 0,
  priceOriginal: 0,
  thumbnail: '',
  instructor: { name: '', avatar: '' },
  sections: [],
}

export default function AdminCourses() {
  const { store, addCourse, updateCourse, deleteCourse, toggleMasterclass } = useStore()
  const [form, setForm] = useState(emptyCourse)
  const [editingId, setEditingId] = useState(null)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    if (editingId) {
      updateCourse(editingId, form)
    } else {
      addCourse({ ...form, slug: form.title.toLowerCase().replace(/\s+/g, '-') })
    }
    setForm(emptyCourse)
    setEditingId(null)
  }

  const edit = (c) => { setForm(c); setEditingId(c.id) }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold text-navy mb-6">Admin · Courses</h1>

      {/* Create / edit form */}
      <form onSubmit={submit} className="bg-white border rounded-lg p-4 mb-8 space-y-3">
        <input
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="Course title"
          className="w-full border rounded px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-3 gap-3">
          <input
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            placeholder="Category"
            className="border rounded px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={form.price}
            onChange={(e) => set('price', Number(e.target.value))}
            placeholder="Price"
            className="border rounded px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={form.priceOriginal}
            onChange={(e) => set('priceOriginal', Number(e.target.value))}
            placeholder="Original price"
            className="border rounded px-3 py-2 text-sm"
          />
        </div>
        <input
          value={form.thumbnail}
          onChange={(e) => set('thumbnail', e.target.value)}
          placeholder="Thumbnail URL"
          className="w-full border rounded px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <button type="submit" className="btn-navy text-sm">
            {editingId ? 'Save changes' : 'Create course'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setForm(emptyCourse); setEditingId(null) }}
              className="text-sm px-4 py-2 border rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Course list */}
      <div className="space-y-2">
        {store.courses.map((c) => (
          <div key={c.id} className="bg-white border rounded-lg p-3 flex items-center justify-between">
            <div>
              <div className="font-medium text-navy text-sm">{c.title}</div>
              <div className="text-xs text-gray-500">
                {c.category} · Br{c.price} · {c.masterclass ? 'Masterclass' : 'Course'}
              </div>
            </div>
            <div className="flex gap-2 text-xs">
              <button onClick={() => toggleMasterclass(c.id)} className="px-3 py-1 border rounded">
                {c.masterclass ? 'Unmark masterclass' : 'Mark masterclass'}
              </button>
              <button onClick={() => edit(c)} className="px-3 py-1 border rounded">Edit</button>
              <button
                onClick={() => deleteCourse(c.id)}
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