import { useAuth } from '../context/AuthContext.jsx'
import { useStore } from '../context/StoreContext.jsx'

export default function ProfilePage() {
  const { user } = useAuth()
  const { store } = useStore()
  if (!user) return <div className="text-center py-24 text-gray-500">Please log in.</div>

  const enrolled = store.users.find((u) => u.email === user.email)?.enrolled || user.enrolled || []
  const courses = store.courses.filter((c) => enrolled.includes(c.id))

  return (
    <div className="max-w-[800px] mx-auto px-6 py-12">
      <h1 className="text-2xl font-semibold text-navy mb-6">Profile</h1>
      <div className="bg-white border rounded-lg p-6 mb-6 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <div><span className="text-gray-500">Name</span><div className="font-medium text-navy">{user.firstName} {user.lastName}</div></div>
          <div><span className="text-gray-500">Email</span><div className="font-medium text-navy">{user.email}</div></div>
          <div><span className="text-gray-500">Role</span><div className="font-medium text-navy capitalize">{user.role}</div></div>
        </div>
      </div>
      <h2 className="text-navy font-semibold mb-3">My Courses</h2>
      <div className="space-y-2">
        {courses.length === 0 && <p className="text-sm text-gray-500">You haven't enrolled in any course yet.</p>}
        {courses.map((c) => (
          <a key={c.id} href={`/course/${c.slug || c.id}`} className="block bg-white border rounded-lg p-3 text-sm text-navy hover:border-cyan">
            {c.title}
          </a>
        ))}
      </div>
    </div>
  )
}