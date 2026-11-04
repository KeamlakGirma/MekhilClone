import { useParams, Link } from 'react-router-dom'
import { getCourseBySlug, getInstructorById, getEnrollments, isCourseVisible } from '../data/store.js'
import { useStoreValue } from '../components/admin/useStore.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function CourseSalesPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const [courses] = useStoreValue(() => getCourseBySlug(slug) ? [getCourseBySlug(slug)] : [])
  const [enrollments] = useStoreValue(getEnrollments)

  const course = getCourseBySlug(slug)

  if (!course || !isCourseVisible(course, user, enrollments)) {
    return (
      <div className="max-w-md mx-auto px-8 py-20 text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h1 className="text-2xl font-semibold text-navy mb-2">Course not available</h1>
        <p className="text-gray-500 text-sm mb-6">This course doesn't exist or requires access you don't have.</p>
        <Link to="/courses" className="btn-navy">Back to courses</Link>
      </div>
    )
  }

  const instructor = getInstructorById(course.instructorId)
  const alreadyEnrolled = enrollments.some(e => e.courseId === course.id && e.userEmail === user?.email)

  return (
    <div>
      <div className="bg-cyan text-white text-center py-4 text-lg font-medium">{course.title}</div>

      <section className="max-w-[1000px] mx-auto px-8 py-16">
        <div className="text-center mb-8">
          <img src={course.thumbnail} alt={course.title} className="max-w-[500px] mx-auto rounded" />
        </div>
        <div className="text-center mb-12">
          {alreadyEnrolled ? (
            <Link to={`/path-player?course=${course.id}`} className="btn-primary">Continue learning</Link>
          ) : course.accessMode === 'closed' ? (
            <span className="text-gray-500 text-sm">Enrollment closed</span>
          ) : (
            <Link to={`/payment?product_id=${course.id}`} className="btn-primary">
              Register now {course.price > 0 ? `Br${course.price.toLocaleString()}` : '(free)'}
            </Link>
          )}
        </div>

        <div className="relative">
          <h2 className="text-3xl font-semibold mb-6">{course.title}</h2>
          <p className="text-navy text-sm leading-relaxed mb-8">{course.description || course.subtitle}</p>

          {course.vitalFor && (
            <div className="bg-cyan rounded-md p-6 mb-8">
              <div className="bg-navy text-white px-4 py-2 -mx-6 -mt-6 mb-4 text-sm font-semibold">
                — Negotiation and Skill Management class are vital for
              </div>
              <div className="text-navy text-xs">
                <p className="font-semibold mb-1">Corporate/Business:</p>
                <ul className="list-disc pl-5 mb-3 space-y-0.5">
                  {course.vitalFor.corporate.map((x, i) => <li key={i}>{x}</li>)}
                </ul>
                <p className="font-semibold mb-1">Individuals:</p>
                <ul className="list-disc pl-5 space-y-0.5">
                  {course.vitalFor.individual.map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </div>
            </div>
          )}

          {course.forWhom && (
            <>
              <h3 className="text-xl font-semibold bg-gray-100 px-3 py-2 mb-3">For Whom it is</h3>
              <ul className="list-disc pl-5 text-navy text-sm space-y-1 mb-8">
                {course.forWhom.map((x, i) => <li key={i}>{x}</li>)}
              </ul>
            </>
          )}

          {/* Curriculum preview */}
          {course.sections?.length > 0 && (
            <>
              <h3 className="text-xl font-semibold bg-navy text-white px-3 py-2 mb-3">What it contains</h3>
              <div className="space-y-2 mb-8">
                {course.sections.map((s, i) => (
                  <div key={s.id} className="border rounded p-3 bg-gray-50">
                    <div className="text-navy font-medium text-sm">{s.title}</div>
                    <div className="text-xs text-gray-500 mt-1">{(s.lessons || []).length} lessons</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {instructor && (
        <section className="bg-gray-50 py-16">
          <div className="max-w-[1000px] mx-auto px-8 grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-cyan text-xs font-bold tracking-widest mb-2">MEET THE INSTRUCTOR</p>
              <h3 className="text-2xl font-bold text-navy mb-4">{instructor.name}</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{instructor.bio}</p>
            </div>
            {instructor.photo && (
              <img src={instructor.photo} className="rounded object-cover w-full h-[400px]" />
            )}
          </div>
        </section>
      )}
    </div>
  )
}