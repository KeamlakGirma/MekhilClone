import { useMemo, useState } from 'react'
import { useStore } from '../../context/StoreContext.jsx'

export default function AdminVideoLibrary() {
  const { allVideos } = useStore()
  const [q, setQ] = useState('')
  const videos = useMemo(() => allVideos(), [allVideos])

  const filtered = videos.filter((v) =>
    `${v.title} ${v.courseTitle} ${v.section} ${v.youtubeUrl}`.toLowerCase().includes(q.toLowerCase())
  )

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-semibold text-navy mb-6">Video Library</h1>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search videos by title, course, section, or URL…"
        className="w-full border rounded px-4 py-2 text-sm mb-4"
      />
      <div className="bg-white border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs text-gray-500">
            <tr>
              <th className="p-3">Title</th>
              <th className="p-3">Course</th>
              <th className="p-3">Section</th>
              <th className="p-3">Duration</th>
              <th className="p-3">Source</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((v, i) => (
              <tr key={i} className="border-t">
                <td className="p-3">{v.title}</td>
                <td className="p-3 text-gray-600">{v.courseTitle}</td>
                <td className="p-3 text-gray-600">{v.section}</td>
                <td className="p-3">{v.duration}</td>
                <td className="p-3">
                  {v.youtubeUrl
                    ? <a href={v.youtubeUrl} target="_blank" rel="noreferrer" className="text-cyan underline">YouTube</a>
                    : <span className="text-gray-400">—</span>}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="p-6 text-center text-gray-500">No videos match.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}