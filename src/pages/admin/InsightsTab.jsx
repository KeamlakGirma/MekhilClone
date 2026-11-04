import { useMemo } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import KpiCard from '../../components/admin/KpiCard.jsx'
import { getEnrollments, getPayments, formatCurrency, formatDate } from '../../data/store.js'
import { useStoreValue } from '../../components/admin/useStore.js'

export default function InsightsTab({ course }) {
  const [enrollments] = useStoreValue(getEnrollments)
  const [payments] = useStoreValue(getPayments)

  const courseEnrollments = useMemo(
    () => enrollments.filter(e => e.courseId === course.id),
    [enrollments, course.id]
  )

  const coursePayments = useMemo(
    () => payments.filter(p => p.itemId === course.id && p.status === 'paid'),
    [payments, course.id]
  )

  const totalLessons = (course.sections || []).reduce((n, s) => n + (s.lessons?.length || 0), 0)
  const totalStudents = courseEnrollments.length
  const revenue = coursePayments.reduce((s, p) => s + (p.net || 0), 0)
  const avgProgress = totalStudents > 0
    ? Math.round(courseEnrollments.reduce((s, e) => s + (e.progress || 0), 0) / totalStudents)
    : 0
  const completionRate = totalStudents > 0
    ? Math.round(courseEnrollments.filter(e => (e.progress || 0) >= 100).length / totalStudents * 100)
    : 0

  // Enrollment trend (last 30 days)
  const trend = useMemo(() => {
    const days = []
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      const key = d.toISOString().slice(0, 10)
      days.push({
        date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        key,
        count: 0,
      })
    }
    courseEnrollments.forEach(e => {
      const k = new Date(e.enrolledAt).toISOString().slice(0, 10)
      const day = days.find(d => d.key === k)
      if (day) day.count++
    })
    return days
  }, [courseEnrollments])

  // Lesson drop-off
  const dropoff = useMemo(() => {
    if (totalLessons === 0) return []
    const rows = []
    ;(course.sections || []).forEach(sec => {
      (sec.lessons || []).forEach(l => {
        const completedCount = courseEnrollments.filter(e =>
          (e.completedLessons || []).includes(l.id)
        ).length
        rows.push({
          name: l.title.length > 18 ? l.title.slice(0, 18) + '…' : l.title,
          pct: totalStudents > 0 ? Math.round((completedCount / totalStudents) * 100) : 0,
          count: completedCount,
        })
      })
    })
    return rows
  }, [course, courseEnrollments, totalLessons, totalStudents])

  // Recent enrollments
  const recent = useMemo(
    () => [...courseEnrollments].sort((a, b) => new Date(b.enrolledAt) - new Date(a.enrolledAt)).slice(0, 8),
    [courseEnrollments]
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Total enrollments" value={totalStudents} />
        <KpiCard label="Revenue" value={formatCurrency(revenue)} accent="green" />
        <KpiCard label="Avg progress" value={`${avgProgress}%`} accent="cyan" />
        <KpiCard label="Completion rate" value={`${completionRate}%`} />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-card p-5">
          <h3 className="text-navy font-semibold mb-4 text-sm">Enrollments — last 30 days</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} interval={4} />
              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#3FBBD9" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow-card p-5">
          <h3 className="text-navy font-semibold mb-4 text-sm">Lesson completion drop-off</h3>
          {dropoff.length === 0 ? (
            <div className="text-gray-400 text-sm text-center py-16">Add lessons to see drop-off data</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dropoff}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-20} textAnchor="end" height={40} />
                <YAxis tick={{ fontSize: 10 }} unit="%" />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="pct" fill="#1B3A6B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
          <p className="text-[11px] text-gray-400 mt-2">% of enrolled users who completed each lesson</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-card p-5">
        <h3 className="text-navy font-semibold mb-4 text-sm">Recent enrollments</h3>
        {recent.length === 0 ? (
          <div className="text-gray-400 text-sm py-6">No enrollments yet</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-500 uppercase border-b">
                <th className="text-left py-2">User</th>
                <th className="text-left py-2">Email</th>
                <th className="text-left py-2">Enrolled</th>
                <th className="text-right py-2">Progress</th>
              </tr>
            </thead>
            <tbody>
              {recent.map(e => (
                <tr key={e.id} className="border-b last:border-0">
                  <td className="py-2 text-navy">{e.userName}</td>
                  <td className="py-2 text-gray-500">{e.userEmail}</td>
                  <td className="py-2 text-gray-500">{formatDate(e.enrolledAt)}</td>
                  <td className="py-2 text-right">
                    <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-navy">{e.progress || 0}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}