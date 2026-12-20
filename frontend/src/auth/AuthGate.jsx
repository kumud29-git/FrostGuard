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
      <div className="min-h-screen bg-espresso flex flex-col items-center justify-center gap-5 text-cream px-6">
        <div className="border border-cream/25 p-4 rounded-sm">
          <Snowflake size={40} className="text-terracotta" />
        </div>

        <LoaderCircle
          size={28}
          className="animate-spin text-cream/80"
        />

        <p className="text-xs tracking-[0.18em] uppercase text-cream/80">
          Connecting securely to FrostGuard AI...
        </p>
      </div>
    )
  }

  if (auth.error) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <div className="bg-ivory border border-rule p-8 max-w-md w-full">

          <AlertCircle
            size={36}
            className="text-rust mb-4"
          />

          <p className="text-xs uppercase tracking-[0.16em] text-terracotta font-semibold">
            Access Issue
          </p>

          <h1 className="text-2xl font-editorial text-espresso mt-2">
            Authentication error
          </h1>

          <p className="text-sm text-clay mt-3 leading-relaxed">
            {auth.error.message}
          </p>

          <button
            onClick={() => auth.signinRedirect()}
            className="mt-6 bg-espresso hover:bg-espresso-dark text-cream text-xs uppercase tracking-[0.16em] font-semibold px-5 py-3.5 w-full transition"
          >
            Try again
          </button>

        </div>
      </div>
    )
  }

  if (!auth.isAuthenticated) {
    return (
      <div className="min-h-screen bg-espresso flex items-center justify-center p-6 md:p-10">

        <div className="max-w-5xl w-full grid lg:grid-cols-2 border border-cream/15 bg-espresso-dark/40">

          <div className="p-8 md:p-12 lg:p-14 text-cream flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-cream/15">
            <div>
              <div className="flex items-center gap-3 mb-10">
                <div className="bg-olive p-2.5">
                  <Snowflake
                    size={26}
                    className="text-cream"
                  />
                </div>

                <div>
                  <span className="font-editorial text-2xl tracking-wide block leading-none">
                    FrostGuard AI
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-cream/70 mt-1 block">
                    Crop Intelligence
                  </span>
                </div>
              </div>

              <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold mb-4">
                Seasonal Field Stewardship
              </p>

              <h1 className="font-editorial text-4xl md:text-5xl leading-[1.12] text-cream">
                Protect crops.
                <br />
                Predict frost.
                <br />
                <span className="text-terracotta italic">
                  Act intelligently.
                </span>
              </h1>

              <p className="text-cream/80 mt-6 text-sm leading-relaxed max-w-md">
                AI-powered frost risk intelligence, automated weather
                monitoring, and source-grounded crop protection guidance
                designed with growers in mind.
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-cream/15 space-y-4 text-sm text-cream/85">
              <div className="flex items-center gap-3">
                <CloudSun size={18} className="text-terracotta shrink-0" />
                <span>Weather-driven frost risk assessments</span>
              </div>

              <div className="flex items-center gap-3">
                <Sprout size={18} className="text-terracotta shrink-0" />
                <span>Crop-specific protection plans</span>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck size={18} className="text-terracotta shrink-0" />
                <span>Secure Amazon Cognito authentication</span>
              </div>
            </div>
          </div>

          <div className="bg-cream p-8 md:p-12 lg:p-14 flex flex-col justify-center">
            <div className="w-12 h-12 bg-olive text-cream flex items-center justify-center mb-6">
              <ShieldCheck size={24} />
            </div>

            <p className="text-xs uppercase tracking-[0.2em] text-olive font-semibold">
              Grower Portal
            </p>

            <h2 className="font-editorial text-3xl text-espresso mt-2">
              Welcome to FrostGuard
            </h2>

            <p className="text-clay text-sm mt-3 leading-relaxed">
              Sign in to access your farm profile, live weather outlook,
              frost simulator, and AI-assisted protection plans.
            </p>

            <button
              onClick={() => auth.signinRedirect()}
              className="flex items-center justify-center gap-3 w-full mt-8 bg-espresso hover:bg-espresso-dark text-cream text-xs uppercase tracking-[0.18em] font-semibold py-4 transition"
            >
              <LogIn size={18} />
              Secure Sign In
            </button>

            <div className="mt-6 bg-sage border border-olive/25 p-4 text-xs text-olive-dark leading-relaxed">
              Access is restricted to authorized demonstration accounts.
            </div>

            <p className="text-[11px] uppercase tracking-[0.14em] text-clay mt-8 text-center">
              Powered by AWS & Amazon Bedrock
            </p>
          </div>

        </div>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 bg-ivory border-b border-rule px-6 py-3 lg:ml-64">

        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] font-semibold text-olive">
          <ShieldCheck size={15} />
          <span>Authenticated Session</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-clay font-medium">
            {auth.user?.profile?.['cognito:username'] ||
              'Authorized user'}
          </span>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] font-semibold text-rust hover:bg-rust/10 border border-rust/30 px-3 py-1.5 transition"
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>

      </div>

      {children}
    </>
  )
}

export default AuthGate
