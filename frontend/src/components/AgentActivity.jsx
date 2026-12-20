import {
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Circle,
} from 'lucide-react'

const stepNames = {
  load_farm: 'Retrieve Farm Profile',
  fetch_weather: 'Fetch Weather Data',
  simulate_weather: 'Simulate Temperature Change',
  risk_check: 'Evaluate Frost Risk',
  retrieve_cards: 'Retrieve Agricultural Knowledge',
  llm_attempt_1: 'Generate AI Recommendations',
  llm_attempt_2: 'Retry AI Generation',
  validate: 'Validate Response and Citations',
  build_plan: 'Build Protection Plan',
}

export default function AgentActivity({ assessment }) {
  const events = assessment?.events || []

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6">

      <div className="flex items-center gap-3 mb-6">
        <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl">
          <Activity size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold">AI Agent Activity</h2>
          <p className="text-xs text-slate-500">
            Actual backend workflow execution events
          </p>
        </div>
      </div>

      {events.length === 0 ? (
        <p className="text-sm text-slate-400">
          No assessment activity available.
        </p>
      ) : (
        <div className="space-y-5">
          {events.map((event, index) => {
            const Icon =
              event.status === 'succeeded'
                ? CheckCircle2
                : event.status === 'failed'
                  ? XCircle
                  : event.status === 'started'
                    ? Clock
                    : Circle

            const color =
              event.status === 'succeeded'
                ? 'text-emerald-600'
                : event.status === 'failed'
                  ? 'text-red-600'
                  : 'text-slate-400'

            return (
              <div key={index} className="flex gap-4">
                <Icon size={21} className={`${color} shrink-0 mt-1`} />

                <div className="flex-1 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {stepNames[event.step] || event.step}
                    </h3>

                    <span className={`text-xs capitalize ${color}`}>
                      {event.status}
                    </span>
                  </div>

                  {event.detail && (
                    <p className="text-xs text-slate-500 mt-2 break-words">
                      {event.detail}
                    </p>
                  )}

                  <p className="text-xs text-slate-400 mt-2">
                    {new Date(event.time).toLocaleString()}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}