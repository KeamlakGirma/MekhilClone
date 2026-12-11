import { Link } from 'react-router-dom'
import courses from '../data/courses.json'
import WaveDivider from '../components/layout/WaveDivider.jsx'

export default function MasterclassPage() {
  const masterclasses = courses.filter((c) => c.isMasterclass)

  return (
    <div className="bg-cream min-h-screen">
      <div className="bg-cyan text-white text-center py-6">
        <h1 className="text-xl md:text-2xl font-semibold">Masterclass</h1>
        <p className="text-sm text-white/90 mt-1">Private · Access by invitation only</p>
      </div>

      <div className="max-w-[1100px] mx-auto px-6 py-12">
        {masterclasses.length === 0 ? (
          <p className="text-center text-gray-500 py-16">
            No masterclasses available right now. Check back soon.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {masterclasses.map((c) => (
              <div key={c.id} className="bg-white rounded-lg shadow-card overflow-hidden flex flex-col">
                <img src={c.thumbnail} alt={c.title} className="w-full h-48 object-cover" />
                <div className="p-6 flex-1 flex flex-col">
                  <h2 className="text-navy font-semibold text-lg mb-2">{c.title}</h2>
                  <p className="text-xs text-gray-600 leading-relaxed line-clamp-4 flex-1">{c.subtitle}</p>
                  <Link
                    to={`/course/${c.slug}`}
                    className="btn-navy text-center mt-5 text-sm"
                  >
                    View masterclass
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <WaveDivider color="#3FBBD9" flip />
    </div>
  )
}