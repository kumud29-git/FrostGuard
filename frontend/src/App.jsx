import { useEffect, useState } from 'react'
import { AlertCircle, LoaderCircle, X } from 'lucide-react'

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
    setError('')

    try {
      const result = await api.assessFarm(farm.farm_id)

      setAssessment(result)

      setAssessments((previous) => [
        result,
        ...previous.filter(
          (item) => item.assessment_id !== result.assessment_id
        ),
      ].slice(0, 20))

    } catch (err) {
      setError(err.message)

    } finally {
      setBusy(false)
    }
  }

  // Run frost simulation.
  async function handleSimulate(temperature) {
    if (!farm || busy) return

    setBusy(true)
    setError('')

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

    } catch (err) {
      setError(err.message)

    } finally {
      setBusy(false)
    }
  }

  // Register a new farm.
  async function handleRegister(formData) {
    if (busy) return

    setBusy(true)
    setError('')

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

    } catch (err) {
      setError(err.message)

    } finally {
      setBusy(false)
    }
  }

  // Retrieve updated assessment history.
  async function handleRefreshHistory() {
    if (!farm || busy) return

    setBusy(true)
    setError('')

    try {
      const result = await api.getAssessments(farm.farm_id)

      setAssessments(result.assessments || [])

    } catch (err) {
      setError(err.message)

    } finally {
      setBusy(false)
    }
  }

  // Display a historical assessment.
  function handleSelectAssessment(item) {
    setAssessment(item)
    setPage('dashboard')
  }

  function handleNavigation(nextPage) {
    if (busy) return

    setError('')
    setPage(nextPage)

    if (nextPage === 'history') {
      handleRefreshHistory()
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f7f5]">

      <Sidebar
        page={page}
        setPage={handleNavigation}
        farm={farm}
      />

      <main className="lg:ml-64 p-5 md:p-8 xl:p-10">

        <div className="max-w-7xl mx-auto">

          {/* Error notification */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 mb-6"
            >
              <AlertCircle size={22} className="shrink-0" />

              <div className="flex-1">
                <p className="font-bold">
                  Something went wrong
                </p>

                <p className="text-sm mt-1">
                  {error}
                </p>
              </div>

              <button
                aria-label="Dismiss error"
                onClick={() => setError('')}
              >
                <X size={20} />
              </button>
            </div>
          )}

          {/* Loading indicator */}
          {loading ? (
            <div className="min-h-[70vh] flex flex-col justify-center items-center gap-4">

              <LoaderCircle
                size={40}
                className="animate-spin text-emerald-700"
              />

              <p className="text-slate-500">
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