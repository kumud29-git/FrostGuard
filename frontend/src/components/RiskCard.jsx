import { ShieldAlert, Thermometer, Sprout, CalendarClock } from 'lucide-react'

const riskStyles = {
  none: {
    label: 'Low Risk',
    badge: 'bg-olive text-cream',
    border: 'border-t-olive',
    accent: 'text-olive',
    summary: 'Forecast remains above demo watch threshold.',
  },
  watch: {
    label: 'Frost Watch',
    badge: 'bg-terracotta text-cream',
    border: 'border-t-terracotta',
    accent: 'text-terracotta',
    summary: 'Near-freezing temperatures detected; prepare protection.',
  },
  warning: {
    label: 'Frost Warning',
    badge: 'bg-rust text-cream',
    border: 'border-t-rust',
    accent: 'text-rust',
    summary: 'Freezing temperatures detected; review protection plan.',
  },
  unknown: {
    label: 'Unverified Risk',
    badge: 'bg-sand text-clay',
    border: 'border-t-rule',
    accent: 'text-clay',
    summary: 'Run an assessment to evaluate frost risk.',
  },
}

export default function RiskCard({ assessment, farm }) {
  const plan = assessment?.plan
  const riskLevel = plan?.risk_level || assessment?.risk_level
  const risk = riskStyles[riskLevel] || riskStyles.unknown
  const isSimulated = Boolean(assessment?.simulated)

  const minTempTime = plan?.min_temp_time
    ? new Date(plan.min_temp_time).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

      {/* Frost Risk Visibility */}
      <div className={`bg-ivory border border-rule border-t-4 ${risk.border} p-6 flex flex-col justify-between`}>
        <div className="flex items-center justify-between mb-5">
          <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-clay">
            Frost Risk Status
          </p>
          <ShieldAlert size={20} className={risk.accent} />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-block px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] font-bold ${plan ? risk.badge : 'bg-sand text-clay'}`}>
              {plan ? risk.label : 'Not Assessed'}
            </span>

            {assessment && (
              <span className={`inline-block px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-semibold border ${
                isSimulated
                  ? 'border-terracotta/50 text-terracotta-dark bg-terracotta/10'
                  : 'border-olive/40 text-olive-dark bg-sage'
              }`}>
                {isSimulated ? 'Simulated' : 'Live'}
              </span>
            )}
          </div>

          <p className="text-xs text-clay mt-4 leading-relaxed">
            {plan ? risk.summary : 'No assessment run yet for this farm.'}
          </p>
        </div>

        {plan?.threshold_status && (
          <p className="text-[10px] uppercase tracking-[0.12em] text-clay/80 mt-4 pt-3 border-t border-rule/70">
            Threshold: {plan.threshold_status.replaceAll('_', ' ')}
          </p>
        )}
      </div>

      {/* Minimum Temperature */}
      <div className="bg-ivory border border-rule border-t-4 border-t-terracotta p-6 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-5">
          <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-clay">
            Minimum Temperature
          </p>
          <Thermometer size={20} className="text-terracotta" />
        </div>

        <div>
          <h2 className="font-editorial text-5xl font-semibold text-espresso leading-none">
            {plan?.min_temp_c != null
              ? `${plan.min_temp_c}°C`
              : '—'}
          </h2>

          <p className="text-xs text-clay mt-4 leading-relaxed">
            {isSimulated
              ? 'Synthetic minimum temperature scenario'
              : 'Lowest temperature in retrieved weather window'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-clay mt-4 pt-3 border-t border-rule/70">
          <CalendarClock size={13} className="text-terracotta shrink-0" />
          <span>
            {minTempTime
              ? `Expected around ${minTempTime}`
              : 'Timestamp shown after assessment'}
          </span>
        </div>
      </div>

      {/* Crop Profile */}
      <div className="bg-ivory border border-rule border-t-4 border-t-olive p-6 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-5">
          <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-clay">
            Crop Profile
          </p>
          <Sprout size={20} className="text-olive" />
        </div>

        <div>
          <h2 className="font-editorial text-3xl font-semibold capitalize text-espresso leading-tight">
            {farm?.crop || '—'}
          </h2>

          <p className="text-sm text-clay capitalize mt-2">
            {farm?.growth_stage || 'Unknown'} stage
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-rule/70 text-[11px] text-olive-dark font-medium">
          <span>
            Irrigation: {farm?.irrigation_available ? 'Available' : 'Not listed'}
          </span>
          {farm?.monitoring_enabled && (
            <span className="text-clay">· 6h Auto</span>
          )}
        </div>
      </div>

    </div>
  )
}
