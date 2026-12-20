import {
  History as HistoryIcon,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react'

const riskColors = {
  warning: 'bg-red-100 text-red-700',
  watch: 'bg-amber-100 text-amber-700',
  none: 'bg-emerald-100 text-emerald-700',
  unknown: 'bg-slate-100 text-slate-600',
}

export default function History({
  assessments,
  onRefresh,
  onSelect,
  busy,
}) {
  return (
    <div className="space-y-6">

      <header className="flex flex-wrap justify-between items-center gap-4">

        <div>
          <p className="text-sm font-semibold text-emerald-700">
            MONITORING RECORDS
          </p>

          <h1 className="text-3xl font-bold text-emerald-950 mt-2">
            Assessment History
          </h1>

          <p className="text-slate-500 mt-2">
            Review previous live, simulated and scheduled assessments.
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={busy}
          className="flex items-center gap-2 border border-slate-300 bg-white rounded-xl px-4 py-3 font-semibold disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={busy ? 'animate-spin' : ''}
          />
          Refresh History
        </button>

      </header>

      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">

        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <HistoryIcon size={22} className="text-emerald-700" />

          <h2 className="font-bold">
            Recent Assessments ({assessments.length})
          </h2>
        </div>

        {assessments.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            No assessment records available.
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Risk</th>
                  <th className="p-4">Min Temp</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {assessments.map((item) => (
                  <tr
                    key={item.assessment_id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="p-4 whitespace-nowrap">
                      {new Date(item.created_at).toLocaleString()}
                    </td>

                    <td className="p-4">
                      <span className={`capitalize px-3 py-1 rounded-full text-xs font-semibold ${
                        item.simulated
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-50 text-blue-700'
                      }`}>
                        {item.trigger_type}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className={`capitalize px-3 py-1 rounded-full text-xs font-semibold ${
                        riskColors[item.risk_level] || riskColors.unknown
                      }`}>
                        {item.risk_level}
                      </span>
                    </td>

                    <td className="p-4 font-semibold">
                      {item.plan?.min_temp_c != null
                        ? `${item.plan.min_temp_c}°C`
                        : '—'}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => onSelect(item)}
                        disabled={busy}
                        className="flex items-center gap-1 text-emerald-700 font-semibold whitespace-nowrap disabled:opacity-50"
                      >
                        View Plan
                        <ArrowUpRight size={15} />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        <p className="p-4 text-xs text-slate-500 border-t border-slate-100">
          Showing up to 20 recent assessments stored in DynamoDB.
          Simulated assessments do not represent real weather alerts.
        </p>

      </section>
    </div>
  )
}