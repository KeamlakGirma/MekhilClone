import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminTable from '../../components/admin/AdminTable.jsx'
import {
  getCourses, getInstructors, getEnrollments,
  createCourse, deleteCourse, formatCurrency, formatDate,
} from '../../data/store.js'
import { useStoreValue } from '../../components/admin/useStore.js'

const ACCESS_LABELS = {
  draft: { label: 'Draft', cls: 'bg-gray-100 text-gray-700' },
  public: { label: 'Public', cls: 'bg-emerald-100 text-emerald-700' },
  closed: { label: 'Closed', cls: 'bg-yellow-100 text-yellow-700' },
  private: { label: 'Private', cls: 'bg-navy text-white' },
  free: { label: 'Free', cls: 'bg-cyan/20 text-navy' },
  paid: { label: 'Paid', cls: 'bg-cyan text-white' },
}

export default function AdminCourses() {
  const navigate = useNavigate()
  const [courses] = useStoreValue(getCourses)
  const [instructors] = useStoreValue(getInstructors)
  const [enrollments] = useStoreValue(getEnrollments)
  const [filter, setFilter] = useState('all')

  const instructorName = (id) => instructors.find(i => i.id === id)?.name || '—'
  const enrollmentCount = (courseId) => enrollments.filter(e => e.courseId === courseId).length

  const filtered = filter === 'all' ? courses : courses.filter(c => c.accessMode === filter)

  const handleCreate = () => {
    const newCourse = createCourse({ title: 'Untitled course', accessMode: 'draft' })
    navigate(`/admin/courses/${newCourse.id}`)
  }

  const columns = [
    {
      key: 'thumbnail',
      label: '',
      render: r => (
        <div className="w-14 h-9 rounded bg-gray-100 overflow-hidden">
          {r.thumbnail
            ? <img src={r.thumbnail} alt="" className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-gray-400 text-[10px]">No img</div>}
        </div>
      ),
    },
    {
      key: 'title',
      label: 'Title',
      sortable: true,
      render: r => (
        <button onClick={() => navigate(`/admin/courses/${r.id}`)} className="text-navy font-medium hover:underline text-left">
          {r.title}
        </button>
      ),
    },
    { key: 'instructorId', label: 'Instructor', render: r => instructorName(r.instructorId) },
    {
      key: 'accessMode',
      label: 'Access',
      render: r => {
        const m = ACCESS_LABELS[r.accessMode] || ACCESS_LABELS.draft
        return <span className={`text-xs px-2 py-0.5 rounded ${m.cls}`}>{m.label}</span>
      },
    },
    {
      key: 'price',
      label: 'Price',
      sortable: true,
      render: r => r.price > 0 ? formatCurrency(r.price) : '—',
    },
    {
      key: '_enrolled',
      label: 'Enrolled',
      render: r => enrollmentCount(r.id),
    },
    {
      key: '_lessons',
      label: 'Lessons',
      render: r => (r.sections || []).reduce((n, s) => n + (s.lessons?.length || 0), 0),
    },
    {
      key: '_actions',
      label: '',
      render: r => (
        <div className="flex gap-2 text-xs">
          <button onClick={() => navigate(`/admin/courses/${r.id}`)} className="text-navy hover:underline">Edit</button>
          <button
            onClick={() => {
              if (confirm(`Delete "${r.title}"? This cannot be undone.`)) deleteCourse(r.id)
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
      <div className="flex items-center justify-between">
        <h2 className="text-navy font-semibold text-lg">Courses</h2>
        <button onClick={handleCreate} className="btn-primary text-sm px-4 py-1.5">+ Create Course</button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter('all')}
          className={`text-xs px-3 py-1 rounded-full border ${filter === 'all' ? 'bg-navy text-white border-navy' : 'text-navy border-gray-300'}`}
        >
          All ({courses.length})
        </button>
        {Object.entries(ACCESS_LABELS).map(([key, m]) => {
          const count = courses.filter(c => c.accessMode === key).length
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`text-xs px-3 py-1 rounded-full border ${filter === key ? 'bg-navy text-white border-navy' : 'text-navy border-gray-300'}`}
            >
              {m.label} ({count})
            </button>
          )
        })}
      </div>

      <AdminTable
        columns={columns}
        rows={filtered}
        searchKeys={['title', 'slug', 'category']}
        searchPlaceholder="Search courses…"
      />
    </div>
  )
}