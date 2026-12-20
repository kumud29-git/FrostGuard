import { ShieldAlert, Thermometer, Sprout } from 'lucide-react'

const riskStyles = {
  none: {
    label: 'Low Risk',
    color: 'text-emerald-700 bg-emerald-50',
  },
  watch: {
    label: 'Frost Watch',
    color: 'text-amber-700 bg-amber-50',
  },
  warning: {
    label: 'Frost Warning',
    color: 'text-red-700 bg-red-50',
  },
  unknown: {
    label: 'Unverified Risk',
    color: 'text-slate-600 bg-slate-100',
  },
}

export default function RiskCard({ assessment, farm }) {
  const plan = assessment?.plan
  const risk = riskStyles[plan?.risk_level] || riskStyles.unknown

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-slate-500">Frost Risk</p>
          <ShieldAlert size={22} className="text-slate-500" />
        </div>

        <span className={`inline-block px-3 py-2 rounded-lg font-bold ${risk.color}`}>
          {plan ? risk.label : 'Not Assessed'}
        </span>

        <p className="text-xs text-slate-500 mt-4">
          {assessment?.simulated
            ? 'Simulated risk classification'
            : plan?.threshold_status || 'Run an assessment'}
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-slate-500">Minimum Temperature</p>
          <Thermometer size={22} className="text-blue-500" />
        </div>

        <h2 className="text-4xl font-bold text-slate-800">
          {plan?.min_temp_c != null
            ? `${plan.min_temp_c}°C`
            : '—'}
        </h2>

        <p className="text-xs text-slate-500 mt-4">
          {assessment?.simulated
            ? 'Simulated temperature'
            : 'Minimum in retrieved weather window'}
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-slate-500">Crop Profile</p>
          <Sprout size={22} className="text-emerald-600" />
        </div>

        <h2 className="text-3xl font-bold capitalize text-slate-800">
          {farm?.crop || '—'}
        </h2>

        <p className="text-sm text-slate-500 capitalize mt-3">
          {farm?.growth_stage || 'Unknown'} stage
        </p>
      </div>

    </div>
  )
}