import {
  MapPin,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Clock,
} from 'lucide-react'

import RiskCard from '../components/RiskCard'
import WeatherChart from '../components/WeatherChart'
import ProtectionPlan from '../components/ProtectionPlan'
import FrostSimulator from '../components/FrostSimulator'
import AgentActivity from '../components/AgentActivity'

export default function Dashboard({
  farm,
  assessment,
  busy,
  onAssess,
  onSimulate,
}) {
  return (
    <div className="space-y-6">

      {/* Dashboard header */}
      <header className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-700 tracking-wide">
            FARM INTELLIGENCE
          </p>

          <h1 className="text-3xl font-bold mt-2 text-emerald-950">
            Farm Overview
          </h1>

          <p className="text-slate-500 mt-2">
            Monitor frost conditions and explore crop protection strategies.
          </p>
        </div>

        <button
          onClick={onAssess}
          disabled={busy || !farm}
          className="flex items-center gap-2 bg-emerald-800 text-white px-5 py-3 rounded-xl font-semibold hover:bg-emerald-900 disabled:opacity-50 transition"
        >
          <RefreshCw
            size={18}
            className={busy ? 'animate-spin' : ''}
          />

          {busy ? 'Processing...' : 'Run Live Assessment'}
        </button>
      </header>

      {/* Farm information */}
      <section className="bg-[#123b30] rounded-2xl p-7 text-white">

        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <p className="text-emerald-200 text-sm">
              YOUR FARM
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {farm?.farmer_name || 'Welcome to FrostGuard'}
            </h2>

            <div className="flex items-center gap-2 text-emerald-100 mt-3">
              <MapPin size={18} />
              {farm?.location || 'No farm selected'}
            </div>
          </div>

          {farm && (
            <div className="flex items-center gap-2 bg-white/10 px-4 py-3 rounded-xl">
              <ShieldCheck size={20} className="text-emerald-300" />
              <span className="text-sm">
                AWS Backend Connected
              </span>
            </div>
          )}
        </div>

        {farm && (
          <div className="flex flex-wrap gap-3 mt-6">
            <span className="bg-white/10 px-3 py-2 rounded-lg text-sm capitalize">
              Crop: {farm.crop}
            </span>

            <span className="bg-white/10 px-3 py-2 rounded-lg text-sm capitalize">
              Stage: {farm.growth_stage}
            </span>

            <span className="bg-white/10 px-3 py-2 rounded-lg text-sm">
              Irrigation: {farm.irrigation_available ? 'Available' : 'Unavailable'}
            </span>
          </div>
        )}
      </section>

      {/* Simulation disclaimer */}
      {assessment?.simulated && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-xl">
          <AlertTriangle size={22} className="shrink-0" />

          <div>
            <p className="font-bold">
              Simulation Mode
            </p>

            <p className="text-sm mt-1">
              This assessment uses synthetic temperatures and
              unvalidated demonstration thresholds. It is not
              a real frost warning.
            </p>
          </div>
        </div>
      )}

      {/* Assessment timestamp */}
      {assessment && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Clock size={16} />

          <span>
            Assessment: {new Date(assessment.created_at).toLocaleString()}
          </span>

          <span className="capitalize bg-slate-200 px-2 py-1 rounded-md text-xs">
            {assessment.trigger_type}
          </span>
        </div>
      )}

      {/* Risk metrics */}
      <RiskCard assessment={assessment} farm={farm} />

      {/* Temperature visualization */}
      <WeatherChart assessment={assessment} />

      {/* Recommendations and simulator */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-6 items-start">

        <ProtectionPlan assessment={assessment} />

        <FrostSimulator
          onSimulate={onSimulate}
          busy={busy}
          disabled={!farm}
        />

      </div>

      {/* Agent workflow */}
      <AgentActivity assessment={assessment} />

      <footer className="text-center text-xs text-slate-400 py-4">
        FrostGuard AI · Amazon WinHacks · Agricultural decision-support prototype
      </footer>

    </div>
  )
}