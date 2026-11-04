import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getCourseById, getEnrollments, createEnrollment, markLessonComplete, markLessonIncomplete, canAccessCourse } from '../data/store.js'
import { useStoreValue } from '../components/admin/useStore.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function PathPlayerPage() {
  const [params] = useSearchParams()
  const { user } = useAuth()
  const courseId = params.get('course') || ''
  const [enrollments] = useStoreValue(getEnrollments)
  const course = getCourseById(courseId)

  const enrollment = enrollments.find(e => e.courseId === courseId && e.userEmail === user?.email)

  const [openSection, setOpenSection] = useState(0)
  const [activeLesson, setActiveLesson] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  // auto-enroll admin preview
  useEffect(() => {
    if (course && user && !enrollment && user.role === 'admin') {
      createEnrollment({
        userId: user.email, userEmail: user.email, userName: user.name || user.email,
        courseId: course.id, courseTitle: course.title,
      })
    }
  }, [course, user, enrollment])

  const flatLessons = useMemo(() => {
    if (!course) return []
    return (course.sections || []).flatMap((s, si) =>
      (s.lessons || []).map((l, li) => ({ ...l, sectionIndex: si, lessonIndex: li }))
    )
  }, [course])

  if (!course) {
    return (
      <div className="max-w-md mx-auto py-20 text-center">
        <h1 className="text-2xl font-semibold text-navy mb-2">Course not found</h1>
        <Link to="/courses" className="btn-navy mt-4">Back to courses</Link>
      </div>
    )
  }

  if (!canAccessCourse(course, user, enrollments)) {
    return (
      <div className="max-w-md mx-auto py-20 text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h1 className="text-2xl font-semibold text-navy mb-2">Access denied</h1>
        <p className="text-gray-500 text-sm mb-6">You don't have access to this course.</p>
        <Link to={`/course/${course.slug}`} className="btn-navy">Course details</Link>
      </div>
    )
  }

  const lesson = flatLessons[activeLesson]
  const completed = enrollment?.completedLessons || []
  const progressPct = enrollment?.progress || 0

  const toggleComplete = () => {
    if (!enrollment || !lesson) return
    if (completed.includes(lesson.id)) markLessonIncomplete(enrollment.id, lesson.id)
    else markLessonComplete(enrollment.id, lesson.id)
  }

  return (
    <div className="flex h-[calc(100vh-80px)]">
      <aside className="w-[360px] bg-white border-r flex flex-col">
        <div className="p-4 border-b flex items-center justify-between">
          <Link to={`/course/${course.slug}`} className="text-xs text-navy">← Back to course page</Link>
        </div>

        <div className="p-5 border-b">
          <h3 className="text-navy font-semibold mb-2 text-sm">{course.title}</h3>
          <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden mb-1">
            <div className="h-full bg-cyan" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="text-xs text-navy text-right">{progressPct}%</div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {(course.sections || []).map((sec, i) => (
            <div key={sec.id}>
              <button
                onClick={() => setOpenSection(openSection === i ? -1 : i)}
                className={`w-full text-left px-5 py-3 text-sm font-medium flex items-center justify-between ${openSection === i ? 'bg-cyan text-white' : 'text-navy hover:bg-gray-50'}`}
              >
                <span className="truncate">{sec.title}</span>
                <span>{openSection === i ? '⌃' : '⌄'}</span>
              </button>
              {openSection === i && (sec.lessons || []).map((l, j) => {
                const idx = (course.sections.slice(0, i).reduce((a, s) => a + (s.lessons?.length || 0), 0)) + j
                const isActive = activeLesson === idx
                const isDone = completed.includes(l.id)
                return (
                  <button
                    key={l.id}
                    onClick={() => { setActiveLesson(idx); setProgress(0); setPlaying(false) }}
                    className={`w-full text-left px-8 py-2 text-xs flex items-center justify-between ${isActive ? 'bg-gray-100 text-navy font-semibold' : 'text-gray-600'}`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span>{isDone ? '✓' : '▶'}</span>
                      <span className="truncate">{l.title}</span>
                    </span>
                    <span className="text-[10px] text-gray-400">{l.duration}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </aside>

      <div className="flex-1 bg-black flex flex-col">
        <div className="flex justify-between text-white text-sm p-3">
          <button onClick={() => setActiveLesson(Math.max(0, activeLesson - 1))} disabled={activeLesson === 0} className="opacity-60 disabled:opacity-20">‹ previous</button>
          <button onClick={() => setActiveLesson(Math.min(flatLessons.length - 1, activeLesson + 1))} disabled={activeLesson >= flatLessons.length - 1} className="opacity-60 disabled:opacity-20">next ›</button>
        </div>

        <div className="flex-1 flex items-center justify-center relative">
          {lesson?.videoUrl ? (
            <div className="w-full max-w-3xl aspect-video bg-black flex items-center justify-center text-white">
              <div className="text-center">
                <div className="text-5xl mb-2">🎬</div>
                <p className="text-sm opacity-70">Video would play from:</p>
                <p className="text-xs font-mono mt-1 break-all px-4">{lesson.videoUrl}</p>
              </div>
            </div>
          ) : (
            <div className="text-center text-white">
              <div className="text-6xl mb-3">🎬</div>
              <p className="text-sm opacity-70">No video URL set for this lesson</p>
            </div>
          )}
        </div>

        {lesson && (
          <div className="bg-gray-900 p-3 flex items-center gap-3 text-white text-xs">
            <button
              onClick={toggleComplete}
              disabled={!enrollment}
              className={`px-3 py-1 rounded ${completed.includes(lesson.id) ? 'bg-emerald-600' : 'bg-cyan hover:bg-cyan-dark'}`}
            >
              {completed.includes(lesson.id) ? '✓ Completed' : 'Mark complete'}
            </button>
            <div className="flex-1 h-1 bg-gray-700 rounded-full">
              <div className="h-full bg-cyan rounded-full" style={{ width: `${progress}%` }} />
            </div>
            <span>{lesson.duration || '—'}</span>
          </div>
        )}
      </div>
    </div>
  )
}