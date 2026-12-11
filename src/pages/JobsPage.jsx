import { useStore } from '../context/StoreContext.jsx'
import WaveDivider from '../components/layout/WaveDivider.jsx'

export default function JobsPage() {
  const { store } = useStore()
  const jobs = store.jobs.filter((j) => j.active)

  return (
    <div className="bg-white">
      <div className="bg-cyan text-white text-center py-6">
        <h1 className="text-xl md:text-2xl font-semibold">Jobs</h1>
      </div>
      <div className="max-w-[900px] mx-auto px-6 py-10 space-y-4">
        {jobs.length === 0 && <p className="text-center text-gray-500 py-10">No open roles right now.</p>}
        {jobs.map((j) => (
          <article key={j.id} className="border border-gray-200 rounded-lg p-5">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-navy font-semibold">{j.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{j.type} · {j.location} · posted {j.postedAt}</p>
              </div>
              <span className="text-xs bg-cyan/15 text-navy px-2 py-0.5 rounded">Open</span>
            </div>
            <p className="text-sm text-gray-700 mt-3 leading-relaxed">{j.description}</p>
          </article>
        ))}
      </div>
      <WaveDivider color="#3FBBD9" flip />
    </div>
  )
}