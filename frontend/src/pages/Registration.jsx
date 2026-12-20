import { useState } from 'react'
import { Sprout, MapPin, Droplets, Save, Check } from 'lucide-react'

const cropOptions = [
  {
    id: 'potato',
    label: 'Potato',
    badge: 'Tested Demo Crop',
    note: 'Backed by PAU KVK frost advisory cards',
  },
  {
    id: 'wheat',
    label: 'Wheat',
    badge: 'Custom Profile',
    note: 'Uses general fallback guidance',
  },
  {
    id: 'tomato',
    label: 'Tomato',
    badge: 'Custom Profile',
    note: 'Sensitive to light frost events',
  },
  {
    id: 'strawberry',
    label: 'Strawberry',
    badge: 'Custom Profile',
    note: 'Bloom stage vulnerable to frost',
  },
  {
    id: 'apple',
    label: 'Apple',
    badge: 'Custom Profile',
    note: 'Orchard blossom frost protection',
  },
  {
    id: 'mustard',
    label: 'Mustard',
    badge: 'Custom Profile',
    note: 'Rabi season frost monitoring',
  },
]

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
  'w-full border border-rule px-4 py-3 bg-cream text-espresso placeholder:text-clay/60 outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta text-sm transition'

export default function Registration({ onRegister, busy }) {
  const [form, setForm] = useState(initialForm)

  function update(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  function applyDemoLocation() {
    setForm((previous) => ({
      ...previous,
      location: 'Ludhiana, Punjab',
      latitude: '30.9',
      longitude: '75.85',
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

  const isTestedCrop = form.crop.trim().toLowerCase() === 'potato'

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      <header className="pb-5 border-b border-rule">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-terracotta">
          Farm Management
        </p>

        <h1 className="font-editorial text-4xl text-espresso mt-1.5">
          Register Your Farm
        </h1>

        <p className="text-sm text-clay mt-2 max-w-2xl">
          Tailor FrostGuard with your crop profile, growth stage, coordinates,
          and available field resources. Use synthetic details for this prototype.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="bg-ivory border border-rule p-6 md:p-9 space-y-9"
      >

        {/* Crop-specific selection */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2 className="flex items-center gap-2.5 font-editorial text-2xl text-espresso">
              <Sprout size={22} className="text-olive" />
              Crop-Specific Profile
            </h2>
            <span className={`text-[10px] uppercase tracking-[0.14em] font-bold px-2.5 py-1 border ${
              isTestedCrop
                ? 'bg-sage text-olive-dark border-olive/30'
                : 'bg-sand text-clay border-rule'
            }`}>
              {isTestedCrop ? 'Validated Demo Knowledge' : 'General Advisory Fallback'}
            </span>
          </div>

          <p className="text-xs text-clay mb-4">
            Choose a crop preset below or type a custom crop name.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
            {cropOptions.map((option) => {
              const selected = form.crop.trim().toLowerCase() === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => update('crop', option.id)}
                  className={`text-left p-4 border transition relative ${
                    selected
                      ? 'bg-espresso text-cream border-espresso'
                      : 'bg-cream text-espresso border-rule hover:border-terracotta'
                  }`}
                >
                  {selected && (
                    <Check
                      size={14}
                      className="absolute top-3 right-3 text-terracotta"
                    />
                  )}
                  <span className="font-editorial text-lg block leading-tight">
                    {option.label}
                  </span>
                  <span className={`text-[10px] uppercase tracking-[0.12em] font-semibold mt-1.5 block ${
                    selected ? 'text-terracotta' : 'text-olive'
                  }`}>
                    {option.badge}
                  </span>
                  <span className={`text-[11px] mt-1 block leading-snug ${
                    selected ? 'text-cream/75' : 'text-clay'
                  }`}>
                    {option.note}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-clay block mb-2">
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
              <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-clay block mb-2">
                Crop Name
              </span>

              <input
                required
                value={form.crop}
                onChange={(e) => update('crop', e.target.value)}
                placeholder="Example: potato"
                className={inputStyle}
              />

              <span className="text-[11px] text-clay mt-1 block">
                Potato is our primary tested demonstration crop.
              </span>
            </label>

            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-clay block mb-2">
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
              <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-clay block mb-2">
                Language
              </span>

              <input
                value="English"
                readOnly
                className={`${inputStyle} bg-sand/60 text-clay`}
              />
            </label>

          </div>
        </section>

        {/* Location */}
        <section className="border-t border-rule pt-7">

          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="flex items-center gap-2.5 font-editorial text-2xl text-espresso">
              <MapPin size={22} className="text-terracotta" />
              Farm Location
            </h2>

            <button
              type="button"
              onClick={applyDemoLocation}
              className="text-[11px] uppercase tracking-[0.14em] font-semibold text-olive-dark bg-sage hover:bg-olive hover:text-cream border border-olive/30 px-3 py-1.5 transition"
            >
              Use Demo Location (Ludhiana)
            </button>
          </div>

          <label className="block mb-5">
            <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-clay block mb-2">
              Location Label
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
              <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-clay block mb-2">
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
              <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-clay block mb-2">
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
        <section className="border-t border-rule pt-7">

          <h2 className="flex items-center gap-2.5 font-editorial text-2xl text-espresso mb-5">
            <Droplets size={22} className="text-olive" />
            Resources & Monitoring
          </h2>

          <label className="flex items-center gap-3 mb-5 text-sm text-espresso cursor-pointer bg-cream border border-rule px-4 py-3.5">
            <input
              type="checkbox"
              checked={form.irrigation_available}
              onChange={(e) => update('irrigation_available', e.target.checked)}
              className="w-4 h-4 accent-olive"
            />

            <span>Irrigation available on this field</span>
          </label>

          <label className="block mb-5">
            <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-clay block mb-2">
              Available Resources
            </span>

            <textarea
              rows="3"
              value={form.available_resources}
              onChange={(e) => update('available_resources', e.target.value)}
              placeholder="Straw mulch, sprinkler irrigation, crop covers"
              className={inputStyle}
            />

            <span className="text-[11px] text-clay mt-1 block">
              Separate each resource with a comma.
            </span>
          </label>

          <label className="flex items-center gap-3 text-sm text-espresso cursor-pointer bg-cream border border-rule px-4 py-3.5">
            <input
              type="checkbox"
              checked={form.monitoring_enabled}
              onChange={(e) => update('monitoring_enabled', e.target.checked)}
              className="w-4 h-4 accent-olive"
            />

            <span>Enable automated frost monitoring every six hours</span>
          </label>

        </section>

        <button
          type="submit"
          disabled={busy}
          className="w-full flex justify-center items-center gap-2.5 bg-espresso hover:bg-espresso-dark text-cream py-4 text-xs uppercase tracking-[0.18em] font-bold disabled:opacity-50 transition"
        >
          <Save size={17} />

          {busy ? 'Registering Farm...' : 'Register Farm'}
        </button>

      </form>
    </div>
  )
}
