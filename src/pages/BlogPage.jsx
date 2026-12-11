import WaveDivider from '../components/layout/WaveDivider.jsx'

const posts = [
  { title: 'The X factor in marketing', date: '2025-01-02', excerpt: 'Why the smallest details in your offer create the biggest differences in your results.' },
  { title: 'Negotiating with calm', date: '2024-12-15', excerpt: 'Three practical phrases that turn any conflict into a conversation.' },
  { title: 'Leading with wisdom', date: '2024-11-30', excerpt: 'What Ethiopian leaders teach us about influence without authority.' },
]

export default function BlogPage() {
  return (
    <div className="bg-white">
      <div className="bg-cyan text-white text-center py-6">
        <h1 className="text-xl md:text-2xl font-semibold">Blog</h1>
      </div>
      <div className="max-w-[900px] mx-auto px-6 py-12 grid md:grid-cols-3 gap-6">
        {posts.map((p) => (
          <article key={p.title} className="bg-white border rounded-lg p-4">
            <div className="text-xs text-gray-500">{p.date}</div>
            <h2 className="text-navy font-semibold text-sm mt-1">{p.title}</h2>
            <p className="text-xs text-gray-700 mt-2">{p.excerpt}</p>
          </article>
        ))}
      </div>
      <WaveDivider color="#3FBBD9" flip />
    </div>
  )
}