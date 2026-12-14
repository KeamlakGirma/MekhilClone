import { useState, useMemo } from 'react'
import CourseCard from '../components/ui/CourseCard.jsx'
import BundleCard from '../components/ui/BundleCard.jsx'
import WaveDivider from '../components/layout/WaveDivider.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getBundles, getCourses, getEnrollments, isCourseVisible } from '../data/store.js'
import { useStoreValue } from '../components/admin/useStore.js'

const FILTERS = ['All', 'My', 'Not Registered', 'Newest', 'Popular', 'Free']

export default function CoursesPage() {
  const { user, isAuthed } = useAuth()
  const [filter, setFilter] = useState('All')
  const [category, setCategory] = useState('All categories')   // 👈 new
  const [q, setQ] = useState('')
  const [bundles] = useStoreValue(getBundles)
  const [allCourses] = useStoreValue(getCourses)
  const [enrollments] = useStoreValue(getEnrollments)

  const activeBundles = bundles.filter(b => b.active)
  const userEnrollmentIds = new Set(
    enrollments.filter(e => e.userEmail === user?.email).map(e => e.courseId)
  )

  // derive categories from live course data (only ones the user can see)
  const categories = useMemo(() => {
    const visible = allCourses.filter(c => isCourseVisible(c, user, enrollments))
    const set = new Set(visible.map(c => c.category).filter(Boolean))
    return ['All categories', ...Array.from(set)]
  }, [allCourses, enrollments, user])

  // 1. only show courses that pass the visibility check for this user
  let list = allCourses.filter(c => isCourseVisible(c, user, enrollments))

  // 2. apply filters
  if (filter === 'My') list = list.filter(c => userEnrollmentIds.has(c.id))
  if (filter === 'Not Registered') list = list.filter(c => !userEnrollmentIds.has(c.id))
  if (filter === 'Newest') list = list.filter(c => c.newest)
  if (filter === 'Popular') list = list.filter(c => c.popular)
  if (filter === 'Free') list = list.filter(c => c.free || c.accessMode === 'free')
  if (category !== 'All categories') list = list.filter(c => c.category === category)   // 👈 new
  if (q) list = list.filter(c => c.title.toLowerCase().includes(q.toLowerCase()))

  return (
    <div>
      <section className="bg-white pt-10 pb-6 relative">
        <div className="max-w-[1200px] mx-auto px-8">
          <h1 className="text-4xl font-semibold mb-8">Courses</h1>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex gap-1 flex-wrap">
              {FILTERS.map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 text-sm ${filter === f ? 'text-navy font-semibold border-b-2 border-navy' : 'text-gray-500 hover:text-navy'}`}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="text-sm border border-navy/30 rounded-full px-4 py-2 text-navy bg-white outline-none focus:border-navy"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="relative">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search for courses"
                  className="bg-cyan/70 placeholder-white/80 text-white text-sm rounded-full px-5 py-2.5 pr-10 w-[280px] outline-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white">🔍</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider color="#3FBBD9" flip className="-mt-1" />

      <section className="max-w-[1200px] mx-auto px-8 py-12">

        {list.length === 0 ? (
          <p className="text-center text-gray-500 py-20">No courses found.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {list.map(c => (
              <CourseCard
                key={c.id}
                course={c}
                showProgress={userEnrollmentIds.has(c.id) && isAuthed}
                progress={enrollments.find(e => e.courseId === c.id && e.userEmail === user?.email)?.progress || 0}
              />
            ))}
          </div>
        )}

        {activeBundles.length > 0 && (
          <div className="mb-14">
            <h2 className="text-2xl font-semibold text-navy mb-6">📦 Bundles</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {activeBundles.map(b => <BundleCard key={b.id} bundle={b} />)}
            </div>
          </div>
        )}

        <h2 className="text-2xl font-semibold text-navy mb-6">All Courses</h2>
      </section>
    </div>
  )
}