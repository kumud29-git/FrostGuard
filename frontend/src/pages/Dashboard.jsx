import {
  MapPin,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Sprout,
  Droplets,
  Radio,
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
  const isSimulated = Boolean(assessment?.simulated)

  return (
    <div className="space-y-6">

      {/* Dashboard header */}
      <header className="flex flex-wrap justify-between items-end gap-4 pb-5 border-b border-rule">
        <div>
          <p className="text-[11px] font-semibold text-terracotta uppercase tracking-[0.2em]">
            Farm Intelligence
          </p>

          <h1 className="font-editorial text-4xl text-espresso mt-1.5 leading-tight">
            Farm Overview
          </h1>

          <p className="text-sm text-clay mt-2 max-w-xl">
            Monitor overnight frost conditions, review AI-assisted crop protection
            guidance, and explore temperature scenarios.
          </p>
        </div>

        <button
          onClick={onAssess}
          disabled={busy || !farm}
          className="flex items-center gap-2.5 bg-espresso hover:bg-espresso-dark text-cream px-6 py-3.5 text-xs uppercase tracking-[0.16em] font-semibold disabled:opacity-50 transition"
        >
          <RefreshCw
            size={16}
            className={busy ? 'animate-spin' : ''}
          />

          {busy ? 'Assessing...' : 'Run Live Assessment'}
        </button>
      </header>

      {/* Farm hero banner — Deep Espresso editorial block */}
      <section className="bg-espresso text-cream p-7 md:p-9 border border-espresso-dark">

        <div className="flex flex-wrap justify-between items-start gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-terracotta font-semibold">
              Active Farm Profile
            </p>

            <h2 className="font-editorial text-3xl md:text-4xl mt-2 text-cream">
              {farm?.farmer_name || 'Welcome to FrostGuard'}
            </h2>

            <div className="flex items-center gap-2 text-cream/80 text-sm mt-3">
              <MapPin size={16} className="text-terracotta shrink-0" />
              <span>{farm?.location || 'No farm selected'}</span>
            </div>
          </div>

          {farm && (
            <div className="flex items-center gap-2 bg-cream/10 border border-cream/20 px-4 py-2.5 text-xs uppercase tracking-[0.12em] font-semibold text-cream">
              <ShieldCheck size={16} className="text-terracotta" />
              <span>AWS Backend Connected</span>
            </div>
          )}
        </div>

        {farm && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-7 pt-6 border-t border-cream/15">
            <div className="bg-cream/5 border border-cream/15 px-4 py-3 flex items-center gap-3">
              <Sprout size={18} className="text-terracotta shrink-0" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-cream/60">
                  Crop & Stage
                </p>
                <p className="text-sm font-medium capitalize text-cream mt-0.5">
                  {farm.crop} · {farm.growth_stage}
                </p>
              </div>
            </div>

            <div className="bg-cream/5 border border-cream/15 px-4 py-3 flex items-center gap-3">
              <Droplets size={18} className="text-terracotta shrink-0" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-cream/60">
                  Irrigation
                </p>
                <p className="text-sm font-medium text-cream mt-0.5">
                  {farm.irrigation_available ? 'Available' : 'Unavailable'}
                </p>
              </div>
            </div>

            <div className="bg-cream/5 border border-cream/15 px-4 py-3 flex items-center gap-3">
              <Radio size={18} className="text-terracotta shrink-0" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-cream/60">
                  Monitoring
                </p>
                <p className="text-sm font-medium text-cream mt-0.5">
                  {farm.monitoring_enabled ? 'Automated (6h)' : 'Manual only'}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Simulation disclaimer banner */}
      {isSimulated && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-terracotta/15 border border-terracotta text-umber p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle size={22} className="text-rust shrink-0 mt-0.5" />

            <div>
              <p className="text-xs uppercase tracking-[0.16em] font-bold text-rust">
                Simulation Mode Active
              </p>

              <p className="text-xs text-umber/90 mt-1 leading-relaxed max-w-2xl">
                This assessment uses synthetic temperatures and unvalidated
                demonstration thresholds. It is not a real frost warning.
              </p>
            </div>
          </div>

          <button
            onClick={onAssess}
            disabled={busy || !farm}
            className="bg-espresso hover:bg-espresso-dark text-cream text-[11px] uppercase tracking-[0.14em] font-semibold px-4 py-2.5 disabled:opacity-50 transition shrink-0"
          >
            Switch to Live Check
          </button>
        </div>
      )}

      {/* Assessment metadata bar */}
      {assessment && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-sand/60 border border-rule px-4 py-3 text-xs text-clay">
          <div className="flex flex-wrap items-center gap-2.5">
            <Clock size={15} className="text-espresso shrink-0" />
            <span>
              Assessed: <strong className="text-espresso font-medium">{new Date(assessment.created_at).toLocaleString()}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`uppercase tracking-[0.14em] font-bold px-2.5 py-1 text-[10px] border ${
              isSimulated
                ? 'bg-terracotta/15 text-terracotta-dark border-terracotta/40'
                : 'bg-sage text-olive-dark border-olive/30'
            }`}>
              {isSimulated ? 'Simulated Run' : 'Live Weather Run'}
            </span>
            <span className="capitalize bg-ivory border border-rule px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] font-semibold text-clay">
              {assessment.trigger_type}
            </span>
          </div>
        </div>
      )}

      {/* Risk metrics */}
      <RiskCard assessment={assessment} farm={farm} />

      {/* Temperature visualization */}
      <WeatherChart assessment={assessment} />

      {/* Protection plan + Frost simulator editorial pairing */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-6 items-start">

        <ProtectionPlan assessment={assessment} />

        <FrostSimulator
          onSimulate={onSimulate}
          busy={busy}
          disabled={!farm}
        />

      </div>

      {/* Agent workflow timeline */}
      <AgentActivity assessment={assessment} />

      {/* Editorial footer band */}
      <footer className="bg-espresso text-cream/80 px-6 py-6 flex flex-wrap items-center justify-between gap-3 text-xs mt-8">
        <div>
          <span className="font-editorial text-lg text-cream mr-3">FrostGuard AI</span>
          <span className="text-cream/65">Agricultural decision-support prototype</span>
        </div>
        <span className="text-[10px] uppercase tracking-[0.18em] text-terracotta font-semibold">
          Amazon WinHacks · AWS & Bedrock
        </span>
      </footer>

    </div>
  )
}
