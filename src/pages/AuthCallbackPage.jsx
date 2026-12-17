import { useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function AuthCallbackPage() {
  const { provider } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { login } = useAuth()

  useEffect(() => {
    const code = params.get('code')
    // LIVE MODE: exchange `code` for tokens on your backend here,
    // then fetch the user profile and call login().
    // MOCK MODE for now:
    login(`${provider}-user@example.com`, 'social-auth')
    navigate('/home', { replace: true })
  }, [provider])

  return (
    <div className="text-center py-24 text-navy">Connecting with {provider}…</div>
  )
}