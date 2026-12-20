import { useState } from 'react'
import { Snowflake, FlaskConical } from 'lucide-react'

const presets = [
  { label: 'Severe', value: -4 },
  { label: 'Frost', value: -1 },
  { label: 'Watch', value: 2 },
  { label: 'Safe', value: 6 },
]

export default function FrostSimulator({ onSimulate, busy, disabled }) {
  const [temperature, setTemperature] = useState(-1)

  const previewRisk =
    temperature <= 0
      ? { label: 'Warning Zone', detail: '≤ 0°C demo threshold', color: 'bg-rust text-cream' }
      : temperature <= 3
        ? { label: 'Watch Zone', detail: '≤ 3°C demo threshold', color: 'bg-terracotta text-cream' }
        : { label: 'Low Risk Zone', detail: '> 3°C demo threshold', color: 'bg-cream/20 text-cream' }

  return (
    <section className="bg-olive text-cream p-6 md:p-7 border border-olive-dark">

      <div className="flex items-center gap-3.5 pb-5 border-b border-cream/20 mb-5">
        <div className="bg-cream/15 p-3 shrink-0">
          <FlaskConical size={22} className="text-cream" />
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-cream/75 font-semibold">
            What-If Testing
          </p>
          <h2 className="font-editorial text-2xl text-cream mt-0.5">
            Frost Simulator
          </h2>
        </div>
      </div>

      <p className="text-xs text-cream/85 leading-relaxed">
        Simulate a drop in overnight minimum temperature and observe how
        FrostGuard classifies risk and builds a protection plan.
      </p>

      {/* Preset buttons */}
      <div className="grid grid-cols-4 gap-2 mt-5">
        {presets.map((preset) => {
          const active = temperature === preset.value
          return (
            <button
              key={preset.label}
              type="button"
              disabled={busy || disabled}
              onClick={() => setTemperature(preset.value)}
              className={`py-2 px-1 text-center border text-[10px] uppercase tracking-[0.12em] font-semibold transition disabled:opacity-50 ${
                active
                  ? 'bg-cream text-espresso border-cream'
                  : 'bg-olive-dark/40 text-cream/90 border-cream/25 hover:bg-cream/15'
              }`}
            >
              <span className="block">{preset.label}</span>
              <span className="font-editorial text-sm normal-case block mt-0.5">
                {preset.value}°C
              </span>
            </button>
          )
        })}
      </div>

      <div className="text-center my-7 py-5 bg-olive-dark/35 border border-cream/15">
        <Snowflake size={26} className="mx-auto text-cream/85 mb-2" />

        <p className="font-editorial text-6xl text-cream leading-none">
          {temperature}°C
        </p>

        <div className="mt-3 flex flex-col items-center gap-1.5">
          <span className={`text-[10px] uppercase tracking-[0.15em] font-bold px-2.5 py-1 ${previewRisk.color}`}>
            {previewRisk.label}
          </span>
          <p className="text-[11px] text-cream/70">
            {previewRisk.detail}
          </p>
        </div>
      </div>

      <input
        type="range"
        aria-label="Simulated minimum temperature"
        min="-10"
        max="10"
        step="0.5"
        value={temperature}
        onChange={(event) => setTemperature(Number(event.target.value))}
        className="w-full editorial-slider"
        disabled={busy || disabled}
      />

      <div className="flex justify-between text-[11px] text-cream/75 mt-2 font-medium">
        <span>-10°C</span>
        <span>0°C</span>
        <span>10°C</span>
      </div>

      <button
        onClick={() => onSimulate(temperature)}
        disabled={busy || disabled}
        className="w-full bg-cream text-espresso hover:bg-sand text-xs uppercase tracking-[0.18em] py-4 font-bold mt-6 disabled:opacity-50 transition"
      >
        {busy ? 'Running Simulation...' : 'Run Frost Simulation'}
      </button>

      <p className="text-[11px] text-cream/75 mt-4 leading-relaxed">
        Demonstration only. Uses synthetic temperatures and unvalidated
        frost risk thresholds.
      </p>

    </section>
  )
}
