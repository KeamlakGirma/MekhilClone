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
  const [category, setCategory] = useState('All categories')
  const [q, setQ] = useState('')
  const [bundles] = useStoreValue(getBundles)
  const [allCourses] = useStoreValue(getCourses)
  const [enrollments] = useStoreValue(getEnrollments)

  const activeBundles = (bundles || []).filter(b => b.active !== false)
  const userEnrollmentIds = new Set(
    (enrollments || [])
      .filter(e => e.userEmail === user?.email)
      .map(e => e.courseId)
  )

  const categories = useMemo(() => {
    const visible = (allCourses || []).filter(c => isCourseVisible(c, user, enrollments))
    const set = new Set(visible.map(c => c.category).filter(Boolean))
    return ['All categories', ...Array.from(set)]
  }, [allCourses, enrollments, user])

  let list = (allCourses || []).filter(c => isCourseVisible(c, user, enrollments))

  if (filter === 'My') list = list.filter(c => userEnrollmentIds.has(c.id))
  if (filter === 'Not Registered') list = list.filter(c => !userEnrollmentIds.has(c.id))
  if (filter === 'Newest') list = list.filter(c => c.newest)
  if (filter === 'Popular') list = list.filter(c => c.popular)
  if (filter === 'Free') list = list.filter(c => c.free || c.accessMode === 'free')
  if (category !== 'All categories') list = list.filter(c => c.category === category)
  if (q) list = list.filter(c => c.title.toLowerCase().includes(q.toLowerCase()))

  const heading =
    category !== 'All categories'
      ? category
      : filter === 'My'             ? 'My Courses'
      : filter === 'Not Registered' ? 'Not Registered Courses'
      : filter === 'Newest'         ? 'Newest Courses'
      : filter === 'Popular'        ? 'Popular Courses'
      : filter === 'Free'           ? 'Free Courses'
      : 'All Courses'

  return (
    <div>
      {/* Header / filters */}
      <section className="bg-white pt-10">
        <div className="max-w-[1200px] mx-auto px-6 md:px-8">
          <h1 className="text-3xl md:text-4xl font-semibold text-navy mb-6">Courses</h1>

          <div className="flex items-center justify-between flex-wrap gap-x-4 gap-y-3">
            <div className="flex gap-1 flex-wrap">
              {FILTERS.map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
                    filter === f
                      ? 'bg-navy text-white font-medium'
                      : 'text-gray-600 hover:text-navy hover:bg-gray-100'
                  }`}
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
                  className="bg-cyan/70 placeholder-white/80 text-white text-sm rounded-full px-5 py-2 pr-10 w-[260px] outline-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white">🔍</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider color="#3FBBD9" flip className="-mt-2" />

      {/* Courses first */}
      <section className="max-w-[1200px] mx-auto px-6 md:px-8 pb-12">
        <h2 className="text-2xl font-semibold text-navy mb-6">{heading}</h2>

        {list.length === 0 ? (
          <p className="text-center text-gray-500 py-16">
            No courses found{category !== 'All categories' ? ` in "${category}"` : ''}.
          </p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {list.map(c => (
              <CourseCard
                key={c.id}
                course={c}
                showProgress={userEnrollmentIds.has(c.id) && isAuthed}
                progress={
                  (enrollments || []).find(
                    e => e.courseId === c.id && e.userEmail === user?.email
                  )?.progress || 0
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Bundles second */}
      {filter === 'All' && category === 'All categories' && activeBundles.length > 0 && (
        <section className="max-w-[1200px] mx-auto px-6 md:px-8 pb-16">
          <h2 className="text-2xl font-semibold text-navy mb-6">📦 Bundles</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {activeBundles.map(b => (
              <BundleCard key={b.id} bundle={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}