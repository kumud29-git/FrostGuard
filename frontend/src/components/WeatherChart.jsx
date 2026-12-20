import { CloudSnow } from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'

export default function WeatherChart({ assessment }) {
  const forecast = assessment?.forecast

  const data = forecast?.times?.map((time, index) => ({
    time: time.replace('T', ' '),
    temperature: forecast.temps_c[index],
  })) || []

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6">

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <CloudSnow size={22} className="text-blue-500" />
            <h2 className="text-lg font-bold">
              Temperature Outlook
            </h2>
          </div>

          <p className="text-sm text-slate-500 mt-1">
            Hourly temperature data
          </p>
        </div>

        {forecast && (
          <span className={`text-xs font-semibold px-3 py-2 rounded-full ${
            assessment.simulated
              ? 'bg-amber-100 text-amber-800'
              : 'bg-blue-50 text-blue-700'
          }`}>
            {assessment.simulated ? 'SIMULATED DATA' : 'OPEN-METEO'}
          </span>
        )}
      </div>

      {data.length > 0 ? (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="temperatureFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              <XAxis
                dataKey="time"
                tick={{ fontSize: 10 }}
                minTickGap={45}
              />

              <YAxis
                unit="°C"
                tick={{ fontSize: 11 }}
              />

              <Tooltip
                formatter={(value) => [`${value}°C`, 'Temperature']}
              />

              <ReferenceLine
                y={0}
                stroke="#dc2626"
                strokeDasharray="5 5"
                label="0°C"
              />

              <Area
                type="monotone"
                dataKey="temperature"
                stroke="#2563eb"
                strokeWidth={2.5}
                fill="url(#temperatureFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-72 flex items-center justify-center text-slate-400">
          Run an assessment to display temperature data.
        </div>
      )}

      {forecast && (
        <p className="text-xs text-slate-500 mt-4">
          {forecast.note ||
            'Retrieved weather window may include elapsed hours of today.'}
          {' '}The 0°C reference line is not a validated crop-specific threshold.
        </p>
      )}
    </section>
  )
}