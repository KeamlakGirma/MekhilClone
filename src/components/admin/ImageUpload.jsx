import { useState } from 'react'

/**
 * Upload an image and return a base64 data URL.
 * Props:
 *   value: current base64 string or URL (or null)
 *   onChange: (base64OrNull) => void
 *   label, size, shape: 'square' | 'circle'
 */
export default function ImageUpload({ value, onChange, label = 'Photo', size = 96, shape = 'square' }) {
  const [error, setError] = useState('')

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file')
      return
    }
    // ~200 KB cap to avoid localStorage bloat
    if (file.size > 200 * 1024) {
      setError('Max image size is 200 KB. Compress the image first.')
      return
    }
    setError('')
    const reader = new FileReader()
    reader.onload = () => onChange(reader.result)
    reader.readAsDataURL(file)
  }

  return (
    <div>
      <label className="text-xs text-gray-600 block mb-2">{label}</label>
      <div className="flex items-center gap-4">
        <div
          className={`bg-gray-100 flex items-center justify-center overflow-hidden border ${shape === 'circle' ? 'rounded-full' : 'rounded-md'}`}
          style={{ width: size, height: size }}
        >
          {value ? (
            <img src={value} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-gray-400 text-xs">No image</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label className="cursor-pointer bg-white border border-gray-300 hover:bg-gray-50 text-xs px-3 py-1.5 rounded">
            Upload
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </label>
          {value && (
            <button type="button" onClick={() => onChange(null)} className="text-xs text-red-500 hover:underline text-left">
              Remove
            </button>
          )}
        </div>
      </div>
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
    </div>
  )
}