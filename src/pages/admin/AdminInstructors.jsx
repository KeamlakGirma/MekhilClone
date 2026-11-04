import { useState } from 'react'
import AdminTable from '../../components/admin/AdminTable.jsx'
import AdminModal from '../../components/admin/AdminModal.jsx'
import ImageUpload from '../../components/admin/ImageUpload.jsx'
import {
  getInstructors, createInstructor, updateInstructor, deleteInstructor,
  getCourses, formatDate,
} from '../../data/store.js'
import { useStoreValue } from '../../components/admin/useStore.js'

export default function AdminInstructors() {
  const [instructors] = useStoreValue(getInstructors)
  const [courses] = useStoreValue(getCourses)
  const [open, setOpen] = useState(false)
  const [edit, setEdit] = useState(null)

  const coursesFor = (instructorId) =>
    courses.filter(c => c.instructorId === instructorId)

  const columns = [
    {
      key: 'photo',
      label: '',
      render: r => (
        <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden">
          {r.photo
            ? <img src={r.photo} alt="" className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">?</div>}
        </div>
      ),
    },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'specialty', label: 'Specialty' },
    { key: 'email', label: 'Email' },
    {
      key: '_courses',
      label: 'Courses',
      render: r => {
        const count = coursesFor(r.id).length
        return count === 0
          ? <span className="text-gray-400 text-xs">None</span>
          : <span className="text-navy text-xs font-medium">{count}</span>
      },
    },
    { key: 'createdAt', label: 'Added', sortable: true, render: r => formatDate(r.createdAt) },
    {
      key: '_actions',
      label: '',
      render: r => (
        <div className="flex gap-2 text-xs">
          <button onClick={() => { setEdit(r); setOpen(true) }} className="text-navy hover:underline">Edit</button>
          <button
            onClick={() => {
              const used = coursesFor(r.id)
              if (used.length > 0) {
                alert(`Cannot delete: this instructor teaches ${used.length} course(s). Reassign them first.`)
                return
              }
              if (confirm(`Delete instructor "${r.name}"?`)) deleteInstructor(r.id)
            }}
            className="text-red-500 hover:underline"
          >
            Delete
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <h2 className="text-navy font-semibold text-lg">Instructors</h2>
      <AdminTable
        columns={columns}
        rows={instructors}
        searchKeys={['name', 'specialty', 'email']}
        searchPlaceholder="Search instructors…"
        actions={
          <button onClick={() => { setEdit(null); setOpen(true) }} className="btn-primary text-sm px-4 py-1.5">
            + Create Instructor
          </button>
        }
      />
      <InstructorModal
        key={edit?.id || 'new'}
        open={open}
        onClose={() => { setOpen(false); setEdit(null) }}
        instructor={edit}
      />
    </div>
  )
}

function InstructorModal({ open, onClose, instructor }) {
  const initial = instructor || { name: '', specialty: '', email: '', bio: '', photo: null }
  const [form, setForm] = useState(initial)

  // Reset form when modal opens with a different instructor
  // (using a key-based reset is cleaner, but this works)
  const set = k => e => setForm({ ...form, [k]: e.target.value })

  const save = () => {
    if (!form.name?.trim()) return alert('Name is required')
    if (instructor) updateInstructor(instructor.id, form)
    else createInstructor(form)
    onClose()
    setForm({ name: '', specialty: '', email: '', bio: '', photo: null })
  }

  return (
    <AdminModal open={open} onClose={onClose} title={instructor ? `Edit ${instructor.name}` : 'Create Instructor'} width={560}>
      <div className="space-y-4">
        <ImageUpload
          label="Photo"
          value={form.photo}
          onChange={(photo) => setForm({ ...form, photo })}
          size={100}
          shape="circle"
        />
        <div>
          <label className="text-xs text-gray-600">Name *</label>
          <input value={form.name} onChange={set('name')} className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-600">Specialty</label>
            <input value={form.specialty} onChange={set('specialty')} placeholder="e.g. Marketing Strategist" className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan" />
          </div>
          <div>
            <label className="text-xs text-gray-600">Email</label>
            <input type="email" value={form.email} onChange={set('email')} className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan" />
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-600">Bio</label>
          <textarea
            value={form.bio}
            onChange={set('bio')}
            rows={4}
            placeholder="Short biography shown on course pages…"
            className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="text-sm px-4 py-2 border rounded">Cancel</button>
          <button onClick={save} className="btn-primary text-sm px-6 py-2">Save</button>
        </div>
      </div>
    </AdminModal>
  )
}