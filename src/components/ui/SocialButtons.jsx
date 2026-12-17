import { useState } from 'react'

const PROVIDERS = [
  {
    id: 'google',
    label: 'Google',
    glyph: 'G',
    style: { background: '#fff', borderColor: '#e5e7eb', color: '#EA4335' },
  },
  {
    id: 'facebook',
    label: 'Facebook',
    glyph: 'f',
    style: { background: '#1877F2', borderColor: '#1877F2', color: '#fff' },
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    glyph: 'in',
    style: { background: '#0A66C2', borderColor: '#0A66C2', color: '#fff' },
  },
  {
    id: 'apple',
    label: 'Apple',
    glyph: '',
    style: { background: '#000', borderColor: '#000', color: '#fff' },
  },
]

export default function SocialButtons() {
  const [hint, setHint] = useState('')

  const handleClick = (p) => {
    setHint(`${p.label} sign-in will be enabled at launch.`)
    setTimeout(() => setHint(''), 2500)
  }

  return (
    <div>
      <div className="flex justify-center gap-4">
        {PROVIDERS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handleClick(p)}
            aria-label={`${p.label} sign-in (coming soon)`}
            title={`${p.label} — coming soon`}
            className="w-10 h-10 rounded-full flex items-center justify-center border font-bold opacity-60 cursor-not-allowed"
            style={p.style}
          >
            {p.glyph}
          </button>
        ))}
      </div>
      {hint && (
        <p className="text-center text-xs text-gray-500 mt-2">{hint}</p>
      )}
    </div>
  )
}