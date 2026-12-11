import { useAuth } from '../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'

export default function AccountPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return <div className="text-center py-24 text-gray-500">Please log in.</div>
  return (
    <div className="max-w-[600px] mx-auto px-6 py-12">
      <h1 className="text-2xl font-semibold text-navy mb-6">Account</h1>
      <div className="bg-white border rounded-lg p-6 text-sm space-y-3">
        <p><span className="text-gray-500">Email:</span> {user.email}</p>
        <p><span className="text-gray-500">Role:</span> <span className="capitalize">{user.role}</span></p>
        <button
          onClick={() => { logout(); navigate('/home') }}
          className="btn-navy text-sm mt-2"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}