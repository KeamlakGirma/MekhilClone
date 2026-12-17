import { useState, useMemo } from 'react'
import { useStoreValue } from '../components/admin/useStore.js'
import { getBusinesses } from '../data/store.js'
import WaveDivider from '../components/layout/WaveDivider.jsx'
import data from '../data/businessDirectory.json'   // only for the fixed categories list

export default function BusinessDirectoryPage() {
  const [businesses] = useStoreValue(getBusinesses)
  const categories = data.categories          // keep all 18 fixed categories
  const [active, setActive] = useState(categories[0])
  const [open, setOpen] = useState(null)

  const list = businesses || []
  const listings = list.filter(l => l.category === active)

  return (
    <div>
      <WaveDivider color="#3FBBD9" flip />
      <section className="max-w-[1200px] mx-auto px-8 pb-16">
        <h1 className="text-4xl font-bold text-navy text-center mb-12">Business Directory</h1>

        <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2 mb-12 max-w-[900px] mx-auto">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => { setActive(c); setOpen(null) }}
              className={`text-xs p-3 rounded text-left leading-tight transition-colors ${
                active === c ? 'bg-cyan text-white' : 'bg-gray-50 text-navy hover:bg-gray-100'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="max-w-[800px] mx-auto">
          {listings.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No listings in this category yet.</p>
          ) : (
            listings.map((l, i) => (
              <div key={l.id || i} className="mb-4">
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="flex items-center gap-3 w-full text-left"
                >
                  <span className="text-navy text-2xl">{open === i ? '−' : '+'}</span>
                  <span className="text-cyan font-bold text-lg">{l.name}</span>
                </button>
                {open === i && (
                  <div className="pl-8 mt-3 text-sm text-navy space-y-1">
                    {l.telephone && <p><span className="font-semibold">Telephone:</span> {l.telephone}</p>}
                    {l.website && (
                      <p><span className="font-semibold">Website:</span>{' '}
                        <a className="text-cyan underline" href={l.website} target="_blank" rel="noreferrer">
                          {l.website}
                        </a>
                      </p>
                    )}
                    {l.email && <p><span className="font-semibold">Email:</span> {l.email}</p>}
                    {l.service && <p><span className="font-semibold">Service Provided:</span> {l.service}</p>}
                    {l.contact && <p><span className="font-semibold">Contact Person:</span> {l.contact}</p>}
                    {l.location && <p><span className="font-semibold">Location:</span> {l.location}</p>}

                    {l.location && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.location)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block mt-3 text-cyan text-xs border border-cyan rounded-full px-3 py-1"
                      >
                        Google Maps 📍
                      </a>
                    )}

                    {l.logo && (
                      <div className="mt-4">
                        <img src={l.logo} alt={l.name} className="w-32 h-32 object-contain" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}