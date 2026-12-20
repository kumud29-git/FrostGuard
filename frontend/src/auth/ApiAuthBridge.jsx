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
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-4 p-6 text-center">

        <p className="font-editorial text-2xl text-espresso">
          Authentication session unavailable.
        </p>

        <button
          onClick={() => auth.signinRedirect()}
          className="bg-espresso hover:bg-espresso-dark text-cream text-xs uppercase tracking-[0.16em] font-semibold px-6 py-3.5 transition"
        >
          Sign in again
        </button>

      </div>
    )
  }

  if (readyToken !== token) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-4 p-6">

        <LoaderCircle
          size={32}
          className="animate-spin text-olive"
        />

        <p className="text-xs uppercase tracking-[0.16em] text-clay font-semibold">
          Establishing secure API connection...
        </p>

      </div>
    )
  }

  return children
}

export default ApiAuthBridge
