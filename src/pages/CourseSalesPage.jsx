import { useParams, Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'   // 👈 read from store, not JSON
import WaveDivider from '../components/layout/WaveDivider.jsx'

export default function CourseSalesPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { store } = useStore()                            // 👈 live data

  const course = store.courses.find(
    (c) => c.slug === slug || c.id === slug               // 👈 match either
  )

  if (!course) {
    return (
      <div className="max-w-xl mx-auto text-center py-24">
        <h1 className="text-2xl font-semibold text-navy mb-4">Course not found</h1>
        <p className="text-sm text-gray-500 mb-6">
          No course with the id/slug "{slug}" exists in the store.
        </p>
        <Link to="/courses" className="btn-navy inline-block">Back to courses</Link>
      </div>
    )
  }

  // ... rest of the component identical to before
  const isNegotiation = course.slug === 'negotiation'
  const isMasterclass = course.masterclass || course.isMasterclass   // 👈 support both keys
  const fmt = (n) => new Intl.NumberFormat('en-US').format(n)
  const bannerLabel = isMasterclass ? 'MASTERCLASS' : 'COURSE'

  return (
    <div className="bg-white">
      <div className="bg-cyan text-white text-center py-6 px-6">
        <div className="text-xs tracking-widest opacity-80">{bannerLabel}</div>
        <h1 className="text-xl md:text-2xl font-semibold mt-1">{course.title}</h1>
      </div>

      <section className="max-w-[1100px] mx-auto px-8 py-12 grid md:grid-cols-2 gap-10 items-center">
        <div className={isNegotiation ? 'order-2 md:order-1 relative' : ''}>
          <h2 className="text-navy text-2xl md:text-3xl font-semibold leading-snug mb-4">
            {course.title}
          </h2>
          <p className="text-gray-600 text-sm leading-relaxed mb-6">{course.subtitle}</p>
          <button
            onClick={() => navigate(`/payment?product_id=${course.id}`)}
            className="btn-navy inline-flex items-center gap-2"
          >
            Register now {course.currency || 'Br'}{fmt(course.price)}
          </button>
        </div>
        <div className={isNegotiation ? 'order-1 md:order-2' : ''}>
          {course.heroImages ? (
            <div className="grid grid-cols-2 gap-3">
              <img src={course.heroImages[0]} alt="" className="col-span-2 w-full h-48 object-cover rounded" />
              <img src={course.heroImages[1]} alt="" className="w-full h-32 object-cover rounded" />
              <img src={course.heroImages[2]} alt="" className="w-full h-32 object-cover rounded" />
            </div>
          ) : (
            <img src={course.thumbnail} alt={course.title} className="w-full h-[320px] object-cover rounded" />
          )}
        </div>
      </section>

      {course.instructorBio && (
        <section className="bg-cream py-14">
          <div className="max-w-[1000px] mx-auto px-8 grid md:grid-cols-3 gap-10 items-center">
            <img
              src={course.instructorPhoto || course.instructor?.avatar}
              alt={course.instructor?.name}
              className="w-full h-[300px] object-cover rounded"
            />
            <div className="md:col-span-2">
              <h3 className="text-navy text-xl font-semibold mb-3">Meet the Instructor</h3>
              <p className="text-sm text-navy font-medium mb-2">{course.instructor?.name}</p>
              <p className="text-gray-600 text-sm leading-relaxed">{course.instructorBio}</p>
            </div>
          </div>
        </section>
      )}

      {course.forWhom && (
        <section className="max-w-[1000px] mx-auto px-8 py-14">
          <h3 className="text-navy text-xl font-semibold mb-4">For Whom it is</h3>
          <ul className="list-disc pl-6 space-y-2 text-sm text-gray-700">
            {course.forWhom.map((f) => <li key={f}>{f}</li>)}
          </ul>
          {course.vitalFor && (
            <div className="grid md:grid-cols-2 gap-8 mt-10">
              <div>
                <h4 className="font-semibold text-navy mb-2">Vital for corporates</h4>
                <ul className="list-disc pl-6 space-y-1 text-sm text-gray-700">
                  {course.vitalFor.corporate.map((x) => <li key={x}>{x}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-navy mb-2">Vital for individuals</h4>
                <ul className="list-disc pl-6 space-y-1 text-sm text-gray-700">
                  {course.vitalFor.individual.map((x) => <li key={x}>{x}</li>)}
                </ul>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="bg-navy text-white text-center py-4 text-sm font-medium">
        What it contains
      </div>
      <section className="max-w-[800px] mx-auto px-8 py-10">
        {course.sections?.map((s) => (
          <div key={s.title} className="border-b border-gray-200 py-3">
            <div className="text-navy font-medium">{s.title}</div>
            {s.lessons?.map((l) => (
              <div key={l.title} className="text-xs text-gray-500 mt-1 flex justify-between">
                <span>▶ {l.title}</span>
                <span>{l.duration}</span>
              </div>
            ))}
          </div>
        ))}
      </section>

      <WaveDivider color="#3FBBD9" flip />
    </div>
  )
}