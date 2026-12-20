import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, LoaderCircle, X } from 'lucide-react'

import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Registration from './pages/Registration'
import History from './pages/History'

import { api } from './services/api'

const DEMO_FARM_ID = import.meta.env.VITE_DEMO_FARM_ID

function App() {
  const [page, setPage] = useState('dashboard')
  const [farm, setFarm] = useState(null)
  const [assessment, setAssessment] = useState(null)
  const [assessments, setAssessments] = useState([])

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [busyLabel, setBusyLabel] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [error, setError] = useState('')

  // Load the existing farm and its assessment history.
  useEffect(() => {
    let cancelled = false

    async function initialize() {
      try {
        const farmId =
          localStorage.getItem('frostguard_farm_id') ||
          DEMO_FARM_ID

        if (!farmId) {
          if (!cancelled) setPage('registration')
          return
        }

        const farmData = await api.getFarm(farmId)

        if (cancelled) return

        setFarm(farmData)

        const history = await api.getAssessments(farmId)

        if (cancelled) return

        setAssessments(history.assessments || [])

        // Prefer the latest non-simulated assessment.
        const latestLive = history.assessments?.find(
          (item) => !item.simulated
        )

        setAssessment(latestLive || null)

      } catch (err) {
        if (!cancelled) setError(err.message)

      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    initialize()

    return () => {
      cancelled = true
    }
  }, [])

  // Run real weather assessment.
  async function handleAssess() {
    if (!farm || busy) return

    setBusy(true)
    setBusyLabel('Fetching live weather and generating AI protection plan...')
    setError('')
    setFeedback(null)

    try {
      const result = await api.assessFarm(farm.farm_id)

      setAssessment(result)

      setAssessments((previous) => [
        result,
        ...previous.filter(
          (item) => item.assessment_id !== result.assessment_id
        ),
      ].slice(0, 20))

      setFeedback({
        title: 'Live Assessment Completed',
        message: `Risk level: ${(result.risk_level || 'unknown').toUpperCase()}${
          result.plan?.min_temp_c != null ? ` · Min temp: ${result.plan.min_temp_c}°C` : ''
        }`,
      })

    } catch (err) {
      setError(err.message)

    } finally {
      setBusy(false)
      setBusyLabel('')
    }
  }

  // Run frost simulation.
  async function handleSimulate(temperature) {
    if (!farm || busy) return

    setBusy(true)
    setBusyLabel(`Running synthetic frost scenario at ${temperature}°C...`)
    setError('')
    setFeedback(null)

    try {
      const result = await api.simulateFrost(
        farm.farm_id,
        temperature
      )

      setAssessment(result)

      setAssessments((previous) => [
        result,
        ...previous.filter(
          (item) => item.assessment_id !== result.assessment_id
        ),
      ].slice(0, 20))

      setFeedback({
        title: 'Frost Simulation Completed',
        message: `Synthetic scenario (${temperature}°C) evaluated as ${(result.risk_level || 'unknown').toUpperCase()}.`,
      })

    } catch (err) {
      setError(err.message)

    } finally {
      setBusy(false)
      setBusyLabel('')
    }
  }

  // Register a new farm.
  async function handleRegister(formData) {
    if (busy) return

    setBusy(true)
    setBusyLabel('Registering farm profile...')
    setError('')
    setFeedback(null)

    try {
      const result = await api.registerFarm(formData)

      setFarm(result)
      setAssessment(null)
      setAssessments([])

      localStorage.setItem(
        'frostguard_farm_id',
        result.farm_id
      )

      setPage('dashboard')
      setFeedback({
        title: 'Farm Registered',
        message: `${result.farmer_name}'s ${result.crop} farm is ready. Run a live assessment to check frost risk.`,
      })

    } catch (err) {
      setError(err.message)

    } finally {
      setBusy(false)
      setBusyLabel('')
    }
  }

  // Retrieve updated assessment history.
  async function handleRefreshHistory() {
    if (!farm || busy) return

    setBusy(true)
    setBusyLabel('Refreshing assessment records...')
    setError('')

    try {
      const result = await api.getAssessments(farm.farm_id)

      setAssessments(result.assessments || [])

    } catch (err) {
      setError(err.message)

    } finally {
      setBusy(false)
      setBusyLabel('')
    }
  }

  // Display a historical assessment.
  function handleSelectAssessment(item) {
    setAssessment(item)
    setFeedback(null)
    setPage('dashboard')
  }

  function handleNavigation(nextPage) {
    if (busy) return

    setError('')
    setFeedback(null)
    setPage(nextPage)

    if (nextPage === 'history') {
      handleRefreshHistory()
    }
  }

  return (
    <div className="min-h-screen bg-cream text-umber">

      <Sidebar
        page={page}
        setPage={handleNavigation}
        farm={farm}
      />

      <main className="lg:ml-64 p-5 md:p-8 xl:p-10">

        <div className="max-w-7xl mx-auto">

          {/* In-progress live feedback */}
          {busy && busyLabel && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-3 bg-espresso text-cream border border-espresso-dark px-5 py-3.5 mb-6"
            >
              <LoaderCircle size={18} className="animate-spin text-terracotta shrink-0" />
              <p className="text-xs uppercase tracking-[0.12em] font-semibold">
                {busyLabel}
              </p>
            </div>
          )}

          {/* Success feedback notification */}
          {!busy && feedback && (
            <div
              role="status"
              className="flex items-start gap-3 bg-sage border border-olive/40 text-olive-dark px-5 py-4 mb-6"
            >
              <CheckCircle2 size={20} className="shrink-0 mt-0.5 text-olive" />

              <div className="flex-1">
                <p className="text-xs uppercase tracking-[0.14em] font-bold">
                  {feedback.title}
                </p>

                <p className="text-xs mt-1 text-olive-dark/90">
                  {feedback.message}
                </p>
              </div>

              <button
                aria-label="Dismiss notification"
                onClick={() => setFeedback(null)}
                className="text-olive-dark/70 hover:text-olive-dark"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Error notification */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 bg-rust/10 border border-rust/40 text-rust px-5 py-4 mb-6"
            >
              <AlertCircle size={20} className="shrink-0 mt-0.5" />

              <div className="flex-1">
                <p className="text-xs uppercase tracking-[0.14em] font-bold">
                  Something went wrong
                </p>

                <p className="text-xs mt-1">
                  {error}
                </p>
              </div>

              <button
                aria-label="Dismiss error"
                onClick={() => setError('')}
                className="text-rust/80 hover:text-rust"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Loading indicator */}
          {loading ? (
            <div className="min-h-[70vh] flex flex-col justify-center items-center gap-4">

              <LoaderCircle
                size={36}
                className="animate-spin text-olive"
              />

              <p className="text-xs uppercase tracking-[0.18em] text-clay font-semibold">
                Loading FrostGuard AI...
              </p>

            </div>
          ) : (
            <>
              {page === 'dashboard' && (
                <Dashboard
                  farm={farm}
                  assessment={assessment}
                  busy={busy}
                  onAssess={handleAssess}
                  onSimulate={handleSimulate}
                />
              )}

              {page === 'registration' && (
                <Registration
                  onRegister={handleRegister}
                  busy={busy}
                />
              )}

              {page === 'history' && (
                <History
                  assessments={assessments}
                  onRefresh={handleRefreshHistory}
                  onSelect={handleSelectAssessment}
                  busy={busy}
                />
              )}
            </>
          )}

        </div>
      </main>
    </div>
  )
}

export default App
