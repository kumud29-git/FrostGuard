import { useMemo } from 'react'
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

function EditorialTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  const temp = payload[0].value
  const status =
    temp <= 0
      ? { text: 'Freezing Zone (≤ 0°C)', color: 'text-rust' }
      : temp <= 3
        ? { text: 'Watch Zone (≤ 3°C)', color: 'text-terracotta' }
        : { text: 'Above Watch (> 3°C)', color: 'text-olive' }

  return (
    <div className="bg-espresso text-cream px-4 py-3 border border-cream/20 shadow-md">
      <p className="text-[10px] uppercase tracking-[0.14em] text-cream/70">
        {label}
      </p>
      <p className="font-editorial text-2xl text-cream mt-1">
        {temp}°C
      </p>
      <p className={`text-[10px] uppercase tracking-[0.12em] font-semibold mt-1 px-1.5 py-0.5 bg-cream inline-block ${status.color}`}>
        {status.text}
      </p>
    </div>
  )
}

export default function WeatherChart({ assessment }) {
  const forecast = assessment?.forecast

  const { data, stats } = useMemo(() => {
    const rows =
      forecast?.times?.map((time, index) => ({
        time: time.replace('T', ' '),
        temperature: forecast.temps_c[index],
      })) || []

    if (!rows.length) {
      return { data: rows, stats: null }
    }

    const temps = rows.map((row) => row.temperature)
    const min = Math.min(...temps)
    const max = Math.max(...temps)
    const avg = temps.reduce((sum, value) => sum + value, 0) / temps.length
    const freezingHours = temps.filter((value) => value <= 0).length

    return {
      data: rows,
      stats: {
        min: Number(min.toFixed(1)),
        max: Number(max.toFixed(1)),
        avg: Number(avg.toFixed(1)),
        freezingHours,
      },
    }
  }, [forecast])

  return (
    <section className="bg-ivory border border-rule p-6 md:p-7">

      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-rule/80 mb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-terracotta mb-1.5">
            Weather Intelligence
          </p>
          <div className="flex items-center gap-2.5">
            <CloudSnow size={20} className="text-espresso" />
            <h2 className="font-editorial text-2xl text-espresso">
              Temperature Outlook
            </h2>
          </div>

          <p className="text-xs text-clay mt-1.5">
            Hourly temperature trajectory across the retrieved weather window
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {forecast && (
            <span className={`text-[10px] uppercase tracking-[0.16em] font-bold px-3 py-1.5 border ${
              assessment.simulated
                ? 'bg-terracotta/15 text-terracotta-dark border-terracotta/40'
                : 'bg-sage text-olive-dark border-olive/30'
            }`}>
              {assessment.simulated ? 'Simulated Data' : 'Live · Open-Meteo'}
            </span>
          )}
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-cream border border-rule/80 px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-clay">
              Window Low
            </p>
            <p className={`font-editorial text-xl mt-1 ${stats.min <= 0 ? 'text-rust' : 'text-espresso'}`}>
              {stats.min}°C
            </p>
          </div>
          <div className="bg-cream border border-rule/80 px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-clay">
              Window High
            </p>
            <p className="font-editorial text-xl text-espresso mt-1">
              {stats.max}°C
            </p>
          </div>
          <div className="bg-cream border border-rule/80 px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-clay">
              Average
            </p>
            <p className="font-editorial text-xl text-espresso mt-1">
              {stats.avg}°C
            </p>
          </div>
          <div className="bg-cream border border-rule/80 px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-clay">
              Hours ≤ 0°C
            </p>
            <p className={`font-editorial text-xl mt-1 ${stats.freezingHours > 0 ? 'text-rust' : 'text-olive'}`}>
              {stats.freezingHours} hrs
            </p>
          </div>
        </div>
      )}

      {data.length > 0 ? (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="editorialTempFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C06A3E" stopOpacity={0.38} />
                  <stop offset="95%" stopColor="#F6E9DA" stopOpacity={0.05} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="#D8C3AD" strokeDasharray="3 3" vertical={false} />

              <XAxis
                dataKey="time"
                tick={{ fontSize: 10, fill: '#6E5649' }}
                axisLine={{ stroke: '#D8C3AD' }}
                tickLine={false}
                minTickGap={48}
              />

              <YAxis
                unit="°C"
                tick={{ fontSize: 11, fill: '#6E5649' }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip content={<EditorialTooltip />} />

              <ReferenceLine
                y={3}
                stroke="#556232"
                strokeDasharray="4 4"
                label={{
                  value: 'Watch 3°C',
                  position: 'insideTopRight',
                  fill: '#556232',
                  fontSize: 10,
                }}
              />

              <ReferenceLine
                y={0}
                stroke="#8C2D22"
                strokeDasharray="5 5"
                label={{
                  value: 'Frost 0°C',
                  position: 'insideBottomRight',
                  fill: '#8C2D22',
                  fontSize: 10,
                }}
              />

              <Area
                type="monotone"
                dataKey="temperature"
                stroke="#C06A3E"
                strokeWidth={2.5}
                fill="url(#editorialTempFill)"
                activeDot={{ r: 5, fill: '#3A1916', stroke: '#FBF4EC', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-64 bg-cream border border-dashed border-rule flex flex-col items-center justify-center text-center p-6">
          <CloudSnow size={28} className="text-clay/60 mb-3" />
          <p className="text-sm font-medium text-espresso">
            No temperature curve loaded yet
          </p>
          <p className="text-xs text-clay mt-1">
            Run a live assessment or test a frost scenario to display hourly data.
          </p>
        </div>
      )}

      {forecast && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-clay mt-5 pt-4 border-t border-rule/70">
          <p className="leading-relaxed">
            {forecast.note ||
              'Retrieved weather window may include elapsed hours of today.'}
            {' '}Reference lines (0°C / 3°C) are unvalidated demonstration thresholds.
          </p>
          <div className="flex items-center gap-4 shrink-0 text-[10px] uppercase tracking-[0.12em] font-semibold">
            <span className="flex items-center gap-1.5 text-terracotta">
              <span className="w-3 h-0.5 bg-terracotta inline-block" /> Temp
            </span>
            <span className="flex items-center gap-1.5 text-olive">
              <span className="w-3 h-0.5 border-t border-dashed border-olive inline-block" /> 3°C
            </span>
            <span className="flex items-center gap-1.5 text-rust">
              <span className="w-3 h-0.5 border-t border-dashed border-rust inline-block" /> 0°C
            </span>
          </div>
        </div>
      )}
    </section>
  )
}
