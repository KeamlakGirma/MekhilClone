import { useState } from 'react'
import WaveDivider from '../components/layout/WaveDivider.jsx'

const faqs = [
  { q: 'How do I enroll in a course?', a: 'Go to Courses → pick a course → Register now → Pay Now. A link to the course player appears immediately after purchase.' },
  { q: 'How long do I have access?', a: 'Every course comes with 1 year of access from the date of purchase.' },
  { q: 'Do you offer certificates?', a: 'Yes — a certificate is generated once you complete all lessons in a course.' },
  { q: 'Can I batch-enroll my team?', a: 'Yes. Contact us via the Opportunities → Request Corporate Training tab and we will set up a corporate invoice.' },
]

export default function FAQPage() {
  const [open, setOpen] = useState(0)
  return (
    <div className="bg-white">
      <div className="bg-cyan text-white text-center py-6">
        <h1 className="text-xl md:text-2xl font-semibold">FAQ</h1>
      </div>
      <div className="max-w-[800px] mx-auto px-6 py-12 space-y-2">
        {faqs.map((f, i) => (
          <div key={i} className="border rounded-lg p-4">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex justify-between text-left">
              <span className="font-medium text-navy text-sm">{f.q}</span>
              <span className="text-navy">{open === i ? '−' : '+'}</span>
            </button>
            {open === i && <p className="text-sm text-gray-700 mt-3">{f.a}</p>}
          </div>
        ))}
      </div>
      <WaveDivider color="#3FBBD9" flip />
    </div>
  )
}