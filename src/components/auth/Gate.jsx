import { useAuth } from '../../context/AuthContext.jsx'

export default function Gate({ requiredTags, fallback = null, children }) {
  const { hasTag } = useAuth()
  if (!hasTag(requiredTags)) return fallback
  return children
}