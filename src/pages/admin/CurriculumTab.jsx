import { useState } from 'react'
import AdminModal from '../../components/admin/AdminModal.jsx'
import ImageUpload from '../../components/admin/ImageUpload.jsx'
import {
  addSection, updateSection, deleteSection, reorderSections,
  addLesson, updateLesson, deleteLesson, reorderLessons,
} from '../../data/store.js'

export default function CurriculumTab({ course, onRefresh }) {
  const sections = course.sections || []
  const totalLessons = sections.reduce((n, s) => n + (s.lessons?.length || 0), 0)

  const [sectionModal, setSectionModal] = useState(null) // { mode:'create'|'edit', section? }
  const [lessonModal, setLessonModal] = useState(null)   // { mode:'create'|'edit', sectionId, lesson? }
  const [expanded, setExpanded] = useState(() => new Set(sections.map((_, i) => i)))

  const toggleExpand = (i) => {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(i) ? next.delete(i) : next.add(i)
      return next
    })
  }

  const handleSectionDelete = (s) => {
    const lessonCount = s.lessons?.length || 0
    const msg = lessonCount > 0
      ? `Delete section "${s.title}" and all ${lessonCount} lesson(s) inside it?`
      : `Delete section "${s.title}"?`
    if (!confirm(msg)) return
    deleteSection(course.id, s.id)
    onRefresh()
  }

  const handleLessonDelete = (section, lesson) => {
    if (!confirm(`Delete lesson "${lesson.title}"?`)) return
    deleteLesson(course.id, section.id, lesson.id)
    onRefresh()
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">
          {sections.length} section{sections.length !== 1 ? 's' : ''} · {totalLessons} lesson{totalLessons !== 1 ? 's' : ''}
        </div>
        <button
          onClick={() => setSectionModal({ mode: 'create' })}
          className="btn-primary text-sm px-4 py-1.5"
        >
          + Add Section
        </button>
      </div>

      {sections.length === 0 && (
        <div className="bg-white rounded-lg shadow-card p-10 text-center text-gray-500">
          <div className="text-3xl mb-2">📚</div>
          <h3 className="text-navy font-semibold mb-1">No content yet</h3>
          <p className="text-sm mb-4">Start by creating your first section — groups of related lessons.</p>
          <button onClick={() => setSectionModal({ mode: 'create' })} className="btn-primary text-sm px-4 py-1.5">
            + Add Section
          </button>
        </div>
      )}

      {/* Sections */}
      <div className="space-y-3">
        {sections.map((section, si) => {
          const isOpen = expanded.has(si)
          return (
            <div key={section.id} className="bg-white rounded-lg shadow-card overflow-hidden">
              {/* Section header */}
              <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b">
                <button onClick={() => toggleExpand(si)} className="text-navy text-sm w-6 text-center">
                  {isOpen ? '▼' : '▶'}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-navy truncate">{section.title}</div>
                  <div className="text-xs text-gray-500">{section.lessons?.length || 0} lesson(s)</div>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <button
                    onClick={() => { reorderSections(course.id, si, si - 1); onRefresh() }}
                    disabled={si === 0}
                    className="w-7 h-7 border rounded disabled:opacity-30 hover:bg-white"
                    title="Move up"
                  >↑</button>
                  <button
                    onClick={() => { reorderSections(course.id, si, si + 1); onRefresh() }}
                    disabled={si === sections.length - 1}
                    className="w-7 h-7 border rounded disabled:opacity-30 hover:bg-white"
                    title="Move down"
                  >↓</button>
                  <button
                    onClick={() => setSectionModal({ mode: 'edit', section })}
                    className="px-2 h-7 border rounded hover:bg-white"
                  >Edit</button>
                  <button
                    onClick={() => handleSectionDelete(section)}
                    className="px-2 h-7 border rounded hover:bg-red-50 text-red-500"
                  >Delete</button>
                </div>
              </div>

              {/* Lessons */}
              {isOpen && (
                <div>
                  {(section.lessons || []).map((lesson, li) => (
                    <div key={lesson.id} className="flex items-center gap-3 px-4 py-2.5 border-b last:border-0 hover:bg-gray-50">
                      <span className="text-gray-400 text-xs w-6">▶</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-navy truncate">{lesson.title}</div>
                        <div className="text-xs text-gray-500 flex items-center gap-2">
                          <span>{lesson.duration || '—'}</span>
                          <span>·</span>
                          <span className="uppercase">{lesson.type || 'video'}</span>
                          {lesson.isFreePreview && (
                            <span className="bg-cyan/20 text-navy px-1.5 rounded text-[10px]">FREE PREVIEW</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs">
                        <button
                          onClick={() => { reorderLessons(course.id, section.id, li, li - 1); onRefresh() }}
                          disabled={li === 0}
                          className="w-7 h-7 border rounded disabled:opacity-30"
                        >↑</button>
                        <button
                          onClick={() => { reorderLessons(course.id, section.id, li, li + 1); onRefresh() }}
                          disabled={li === section.lessons.length - 1}
                          className="w-7 h-7 border rounded disabled:opacity-30"
                        >↓</button>
                        <button
                          onClick={() => setLessonModal({ mode: 'edit', sectionId: section.id, lesson })}
                          className="px-2 h-7 border rounded"
                        >Edit</button>
                        <button
                          onClick={() => handleLessonDelete(section, lesson)}
                          className="px-2 h-7 border rounded text-red-500 hover:bg-red-50"
                        >×</button>
                      </div>
                    </div>
                  ))}
                  <div className="px-4 py-2.5 bg-gray-50/50">
                    <button
                      onClick={() => setLessonModal({ mode: 'create', sectionId: section.id })}
                      className="text-xs text-cyan hover:underline font-medium"
                    >
                      + Add Lesson
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Modals */}
      {sectionModal && (
        <SectionModal
          mode={sectionModal.mode}
          section={sectionModal.section}
          courseId={course.id}
          onClose={() => setSectionModal(null)}
          onSaved={() => { setSectionModal(null); onRefresh() }}
        />
      )}
      {lessonModal && (
        <LessonModal
          mode={lessonModal.mode}
          lesson={lessonModal.lesson}
          courseId={course.id}
          sectionId={lessonModal.sectionId}
          onClose={() => setLessonModal(null)}
          onSaved={() => { setLessonModal(null); onRefresh() }}
        />
      )}
    </div>
  )
}

function SectionModal({ mode, section, courseId, onClose, onSaved }) {
  const [title, setTitle] = useState(section?.title || '')

  const save = () => {
    if (!title.trim()) return alert('Section title is required')
    if (mode === 'edit') updateSection(courseId, section.id, { title })
    else addSection(courseId, { title })
    onSaved()
  }

  return (
    <AdminModal open onClose={onClose} title={mode === 'edit' ? 'Edit section' : 'New section'} width={440}>
      <div className="space-y-4">
        <div>
          <label className="text-xs text-gray-600">Section title *</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Introduction"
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

function LessonModal({ mode, lesson, courseId, sectionId, onClose, onSaved }) {
  const [form, setForm] = useState(lesson || {
    title: '',
    type: 'video',
    duration: '',
    videoUrl: '',
    thumbnail: null,
    description: '',
    isFreePreview: false,
  })

  const set = k => e => setForm({ ...form, [k]: e.target.value })

  const save = () => {
    if (!form.title.trim()) return alert('Lesson title is required')
    if (mode === 'edit') updateLesson(courseId, sectionId, lesson.id, form)
    else addLesson(courseId, sectionId, form)
    onSaved()
  }

  return (
    <AdminModal open onClose={onClose} title={mode === 'edit' ? 'Edit lesson' : 'New lesson'} width={640}>
      <div className="space-y-3">
        <div>
          <label className="text-xs text-gray-600">Title *</label>
          <input
            autoFocus
            value={form.title}
            onChange={set('title')}
            className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-600">Type</label>
            <select value={form.type} onChange={set('type')} className="w-full border rounded-md px-3 py-2 text-sm mt-1">
              <option value="video">Video</option>
              <option value="text">Text</option>
              <option value="quiz">Quiz</option>
              <option value="pdf">PDF / Download</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600">Duration (mm:ss)</label>
            <input
              value={form.duration}
              onChange={set('duration')}
              placeholder="05:30"
              className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan"
            />
          </div>
        </div>

        {form.type === 'video' && (
          <div>
            <label className="text-xs text-gray-600">Video URL</label>
            <input
              value={form.videoUrl}
              onChange={set('videoUrl')}
              placeholder="https://youtube.com/watch?v=… or https://…/video.mp4"
              className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan font-mono"
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Paste a YouTube, Vimeo, or direct MP4 URL. Actual file uploads are coming when we add storage.
            </p>
          </div>
        )}

        <div>
          <label className="text-xs text-gray-600">Description</label>
          <textarea
            value={form.description}
            onChange={set('description')}
            rows={3}
            placeholder="What this lesson covers…"
            className="w-full border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-cyan"
          />
        </div>

        <ImageUpload
          label="Lesson thumbnail (optional)"
          value={form.thumbnail}
          onChange={(v) => setForm({ ...form, thumbnail: v })}
          size={100}
        />

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!!form.isFreePreview}
            onChange={(e) => setForm({ ...form, isFreePreview: e.target.checked })}
          />
          Free preview (visible without enrollment)
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="text-sm px-4 py-2 border rounded">Cancel</button>
          <button onClick={save} className="btn-primary text-sm px-6 py-2">Save</button>
        </div>
      </div>
    </AdminModal>
  )
}