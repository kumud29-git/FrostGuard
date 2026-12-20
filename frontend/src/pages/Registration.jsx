import { useState } from 'react'
import { Sprout, MapPin, Droplets, Save } from 'lucide-react'

const initialForm = {
  farmer_name: '',
  crop: 'potato',
  growth_stage: 'vegetative',
  location: '',
  latitude: '',
  longitude: '',
  irrigation_available: false,
  available_resources: '',
  language: 'English',
  monitoring_enabled: true,
}

const inputStyle =
  'w-full border border-slate-300 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-emerald-500'

export default function Registration({ onRegister, busy }) {
  const [form, setForm] = useState(initialForm)

  function update(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    await onRegister({
      ...form,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      available_resources: form.available_resources
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    })
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      <header>
        <p className="text-sm font-semibold text-emerald-700">
          FARM MANAGEMENT
        </p>

        <h1 className="text-3xl font-bold text-emerald-950 mt-2">
          Register Your Farm
        </h1>

        <p className="text-slate-500 mt-2">
          Provide farm details to personalize frost assessments.
          Use synthetic information for this prototype.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-8"
      >

        {/* Basic information */}
        <section>
          <h2 className="flex items-center gap-2 font-bold text-lg mb-5">
            <Sprout size={22} className="text-emerald-700" />
            Farm Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <label className="block">
              <span className="text-sm font-medium block mb-2">
                Farmer Name
              </span>

              <input
                required
                value={form.farmer_name}
                onChange={(e) => update('farmer_name', e.target.value)}
                placeholder="Enter demo farmer name"
                className={inputStyle}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium block mb-2">
                Crop
              </span>

              <input
                required
                value={form.crop}
                onChange={(e) => update('crop', e.target.value)}
                placeholder="Example: potato"
                className={inputStyle}
              />

              <span className="text-xs text-slate-500">
                Potato is our tested demonstration crop.
              </span>
            </label>

            <label className="block">
              <span className="text-sm font-medium block mb-2">
                Growth Stage
              </span>

              <select
                value={form.growth_stage}
                onChange={(e) => update('growth_stage', e.target.value)}
                className={inputStyle}
              >
                <option value="seedling">Seedling</option>
                <option value="vegetative">Vegetative</option>
                <option value="flowering">Flowering</option>
                <option value="maturity">Maturity</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium block mb-2">
                Language
              </span>

              <input
                value="English"
                readOnly
                className={`${inputStyle} bg-slate-50`}
              />
            </label>

          </div>
        </section>

        {/* Location */}
        <section className="border-t border-slate-100 pt-6">

          <h2 className="flex items-center gap-2 font-bold text-lg mb-5">
            <MapPin size={22} className="text-emerald-700" />
            Farm Location
          </h2>

          <label className="block mb-5">
            <span className="text-sm font-medium block mb-2">
              Location
            </span>

            <input
              required
              value={form.location}
              onChange={(e) => update('location', e.target.value)}
              placeholder="Ludhiana, Punjab"
              className={inputStyle}
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <label className="block">
              <span className="text-sm font-medium block mb-2">
                Latitude
              </span>

              <input
                type="number"
                step="any"
                min="-90"
                max="90"
                required
                value={form.latitude}
                onChange={(e) => update('latitude', e.target.value)}
                placeholder="30.9"
                className={inputStyle}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium block mb-2">
                Longitude
              </span>

              <input
                type="number"
                step="any"
                min="-180"
                max="180"
                required
                value={form.longitude}
                onChange={(e) => update('longitude', e.target.value)}
                placeholder="75.85"
                className={inputStyle}
              />
            </label>

          </div>
        </section>

        {/* Resources */}
        <section className="border-t border-slate-100 pt-6">

          <h2 className="flex items-center gap-2 font-bold text-lg mb-5">
            <Droplets size={22} className="text-emerald-700" />
            Resources and Monitoring
          </h2>

          <label className="flex items-center gap-3 mb-5">
            <input
              type="checkbox"
              checked={form.irrigation_available}
              onChange={(e) => update('irrigation_available', e.target.checked)}
              className="w-5 h-5 accent-emerald-700"
            />

            Irrigation available
          </label>

          <label className="block mb-5">
            <span className="text-sm font-medium block mb-2">
              Available Resources
            </span>

            <textarea
              rows="3"
              value={form.available_resources}
              onChange={(e) => update('available_resources', e.target.value)}
              placeholder="Straw mulch, sprinkler irrigation, crop covers"
              className={inputStyle}
            />

            <span className="text-xs text-slate-500">
              Separate each resource with a comma.
            </span>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={form.monitoring_enabled}
              onChange={(e) => update('monitoring_enabled', e.target.checked)}
              className="w-5 h-5 accent-emerald-700"
            />

            Enable automated monitoring every six hours
          </label>

        </section>

        <button
          type="submit"
          disabled={busy}
          className="w-full flex justify-center items-center gap-2 bg-emerald-800 text-white py-4 rounded-xl font-bold hover:bg-emerald-900 disabled:opacity-50"
        >
          <Save size={19} />

          {busy ? 'Registering Farm...' : 'Register Farm'}
        </button>

      </form>
    </div>
  )
}