import { useState } from 'react'
import { Snowflake, FlaskConical } from 'lucide-react'

export default function FrostSimulator({ onSimulate, busy, disabled }) {
  const [temperature, setTemperature] = useState(-1)

  return (
    <section className="bg-[#123b30] text-white rounded-2xl p-6">

      <div className="flex items-center gap-3 mb-4">
        <div className="bg-white/10 p-3 rounded-xl">
          <FlaskConical size={24} className="text-cyan-200" />
        </div>

        <div>
          <h2 className="font-bold text-lg">Frost Simulator</h2>
          <p className="text-xs text-emerald-200">
            Emergency scenario testing
          </p>
        </div>
      </div>

      <p className="text-sm text-emerald-100 leading-relaxed">
        Simulate a change in minimum temperature and observe
        how FrostGuard responds.
      </p>

      <div className="text-center my-7">
        <Snowflake size={32} className="mx-auto text-cyan-200 mb-3" />

        <p className="text-5xl font-bold">
          {temperature}°C
        </p>

        <p className="text-xs text-emerald-200 mt-2">
          Simulated minimum temperature
        </p>
      </div>

      <input
        type="range"
        aria-label="Simulated minimum temperature"
        min="-10"
        max="10"
        step="0.5"
        value={temperature}
        onChange={(event) => setTemperature(Number(event.target.value))}
        className="w-full accent-cyan-300"
        disabled={busy || disabled}
      />

      <div className="flex justify-between text-xs text-emerald-200 mt-2">
        <span>-10°C</span>
        <span>0°C</span>
        <span>10°C</span>
      </div>

      <button
        onClick={() => onSimulate(temperature)}
        disabled={busy || disabled}
        className="w-full bg-cyan-200 text-emerald-950 rounded-xl py-3 font-bold mt-6 hover:bg-cyan-100 disabled:opacity-50 transition"
      >
        {busy ? 'Processing...' : 'Run Frost Simulation'}
      </button>

      <p className="text-xs text-emerald-200 mt-4 leading-relaxed">
        Demonstration only. Uses synthetic temperatures and
        unvalidated frost risk thresholds.
      </p>

    </section>
  )
}