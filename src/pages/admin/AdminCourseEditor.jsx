import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import ImageUpload from '../../components/admin/ImageUpload.jsx'
import {
        getCourseById, updateCourse, deleteCourse,
        getInstructors, getTags,
        } from '../../data/store.js'
import { useStoreValue } from '../../components/admin/useStore.js'
import CurriculumTab from './CurriculumTab.jsx'
import InsightsTab from './InsightsTab.jsx'

const ACCESS_MODES = [
  { value: 'draft', label: 'Draft', hint: 'Hidden from everyone except admins' },
  { value: 'public', label: 'Public', hint: 'Visible on /courses, purchasable' },
  { value: 'free', label: 'Free', hint: 'Visible and free to enroll' },
  { value: 'paid', label: 'Paid', hint: 'Visible, requires checkout' },
  { value: 'private', label: 'Private', hint: 'Only visible to enrolled or tagged users' },
  { value: 'closed', label: 'Closed', hint: 'Not purchasable, existing enrollees retain access' },
]

const LANGUAGES = ['English', 'Amharic', 'Oromigna', 'Tigrigna']

const TABS = [
  { key: 'details', label: 'Details' },
  { key: 'curriculum', label: 'Curriculum' },
  { key: 'insights', label: 'Insights' },
]

export default function AdminCourseEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [instructors] = useStoreValue(getInstructors)
  const [tags] = useStoreValue(getTags)
  const [tab, setTab] = useState('details')

  const [course, setCourse] = useState(() => getCourseById(id))
  const [dirty, setDirty] = useState(false)

  // Re-read if id changes (navigating between courses)
  useEffect(() => { setCourse(getCourseById(id)); setDirty(false) }, [id])

  if (!course) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">Course not found.</p>
        <Link to="/admin/courses" className="btn-primary">← Back to courses</Link>
      </div>
    )
  }

  const patch = (p) => {
    setCourse(prev => ({ ...prev, ...p }))
    setDirty(true)
  }

  const save = () => {
    updateCourse(course.id, course)
    setDirty(false)
  }

  const handleDelete = () => {
    const typed = prompt(`Type the course title exactly to delete:\n\n${course.title}`)
    if (typed !== course.title) return alert('Title did not match — not deleted.')
    deleteCourse(course.id)
    navigate('/admin/courses')
  }

  const handleTabSwitch = (next) => {
    if (dirty && !confirm('You have unsaved changes. Switch tabs and lose them?')) return
    setTab(next)
    setDirty(false)
  }

  return (
    <div className="space-y-4 max-w-[1000px]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/admin/courses" className="text-sm text-navy hover:underline">← Courses</Link>
          <span className="text-gray-300">/</span>
          <h2 className="text-navy font-semibold">{course.title}</h2>
        </div>
        <div className="flex items-center gap-3">
          {dirty && <span className="text-xs text-yellow-600">● Unsaved changes</span>}
          <button onClick={save} disabled={!dirty} className="btn-primary text-sm px-5 py-1.5 disabled:opacity-40">
            Save
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b flex gap-1">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => handleTabSwitch(t.key)}
            className={`px-4 py-2 text-sm ${tab === t.key ? 'text-navy font-semibold border-b-2 border-navy' : 'text-gray-500 hover:text-navy'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

        {tab === 'details' && <DetailsTab course={course} patch={patch} instructors={instructors} tags={tags} onDelete={handleDelete} />}
        {tab === 'curriculum' && (
            <CurriculumTab
                course={course}
                onRefresh={() => setCourse(getCourseById(id))}
            />
            )}      
        {tab === 'insights' && <InsightsTab course={course} />}    </div>
  )
}

function PlaceholderTab({ name, note }) {
  return (
    <div className="bg-white rounded-lg shadow-card p-10 text-center text-gray-500">
      <div className="text-3xl mb-2">🚧</div>
      <h3 className="text-navy font-semibold mb-1">{name}</h3>
      <p className="text-sm">{note}</p>
    </div>
  )
}

function DetailsTab({ course, patch, instructors, tags, onDelete }) {
  const [slugManual, setSlugManual] = useState(false)

  const autoSlug = (title) => {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\u1200-\u137F]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'untitled'
  }

  const handleTitleChange = (e) => {
    const title = e.target.value
    if (!slugManual) patch({ title, slug: autoSlug(title) })
    else patch({ title })
  }

  const toggleTag = (tagId) => {
    const current = course.requiredTags || []
    patch({
      requiredTags: current.includes(tagId) ? current.filter(t => t !== tagId) : [...current, tagId],
    })
  }

  return (
    <div className="space-y-6">
      {/* Basics */}
      <section className="bg-white rounded-lg shadow-card p-6 space-y-4">
        <h3 className="text-navy font-semibold">Basics</h3>

        <div>
          <label className="text-xs text-gray-600">Title *</label>
          <input
            value={course.title}
            onChange={handleTitleChange}
            className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-600">URL slug *</label>
            <div className="flex gap-2 mt-1">
              <input
                value={course.slug}
                onChange={(e) => { setSlugManual(true); patch({ slug: e.target.value }) }}
                className="flex-1 border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan font-mono"
              />
              <button
                onClick={() => { setSlugManual(false); patch({ slug: autoSlug(course.title) }) }}
                className="text-xs border rounded-md px-3 hover:bg-gray-50"
              >
                Auto
              </button>
            </div>
            <p className="text-[11px] text-gray-400 mt-1">/course/{course.slug}</p>
          </div>
          <div>
            <label className="text-xs text-gray-600">Language</label>
            <select
              value={course.language || 'English'}
              onChange={(e) => patch({ language: e.target.value })}
              className="w-full border rounded-md px-3 py-2 text-sm mt-1"
            >
              {LANGUAGES.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs text-gray-600">Short description (card subtitle)</label>
          <textarea
            value={course.subtitle || ''}
            onChange={(e) => patch({ subtitle: e.target.value })}
            rows={3}
            className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan"
          />
        </div>

        <div>
          <label className="text-xs text-gray-600">Full description (sales page)</label>
          <textarea
            value={course.description || ''}
            onChange={(e) => patch({ description: e.target.value })}
            rows={5}
            placeholder="Leave blank to fall back to short description"
            className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan"
          />
        </div>

        <div>
          <label className="text-xs text-gray-600">Category</label>
          <input
            value={course.category || ''}
            onChange={(e) => patch({ category: e.target.value })}
            placeholder="e.g. Marketing, Business, Leadership…"
            className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan"
          />
        </div>
      </section>

      {/* Access & pricing */}
      <section className="bg-white rounded-lg shadow-card p-6 space-y-4">
        <h3 className="text-navy font-semibold">Access & Pricing</h3>

        <div>
          <label className="text-xs text-gray-600">Access mode</label>
          <select
            value={course.accessMode || 'draft'}
            onChange={(e) => patch({ accessMode: e.target.value })}
            className="w-full border rounded-md px-3 py-2 text-sm mt-1"
          >
            {ACCESS_MODES.map(m => <option key={m.value} value={m.value}>{m.label} — {m.hint}</option>)}
          </select>
        </div>

        {(course.accessMode === 'public' || course.accessMode === 'paid' || course.accessMode === 'private') && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600">Price (Br)</label>
              <input
                type="number"
                value={course.price || 0}
                onChange={(e) => patch({ price: Number(e.target.value) })}
                className="w-full border rounded-md px-3 py-2 text-sm mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600">Original price (strikethrough)</label>
              <input
                type="number"
                value={course.priceOriginal || 0}
                onChange={(e) => patch({ priceOriginal: Number(e.target.value) })}
                className="w-full border rounded-md px-3 py-2 text-sm mt-1"
              />
            </div>
          </div>
        )}

        <div>
          <label className="text-xs text-gray-600 mb-2 block">Required tags (gate access)</label>
          <div className="flex flex-wrap gap-2">
            {tags.length === 0 && <span className="text-xs text-gray-400">No tags defined yet — create tags at /admin/tags</span>}
            {tags.map(t => {
              const active = (course.requiredTags || []).includes(t.id)
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTag(t.id)}
                  className={`text-xs px-3 py-1 rounded-full border ${active ? 'bg-navy text-white border-navy' : 'bg-white text-navy border-gray-300'}`}
                >
                  {active ? '✓ ' : ''}{t.name}
                </button>
              )
            })}
          </div>
          <p className="text-[11px] text-gray-400 mt-2">Users must have at least one selected tag to access this course. Leave empty for no gate.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-600">Instructor</label>
            <select
              value={course.instructorId || ''}
              onChange={(e) => patch({ instructorId: e.target.value || null })}
              className="w-full border rounded-md px-3 py-2 text-sm mt-1"
            >
              <option value="">— none —</option>
              {instructors.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
          </div>
          <div className="flex items-end gap-3 pb-1">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!course.popular} onChange={(e) => patch({ popular: e.target.checked })} />
              Popular
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!course.isMasterclass} onChange={(e) => patch({ isMasterclass: e.target.checked })} />
              Masterclass
            </label>
          </div>
        </div>
      </section>

      {/* Media */}
      <section className="bg-white rounded-lg shadow-card p-6 space-y-4">
        <h3 className="text-navy font-semibold">Media</h3>
        <div className="grid grid-cols-2 gap-6">
          <ImageUpload
            label="Course thumbnail (800×450)"
            value={course.thumbnail}
            onChange={(v) => patch({ thumbnail: v })}
            size={140}
          />
          <ImageUpload
            label="Hero image (optional)"
            value={course.heroImage}
            onChange={(v) => patch({ heroImage: v })}
            size={140}
          />
        </div>
      </section>

      {/* Danger */}
      <section className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-red-700 font-semibold mb-2">Danger zone</h3>
        <p className="text-xs text-red-600 mb-3">Deleting a course removes all its sections, lessons, and associated data. This cannot be undone.</p>
        <button onClick={onDelete} className="bg-red-600 hover:bg-red-700 text-white text-sm px-4 py-2 rounded">
          Delete course
        </button>
      </section>
    </div>
  )
}