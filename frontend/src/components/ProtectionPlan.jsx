import {
  BrainCircuit,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
} from 'lucide-react'

export default function ProtectionPlan({ assessment }) {
  const plan = assessment?.plan

  return (
    <section className="bg-ivory border border-rule p-6 md:p-7">

      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-rule/80 mb-6">
        <div className="flex items-center gap-3.5">
          <div className="bg-espresso text-cream p-3 shrink-0">
            <BrainCircuit size={22} />
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-terracotta">
              Guided Response
            </p>
            <h2 className="font-editorial text-2xl text-espresso mt-0.5">
              AI Protection Plan
            </h2>
            <p className="text-xs text-clay mt-0.5">
              Source-grounded agricultural recommendations
            </p>
          </div>
        </div>

        {plan && (
          <span className={`inline-block text-[10px] uppercase tracking-[0.15em] font-bold px-3 py-1.5 border ${
            plan.fallback
              ? 'bg-terracotta/10 text-terracotta-dark border-terracotta/40'
              : 'bg-sage text-olive-dark border-olive/30'
          }`}>
            {plan.fallback
              ? 'Fallback Guidance'
              : 'Amazon Bedrock'}
          </span>
        )}
      </div>

      {!plan ? (
        <div className="bg-cream border border-dashed border-rule p-8 text-center">
          <BrainCircuit size={28} className="text-clay/60 mx-auto mb-3" />
          <p className="text-sm font-medium text-espresso">
            No protection plan generated yet
          </p>
          <p className="text-xs text-clay mt-1">
            Run a live weather assessment or frost simulation to receive tailored steps.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {plan.actions?.map((item, index) => (
              <div
                key={index}
                className="bg-cream border border-rule border-l-4 border-l-terracotta p-5"
              >
                <div className="flex items-start gap-4">
                  <div className="w-7 h-7 bg-espresso text-cream text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {String(index + 1).padStart(2, '0')}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-sm text-espresso leading-snug">
                        {item.action}
                      </h3>
                      <CheckCircle2
                        size={17}
                        className="text-olive shrink-0 mt-0.5"
                      />
                    </div>

                    <p className="text-xs text-clay mt-2.5 leading-relaxed">
                      {item.why}
                    </p>

                    {item.source_ids?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
                        <span className="text-[10px] uppercase tracking-[0.14em] text-clay font-semibold mr-1">
                          Sources:
                        </span>
                        {item.source_ids.map((id) => (
                          <span
                            key={id}
                            className="text-[10px] font-mono bg-ivory border border-rule px-2 py-0.5 text-olive-dark"
                          >
                            {id}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {!plan.actions?.length && (
              <div className="bg-cream border border-rule p-5 text-sm text-clay">
                No specific actions were generated for this temperature outlook.
              </div>
            )}
          </div>

          {plan.sources?.length > 0 && (
            <div className="mt-7 pt-6 border-t border-rule/80">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen size={16} className="text-olive" />
                <h3 className="text-xs uppercase tracking-[0.16em] font-bold text-espresso">
                  Agricultural References
                </h3>
              </div>

              <div className="space-y-2.5">
                {plan.sources.map((source) => (
                  <a
                    key={source.record_id}
                    href={source.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-wrap items-center justify-between gap-2 bg-cream hover:bg-sand/70 border border-rule px-4 py-3 text-xs text-espresso transition group"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <ExternalLink size={14} className="text-terracotta shrink-0" />
                      <span className="font-medium group-hover:underline truncate">
                        {source.source_name}
                      </span>
                    </span>
                    <span className="text-[10px] font-mono text-clay shrink-0">
                      {source.source_date ? `${source.source_date} · ` : ''}
                      {source.record_id}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="bg-sand/70 border border-terracotta/40 text-umber p-4 mt-6">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] font-bold text-espresso mb-2">
              <AlertTriangle size={15} className="text-rust shrink-0" />
              Important Limitations
            </div>

            <p className="text-xs leading-relaxed text-umber/90">
              {plan.uncertainty}
            </p>

            <p className="text-[11px] mt-2 text-clay">
              Prototype decision-support guidance only. Consult a qualified
              agricultural advisor before taking field action.
            </p>
          </div>
        </>
      )}
    </section>
  )
}
