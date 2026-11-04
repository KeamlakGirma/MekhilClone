import { useAuth } from '../../context/AuthContext.jsx'

export default function ProtectedRoute({ requiredTags, children }) {
  const { hasTag } = useAuth()

  if (!hasTag(requiredTags)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 py-20">
        <div className="text-7xl mb-6">🔒</div>
        <h1 className="text-3xl font-bold text-navy mb-3">403 — Access Denied</h1>
        <p className="text-gray-500 text-center max-w-md mb-8">
          You don't have the required permissions to view this page. Please contact the administrator if you believe this is a mistake.
        </p>
        <a href="/courses" className="btn-navy">Go to My Courses</a>
      </div>
    )
  }

  return children
}