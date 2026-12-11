import WaveDivider from '../components/layout/WaveDivider.jsx'
export default function AboutPage() {
  return (
    <div className="bg-white">
      <div className="bg-cyan text-white text-center py-6">
        <h1 className="text-xl md:text-2xl font-semibold">About Us</h1>
      </div>
      <div className="max-w-[800px] mx-auto px-6 py-12 text-sm text-gray-700 leading-relaxed space-y-4">
        <p>Mekhil Empowerment &amp; Training Center is Addis Ababa's life-transforming learning platform, helping professionals and business owners level up their careers, relationships, and personal growth.</p>
        <p>We combine world-class curricula with local context to deliver practical, accessible, and affordable training — online and in person.</p>
      </div>
      <WaveDivider color="#3FBBD9" flip />
    </div>
  )
}