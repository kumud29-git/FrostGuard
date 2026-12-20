import { useEffect, useSyncExternalStore } from 'react'
import { useAuth } from 'react-oidc-context'
import { LoaderCircle } from 'lucide-react'

import {
  setAuthToken,
  getAuthToken,
  subscribeAuthToken,
} from '../services/api'

function ApiAuthBridge({ children }) {
  const auth = useAuth()

  const readyToken = useSyncExternalStore(
    subscribeAuthToken,
    getAuthToken
  )

  const token =
    auth.isAuthenticated && !auth.user?.expired
      ? auth.user?.id_token || null
      : null

  useEffect(() => {
    setAuthToken(token)

    return () => {
      setAuthToken(null)
    }
  }, [token])

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">

        <p>Authentication session unavailable.</p>

        <button
          onClick={() => auth.signinRedirect()}
          className="bg-emerald-800 text-white px-5 py-3 rounded-xl"
        >
          Sign in again
        </button>

      </div>
    )
  }

  if (readyToken !== token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">

        <LoaderCircle
          size={36}
          className="animate-spin text-emerald-700"
        />

        <p>Establishing secure API connection...</p>

      </div>
    )
  }

  return children
}

export default ApiAuthBridge