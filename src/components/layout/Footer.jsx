import { Link } from 'react-router-dom'
import WaveDivider from './WaveDivider.jsx'

const SOCIALS = [
  { id: 'linkedin', label: 'LinkedIn', glyph: 'in', url: 'https://www.linkedin.com/company/mekhil' },
  { id: 'facebook', label: 'Facebook', glyph: 'f',  url: 'https://www.facebook.com/mekhil' },
  { id: 'x',        label: 'X',        glyph: 'x',  url: 'https://x.com/mekhil' },
  { id: 'instagram',label: 'Instagram',glyph: 'ig', url: 'https://www.instagram.com/mekhil' },
  { id: 'youtube',  label: 'YouTube',  glyph: 'yt', url: 'https://www.youtube.com/@mekhil' },
]

export default function Footer() {
  return (
    <footer className="bg-cyan text-white">
      <WaveDivider color="#3FBBD9" flip className="-mb-1" />

      <div className="bg-cyan pt-8 pb-6">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 px-6 md:px-8 text-sm">

          {/* EXPLORER */}
          <div>
            <h4 className="text-white font-bold tracking-wide mb-4 text-sm">EXPLORER</h4>
            <ul className="space-y-2">
              <li><Link to="/about"    className="hover:underline">About us</Link></li>
              <li><Link to="/courses"  className="hover:underline">Courses</Link></li>
              <li><Link to="/opportunities" className="hover:underline">Corporates</Link></li>
              <li><Link to="/opportunities" className="hover:underline">Get Involved</Link></li>
              <li><Link to="/faq"      className="hover:underline">FAQ</Link></li>
            </ul>
          </div>

          {/* LOCATION */}
          <div className="md:text-center">
            <h4 className="text-white font-bold tracking-wide mb-4 text-sm">LOCATION</h4>
            <p>KASMEE Building, 3rd &amp; 4th floor</p>
            <p>Jackross Sehile Mitmet Road</p>
            <p className="font-semibold">Addis Ababa, Ethiopia</p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=KASMEE+Building+Addis+Ababa"
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-3 text-xs underline hover:no-underline"
            >
              📍 Open in Google Maps
            </a>
          </div>

          {/* CONVERSATION */}
          <div className="md:text-right">
            <h4 className="text-white font-bold tracking-wide mb-4 text-sm">CONVERSATION</h4>
            <ul className="space-y-1">
              <li><a href="mailto:info@mekhil.com"    className="hover:underline">info@mekhil.com</a></li>
              <li><a href="mailto:selome@mekhil.com"  className="hover:underline">selome@mekhil.com</a></li>
              <li><a href="tel:+251995090909"         className="hover:underline">0995090909</a></li>
              <li><a href="tel:+251922521424"         className="hover:underline">0922-521424</a></li>
            </ul>
          </div>
        </div>

        {/* Social bar */}
        <div className="max-w-[1200px] mx-auto mt-8 px-6 md:px-8">
          <div className="border-t border-white/40 pt-3 flex justify-end gap-4">
            {SOCIALS.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                title={s.label}
                className="w-6 h-6 border border-white rounded-full flex items-center justify-center text-[10px] hover:bg-white hover:text-cyan transition-colors"
              >
                {s.glyph}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}