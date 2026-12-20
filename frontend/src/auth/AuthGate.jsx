import { useAuth } from 'react-oidc-context'
import {
  Snowflake,
  ShieldCheck,
  LogIn,
  LogOut,
  LoaderCircle,
  AlertCircle,
  Sprout,
  CloudSun,
} from 'lucide-react'

import { cognitoDomain } from './cognito'

function AuthGate({ children }) {
  const auth = useAuth()

  async function handleLogout() {
    await auth.removeUser()

    localStorage.removeItem('frostguard_farm_id')

    const clientId =
      import.meta.env.VITE_COGNITO_CLIENT_ID

    const logoutUri =
      `${window.location.origin}/`

    window.location.assign(
      `${cognitoDomain}/logout?client_id=${encodeURIComponent(clientId)}&logout_uri=${encodeURIComponent(logoutUri)}`
    )
  }

  if (auth.isLoading || auth.activeNavigator) {
    return (
      <div className="min-h-screen bg-[#123b30] flex flex-col items-center justify-center gap-5 text-white">
        <Snowflake size={48} className="text-cyan-300" />

        <LoaderCircle
          size={32}
          className="animate-spin"
        />

        <p>Connecting securely to FrostGuard AI...</p>
      </div>
    )
  }

  if (auth.error) {
    return (
      <div className="min-h-screen bg-[#f4f7f5] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full">

          <AlertCircle
            size={40}
            className="text-red-500 mb-4"
          />

          <h1 className="text-xl font-bold">
            Authentication error
          </h1>

          <p className="text-sm text-slate-500 mt-3">
            {auth.error.message}
          </p>

          <button
            onClick={() => auth.signinRedirect()}
            className="mt-6 bg-[#123b30] text-white px-5 py-3 rounded-xl w-full"
          >
            Try again
          </button>

        </div>
      </div>
    )
  }

  if (!auth.isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#123b30] flex items-center justify-center p-6">

        <div className="max-w-5xl w-full grid lg:grid-cols-2 gap-12 items-center">

          <div className="text-white">

            <div className="flex items-center gap-3 mb-8">
              <Snowflake
                size={42}
                className="text-cyan-300"
              />

              <span className="text-3xl font-bold">
                FrostGuard AI
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold leading-tight">
              Protect crops.
              <br />
              Predict frost.
              <br />
              <span className="text-cyan-300">
                Act intelligently.
              </span>
            </h1>

            <p className="text-emerald-100 mt-6 leading-relaxed">
              AI-powered frost risk intelligence,
              automated weather monitoring and
              source-grounded crop protection guidance.
            </p>

            <div className="mt-8 space-y-4">

              <div className="flex items-center gap-3">
                <CloudSun className="text-cyan-300" />
                Weather-driven risk assessments
              </div>

              <div className="flex items-center gap-3">
                <Sprout className="text-cyan-300" />
                Personalized crop protection plans
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck className="text-cyan-300" />
                Secure Amazon Cognito authentication
              </div>

            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 md:p-10 shadow-2xl">

            <ShieldCheck
              size={48}
              className="text-emerald-700 mb-6"
            />

            <h2 className="text-3xl font-bold text-[#123b30]">
              Welcome to FrostGuard
            </h2>

            <p className="text-slate-500 mt-3">
              Sign in to access your crop intelligence
              dashboard.
            </p>

            <button
              onClick={() => auth.signinRedirect()}
              className="flex items-center justify-center gap-3 w-full mt-8 bg-[#123b30] hover:bg-emerald-800 text-white font-semibold py-4 rounded-xl transition"
            >
              <LogIn size={20} />
              Secure Sign In
            </button>

            <div className="mt-6 bg-emerald-50 rounded-xl p-4 text-sm text-emerald-800">
              Access is restricted to authorized
              demonstration accounts.
            </div>

            <p className="text-xs text-slate-400 mt-8 text-center">
              Powered by AWS and Amazon Bedrock
            </p>

          </div>

        </div>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-4 bg-white border-b border-slate-200 px-6 py-3 lg:ml-64">

        <div className="flex items-center gap-2 text-sm text-emerald-700">
          <ShieldCheck size={18} />
          Authenticated session
        </div>

        <span className="text-sm text-slate-600">
          {auth.user?.profile?.['cognito:username'] ||
            'Authorized user'}
        </span>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm font-semibold text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg"
        >
          <LogOut size={17} />
          Sign out
        </button>

      </div>

      {children}
    </>
  )
}

export default AuthGate