import { useState } from 'react'
import { useStore } from '../../context/StoreContext.jsx'

export default function AdminBatchEnroll() {
  const { store, batchEnroll } = useStore()
  const [courseId, setCourseId] = useState(store.courses[0]?.id || '')
  const [raw, setRaw] = useState('')
  const [result, setResult] = useState(null)

  const submit = (e) => {
    e.preventDefault()
    const emails = raw
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (!emails.length || !courseId) return
    batchEnroll(emails, courseId)
    setResult({ count: emails.length, courseId })
    setRaw('')
  }

  const course = store.courses.find((c) => c.id === courseId)

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-navy mb-6">Batch Enroll</h1>

      <form onSubmit={submit} className="bg-white border rounded-lg p-4 space-y-3">
        <div>
          <label className="block text-xs font-medium text-navy mb-1">Course</label>
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
          >
            {store.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-navy mb-1">
            Emails (one per line, or comma/space separated)
          </label>
          <textarea
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            rows={6}
            placeholder="alice@example.com&#10;bob@example.com"
            className="w-full border rounded px-3 py-2 text-sm font-mono"
          />
        </div>

        <button type="submit" className="btn-navy text-sm">
          Enroll {raw.split(/[\s,;]+/).filter(Boolean).length} email(s)
        </button>
      </form>

      {result && (
        <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-800">
          Enrolled <strong>{result.count}</strong> email(s) in{' '}
          <strong>{course?.title}</strong>.
        </div>
      )}

      <div className="mt-6">
        <h2 className="text-sm font-semibold text-navy mb-2">
          Current roster for {course?.title}
        </h2>
        <div className="bg-white border rounded-lg divide-y">
          {store.users
            .filter((u) => u.enrolled.includes(courseId))
            .map((u) => (
              <div key={u.id} className="flex items-center gap-3 p-3 text-sm">
                <img src={u.avatar} alt="" className="w-8 h-8 rounded-full" />
                <div>
                  <div className="font-medium text-navy">{u.name}</div>
                  <div className="text-xs text-gray-500">{u.email}</div>
                </div>
              </div>
            ))}
          {store.users.filter((u) => u.enrolled.includes(courseId)).length === 0 && (
            <p className="p-4 text-sm text-gray-500">No one enrolled yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}