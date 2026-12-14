import { useState } from 'react'
import WaveDivider from '../components/layout/WaveDivider.jsx'
import { useStoreValue } from '../components/admin/useStore.js'
import { getJobs } from '../data/store.js'

const TABS = ['Request Corporate Training', 'Partner with us!', 'Become a trainer', 'Jobs!']

export default function OpportunitiesPage() {
  const [tab, setTab] = useState(TABS[0])
  const [jobs] = useStoreValue(getJobs)
  const activeJobs = (jobs || []).filter(j => j.active !== false)

  return (
    <div className="bg-white">
      <div className="bg-cyan text-white text-center py-6">
        <h1 className="text-xl md:text-2xl font-semibold">Collaborations</h1>
        <p className="text-sm text-white/90 mt-1">Grow Faster</p>
      </div>

      <div className="max-w-[1000px] mx-auto px-6 py-10">
        <img
          src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1200&h=400&fit=crop"
          alt="collaboration"
          className="w-full h-[260px] object-cover rounded-lg mb-8"
        />

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
                tab === t
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-navy border-navy/30 hover:border-navy'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="bg-cream rounded-lg p-6 text-sm text-gray-700 leading-relaxed min-h-[180px]">
          {tab === 'Request Corporate Training' && (
            <p>Equip your team with Mekhil's tailored corporate training programs. Fill out the contact form and our team will reach out within 2 business days with a custom proposal.</p>
          )}
          {tab === 'Partner with us!' && (
            <p>We partner with organizations that share our vision of empowering professionals across Ethiopia. Reach out to explore sponsorship, co-branded programs, and referral partnerships.</p>
          )}
          {tab === 'Become a trainer' && (
            <p>If you're an expert in leadership, marketing, negotiation, or business strategy, we'd love to hear from you. Submit your profile and we'll be in touch.</p>
          )}

          {tab === 'Jobs!' && (
            activeJobs.length === 0 ? (
              <p className="text-gray-500">No open roles right now. Check back soon!</p>
            ) : (
              <div className="space-y-4">
                {activeJobs.map((j) => (
                  <article key={j.id} className="bg-white border border-gray-200 rounded-lg p-5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-navy font-semibold">{j.title}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {j.type} · {j.location} · posted {j.postedAt}
                        </p>
                      </div>
                      <span className="text-xs bg-cyan/15 text-navy px-2 py-0.5 rounded">Open</span>
                    </div>
                    <p className="text-sm text-gray-700 mt-3 leading-relaxed">{j.description}</p>
                  </article>
                ))}
              </div>
            )
          )}
        </div>

        {/* Contact card */}
        <div className="mt-10 border border-gray-200 rounded-lg p-6">
          <h3 className="text-navy font-semibold mb-3">Contact Us</h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="font-medium text-navy">Email</div>
              <p>info@mekhil.com</p>
            </div>
            <div>
              <div className="font-medium text-navy">Phone</div>
              <p>0995090909</p>
            </div>
            <div>
              <div className="font-medium text-navy">Address</div>
              <p>KASMEE Building, Addis Ababa</p>
            </div>
          </div>
        </div>
      </div>
      <WaveDivider color="#3FBBD9" flip />
    </div>
  )
}