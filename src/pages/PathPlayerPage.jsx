import { useState, useMemo, useEffect } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'

// Turn any YouTube URL (watch, youtu.be, embed, shorts) into a clean 11-char id.
function youtubeId(url = '') {
  if (!url) return ''
  try {
    const u = new URL(url)
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1)
    if (u.searchParams.get('v')) return u.searchParams.get('v')
    const parts = u.pathname.split('/')
    const idx = parts.findIndex((p) => p === 'embed' || p === 'shorts')
    if (idx >= 0 && parts[idx + 1]) return parts[idx + 1]
  } catch { /* not a URL */ }
  // maybe they pasted the raw id
  if (/^[\w-]{11}$/.test(url)) return url
  return ''
}

export default function PathPlayerPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { store, addComment } = useStore()
  const courseId = params.get('course')

  const course = store.courses.find((c) => c.id === courseId)

  const flatLessons = useMemo(() => {
    if (!course) return []
    const out = []
    course.sections?.forEach((s, si) =>
      s.lessons?.forEach((l, li) => out.push({ section: s.title, ...l, key: `${si}-${li}` }))
    )
    return out
  }, [course])

  const [activeIdx, setActiveIdx] = useState(0)
  const [openSections, setOpenSections] = useState([0])
  const [tab, setTab] = useState('Path')
  const [commentDraft, setCommentDraft] = useState('')

  // reset to first lesson when course changes
  useEffect(() => {
    setActiveIdx(0)
    setOpenSections([0])
  }, [courseId])

  if (!course) {
    return (
      <div className="max-w-xl mx-auto text-center py-24">
        <h1 className="text-2xl font-semibold text-navy mb-4">Course not found</h1>
        <Link to="/courses" className="btn-navy inline-block">Back to courses</Link>
      </div>
    )
  }

  const active = flatLessons[activeIdx]
  const total = flatLessons.length || 1
  const progress = Math.round(((activeIdx + 1) / total) * 100)
  const vid = youtubeId(active?.youtubeUrl)

  const toggleSection = (i) =>
    setOpenSections((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))

  const submitComment = (e) => {
    e.preventDefault()
    if (!commentDraft.trim()) return
    addComment({
      courseId: course.id,
      userId: 'you',
      text: commentDraft.trim(),
    })
    setCommentDraft('')
  }

  const courseComments = store.comments.filter((c) => c.courseId === course.id)
  const roster = store.users.filter((u) => u.enrolled.includes(course.id))

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Top bar */}
      <div className="bg-navy text-white px-4 py-2 flex items-center justify-between text-sm">
        <button
          onClick={() => navigate(`/course/${course.slug || course.id}`)}
          className="hover:underline"
        >
          ← Back to course page
        </button>
        <span className="opacity-80 truncate max-w-[40%]">{course.title}</span>
        <span className="text-cyan-light font-medium">{progress}% complete</span>
      </div>

      <div className="grid md:grid-cols-[300px_1fr]">
        {/* Sidebar */}
        <aside className="bg-white border-r border-gray-200 p-4 min-h-[calc(100vh-96px)]">
          <div className="flex gap-2 mb-4 border-b border-gray-200 pb-2">
            {['Path', 'Learners', 'Discuss'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`text-xs px-3 py-1 rounded-full ${
                  tab === t ? 'bg-navy text-white' : 'text-navy hover:bg-gray-100'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === 'Path' && (
            <div className="space-y-1">
              {course.sections?.map((s, si) => {
                const isOpen = openSections.includes(si)
                return (
                  <div key={si}>
                    <button
                      onClick={() => toggleSection(si)}
                      className="w-full flex items-center justify-between text-left text-xs font-semibold text-navy py-2"
                    >
                      <span>{s.title}</span>
                      <span>{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <div className="pl-2 space-y-0.5">
                        {(s.lessons || []).map((l, li) => {
                          const globalIdx = flatLessons.findIndex((x) => x.key === `${si}-${li}`)
                          return (
                            <button
                              key={li}
                              onClick={() => setActiveIdx(globalIdx)}
                              className={`w-full flex items-center justify-between text-left text-xs px-2 py-1.5 rounded ${
                                globalIdx === activeIdx
                                  ? 'bg-cyan/20 text-navy font-medium'
                                  : 'text-gray-600 hover:bg-gray-100'
                              }`}
                            >
                              <span className="truncate pr-2">▶ {l.title}</span>
                              <span className="text-[10px]">{l.duration}</span>
                            </button>
                          )
                        })}
                        {(!s.lessons || s.lessons.length === 0) && (
                          <div className="text-[11px] text-gray-400 italic px-2">No lessons yet</div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {tab === 'Learners' && (
            <div className="space-y-2">
              {roster.length === 0 && (
                <p className="text-xs text-gray-500">No learners enrolled yet.</p>
              )}
              {roster.map((u) => (
                <div key={u.id} className="flex items-center gap-2 text-xs">
                  <img src={u.avatar} alt="" className="w-6 h-6 rounded-full" />
                  <span className="text-gray-700">{u.name}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'Discuss' && (
            <form onSubmit={submitComment} className="space-y-2">
              <textarea
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                rows={3}
                placeholder="Ask a question…"
                className="w-full border rounded px-2 py-1.5 text-xs"
              />
              <button className="btn-primary text-xs w-full py-1.5">Post comment</button>
              <div className="pt-2 space-y-2 max-h-[300px] overflow-y-auto">
                {courseComments.map((c) => (
                  <div key={c.id} className="bg-gray-50 rounded p-2 text-xs text-gray-700">
                    {c.text}
                  </div>
                ))}
              </div>
            </form>
          )}
        </aside>

        {/* Main player */}
        <main className="p-6">
          <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
            {vid ? (
              <iframe
                key={vid}
                title={active?.title || 'Lesson'}
                src={`https://www.youtube.com/embed/${vid}?rel=0&modestbranding=1`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/80 text-sm">
                <span className="text-4xl mb-2">▶</span>
                {active?.title ? 'No video source for this lesson' : 'Select a lesson'}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between mt-4">
            <button
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
              disabled={activeIdx === 0}
              className="px-4 py-2 rounded border border-gray-300 text-navy text-sm hover:bg-gray-100 disabled:opacity-40"
            >
              ← Previous
            </button>
            <div className="text-xs text-gray-500">
              Lesson {activeIdx + 1} of {total}
            </div>
            <button
              onClick={() => setActiveIdx((i) => Math.min(total - 1, i + 1))}
              disabled={activeIdx >= total - 1}
              className="px-4 py-2 rounded bg-navy text-white text-sm hover:bg-navy-dark disabled:opacity-40"
            >
              Next →
            </button>
          </div>

          <div className="mt-6 bg-white border rounded-lg p-4">
            <h2 className="text-navy font-semibold text-sm">{active?.title || 'Lesson'}</h2>
            <p className="text-xs text-gray-500 mt-1">
              {active?.section} · {active?.duration}
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}