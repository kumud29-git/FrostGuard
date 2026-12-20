import { useState } from 'react'
import {
  History as HistoryIcon,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react'

const riskColors = {
  warning: 'bg-rust text-cream',
  watch: 'bg-terracotta text-cream',
  none: 'bg-olive text-cream',
  unknown: 'bg-sand text-clay',
}

const filters = [
  { id: 'all', label: 'All Runs' },
  { id: 'live', label: 'Live Weather' },
  { id: 'simulated', label: 'Simulated' },
]

export default function History({
  assessments,
  onRefresh,
  onSelect,
  busy,
}) {
  const [filter, setFilter] = useState('all')

  const liveCount = assessments.filter((item) => !item.simulated).length
  const simulatedCount = assessments.filter((item) => item.simulated).length

  const filtered = assessments.filter((item) => {
    if (filter === 'live') return !item.simulated
    if (filter === 'simulated') return item.simulated
    return true
  })

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap justify-between items-end gap-4 pb-5 border-b border-rule">

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-terracotta">
            Monitoring Records
          </p>

          <h1 className="font-editorial text-4xl text-espresso mt-1.5">
            Assessment History
          </h1>

          <p className="text-sm text-clay mt-2">
            Review and compare live, simulated, and scheduled frost assessments.
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={busy}
          className="flex items-center gap-2 border border-espresso bg-ivory hover:bg-espresso hover:text-cream text-espresso px-5 py-3 text-xs uppercase tracking-[0.14em] font-semibold disabled:opacity-50 transition"
        >
          <RefreshCw
            size={15}
            className={busy ? 'animate-spin' : ''}
          />
          Refresh History
        </button>

      </header>

      {/* Live vs Simulated summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-ivory border border-rule p-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-clay font-semibold">
            Total Stored
          </p>
          <p className="font-editorial text-3xl text-espresso mt-1">
            {assessments.length}
          </p>
        </div>
        <div className="bg-sage border border-olive/30 p-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-olive-dark font-semibold">
            Live Weather Runs
          </p>
          <p className="font-editorial text-3xl text-olive-dark mt-1">
            {liveCount}
          </p>
        </div>
        <div className="bg-terracotta/15 border border-terracotta/40 p-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-terracotta-dark font-semibold">
            Simulated Scenarios
          </p>
          <p className="font-editorial text-3xl text-terracotta-dark mt-1">
            {simulatedCount}
          </p>
        </div>
      </div>

      <section className="bg-ivory border border-rule overflow-hidden">

        <div className="p-5 md:p-6 border-b border-rule flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <HistoryIcon size={20} className="text-olive" />

            <h2 className="font-editorial text-xl text-espresso">
              Recent Assessments ({filtered.length})
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setFilter(option.id)}
                className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] font-bold border transition ${
                  filter === option.id
                    ? 'bg-espresso text-cream border-espresso'
                    : 'bg-cream text-clay border-rule hover:border-terracotta'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-clay bg-cream/60">
            No assessment records match this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-sand/70 text-clay text-[10px] uppercase tracking-[0.16em] border-b border-rule">
                <tr>
                  <th className="p-4 font-semibold">Date & Time</th>
                  <th className="p-4 font-semibold">Source</th>
                  <th className="p-4 font-semibold">Risk</th>
                  <th className="p-4 font-semibold">Min Temp</th>
                  <th className="p-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.assessment_id}
                    className="border-t border-rule/70 hover:bg-cream transition"
                  >
                    <td className="p-4 whitespace-nowrap text-espresso text-xs font-medium">
                      {new Date(item.created_at).toLocaleString()}
                    </td>

                    <td className="p-4">
                      <span className={`capitalize px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-bold border ${
                        item.simulated
                          ? 'bg-terracotta/15 text-terracotta-dark border-terracotta/40'
                          : 'bg-sage text-olive-dark border-olive/30'
                      }`}>
                        {item.simulated ? `Simulated · ${item.trigger_type}` : `Live · ${item.trigger_type}`}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className={`uppercase tracking-[0.12em] px-2.5 py-1 text-[10px] font-bold ${
                        riskColors[item.risk_level] || riskColors.unknown
                      }`}>
                        {item.risk_level}
                      </span>
                    </td>

                    <td className="p-4 font-editorial text-lg text-espresso">
                      {item.plan?.min_temp_c != null
                        ? `${item.plan.min_temp_c}°C`
                        : '—'}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => onSelect(item)}
                        disabled={busy}
                        className="flex items-center gap-1 text-terracotta hover:text-espresso text-xs uppercase tracking-[0.12em] font-bold whitespace-nowrap disabled:opacity-50 transition"
                      >
                        View Plan
                        <ArrowUpRight size={14} />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        <p className="px-6 py-4 text-[11px] text-clay bg-cream/60 border-t border-rule">
          Showing up to 20 recent assessments stored in DynamoDB.
          Simulated assessments do not represent real weather alerts.
        </p>

      </section>
    </div>
  )
}
