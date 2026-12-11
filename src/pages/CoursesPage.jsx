import { useState, useMemo } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import CourseCard from '../components/ui/CourseCard.jsx'
import WaveDivider from '../components/layout/WaveDivider.jsx'

const BASE_FILTERS = ['All', 'My', 'Not Registered', 'Newest', 'Popular', 'Free', 'Bundles']

export default function CoursesPage() {
  const { store } = useStore()
  const { isAuthed, user } = useAuth()
  const [filter, setFilter] = useState('All')
  const [category, setCategory] = useState('All categories')
  const [query, setQuery] = useState('')

  const enrolled = user?.enrolled || []

  // derive categories from live course data
  const categories = useMemo(() => {
    const set = new Set(store.courses.map((c) => c.category).filter(Boolean))
    return ['All categories', ...Array.from(set)]
  }, [store.courses])

  const filteredCourses = store.courses.filter((c) => {
    if (query && !(`${c.title} ${c.instructor?.name || ''}`.toLowerCase().includes(query.toLowerCase()))) return false
    if (category !== 'All categories' && c.category !== category) return false
    switch (filter) {
      case 'My': return isAuthed && (c.enrolled || enrolled.includes(c.id))
      case 'Not Registered': return !(c.enrolled || enrolled.includes(c.id))
      case 'Newest': return c.newest
      case 'Popular': return c.popular
      case 'Free': return c.free || c.price === 0
      case 'Bundles': return false // handled separately
      default: return true
    }
  })

  return (
    <div className="bg-cream min-h-screen">
      <div className="max-w-[1200px] mx-auto px-6 pt-10 pb-4">
        <h1 className="text-2xl font-semibold text-navy mb-6">Courses</h1>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2 mb-4">
          {BASE_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
                filter === f ? 'bg-navy text-white border-navy' : 'bg-white text-navy border-navy/30 hover:border-navy'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Category + search row */}
        <div className="flex flex-wrap gap-3 mb-8">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-white rounded-full px-4 py-2 text-sm border border-gray-200 outline-none focus:ring-2 focus:ring-cyan"
          >
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="relative flex-1 max-w-md">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses"
              className="w-full bg-white rounded-full px-5 py-2 pr-10 text-sm border border-gray-200 outline-none focus:ring-2 focus:ring-cyan"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          </div>
        </div>

        {/* Bundles */}
        {filter === 'Bundles' ? (
          store.bundles.length === 0 ? (
            <p className="text-center text-gray-500 py-16">No bundles yet.</p>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {store.bundles.map((b) => (
                <div key={b.id} className="card flex flex-col">
                  <img src={b.thumbnail} alt={b.title} className="w-full h-40 object-cover" />
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-navy font-semibold mb-2">{b.title}</h3>
                    <p className="text-xs text-gray-600 flex-1">{b.description}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {b.courseIds.length} courses included
                    </p>
                    <div className="mt-3 text-center">
                      <span className="text-gray-400 line-through text-xs mr-2">{b.currency}{b.priceOriginal?.toLocaleString()}</span>
                      <span className="text-navy font-bold">{b.currency}{b.price.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : filteredCourses.length === 0 ? (
          <p className="text-center text-gray-500 py-16">No courses match this filter.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {filteredCourses.map((c) => (
              <CourseCard key={c.id} course={c} showProgress={isAuthed && (c.enrolled || enrolled.includes(c.id))} />
            ))}
          </div>
        )}
      </div>
      <WaveDivider color="#3FBBD9" flip />
    </div>
  )
}