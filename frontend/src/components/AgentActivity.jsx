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

  const succeededCount = events.filter((e) => e.status === 'succeeded').length
  const failedCount = events.filter((e) => e.status === 'failed').length

  return (
    <section className="bg-ivory border border-rule p-6 md:p-7">

      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-rule/80 mb-6">
        <div className="flex items-center gap-3.5">
          <div className="bg-olive text-cream p-3 shrink-0">
            <Activity size={21} />
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-olive">
              Orchestration Trace
            </p>
            <h2 className="font-editorial text-2xl text-espresso mt-0.5">
              AI Agent Activity Timeline
            </h2>
            <p className="text-xs text-clay mt-0.5">
              Actual backend workflow execution events
            </p>
          </div>
        </div>

        {events.length > 0 && (
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] font-bold">
            <span className="bg-sage text-olive-dark border border-olive/30 px-2.5 py-1.5">
              {succeededCount} Succeeded
            </span>
            {failedCount > 0 && (
              <span className="bg-rust/10 text-rust border border-rust/30 px-2.5 py-1.5">
                {failedCount} Failed
              </span>
            )}
          </div>
        )}
      </div>

      {events.length === 0 ? (
        <div className="bg-cream border border-dashed border-rule p-8 text-center">
          <Activity size={26} className="text-clay/60 mx-auto mb-3" />
          <p className="text-sm font-medium text-espresso">
            No workflow trace available
          </p>
          <p className="text-xs text-clay mt-1">
            Each live assessment or simulation logs every agent step here.
          </p>
        </div>
      ) : (
        <div className="relative pl-3">
          {/* Vertical hairline rail */}
          <div
            aria-hidden="true"
            className="absolute left-[22px] top-3 bottom-3 w-px bg-rule"
          />

          <div className="space-y-4">
            {events.map((event, index) => {
              const Icon =
                event.status === 'succeeded'
                  ? CheckCircle2
                  : event.status === 'failed'
                    ? XCircle
                    : event.status === 'started'
                      ? Clock
                      : Circle

              const statusBadge =
                event.status === 'succeeded'
                  ? 'bg-sage text-olive-dark border-olive/30'
                  : event.status === 'failed'
                    ? 'bg-rust/10 text-rust border-rust/30'
                    : event.status === 'started'
                      ? 'bg-terracotta/10 text-terracotta-dark border-terracotta/30'
                      : 'bg-sand text-clay border-rule'

              const iconColor =
                event.status === 'succeeded'
                  ? 'text-olive'
                  : event.status === 'failed'
                    ? 'text-rust'
                    : event.status === 'started'
                      ? 'text-terracotta'
                      : 'text-clay'

              return (
                <div key={index} className="relative flex gap-4 items-start">
                  <div className="relative z-10 bg-ivory p-1 border border-rule shrink-0 mt-1">
                    <Icon size={16} className={iconColor} />
                  </div>

                  <div className="flex-1 bg-cream border border-rule/80 px-4 py-3.5 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono text-clay">
                          #{String(index + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-sm font-semibold text-espresso">
                          {stepNames[event.step] || event.step}
                        </h3>
                      </div>

                      <span className={`text-[10px] uppercase tracking-[0.14em] font-bold px-2 py-0.5 border ${statusBadge}`}>
                        {event.status}
                      </span>
                    </div>

                    {event.detail && (
                      <p className="text-xs text-clay mt-2 break-words leading-relaxed font-mono bg-ivory/70 border border-rule/50 px-2.5 py-1.5">
                        {event.detail}
                      </p>
                    )}

                    <p className="text-[11px] text-clay/80 mt-2">
                      {new Date(event.time).toLocaleString()}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
