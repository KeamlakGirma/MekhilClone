import WaveDivider from '../components/layout/WaveDivider.jsx'
export default function WhyUsPage() {
  const points = [
    'Practical, locally grounded curricula',
    'LearnWorlds-grade video delivery and progress tracking',
    'Certificate on completion of every course',
    'A growing community of ambitious professionals',
    'Access for a full year after purchase',
  ]
  return (
    <div className="bg-white">
      <div className="bg-cyan text-white text-center py-6">
        <h1 className="text-xl md:text-2xl font-semibold">Why Us?</h1>
      </div>
      <div className="max-w-[800px] mx-auto px-6 py-12">
        <ul className="list-disc pl-6 space-y-2 text-sm text-gray-700">
          {points.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </div>
      <WaveDivider color="#3FBBD9" flip />
    </div>
  )
}