import {
  Snowflake,
  LayoutDashboard,
  Sprout,
  History,
  Activity,
  ShieldCheck,
} from 'lucide-react'

const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'registration', label: 'Farm Registration', icon: Sprout },
  { id: 'history', label: 'Assessment History', icon: History },
]

export default function Sidebar({ page, setPage, farm }) {
  return (
    <aside className="w-full lg:w-64 lg:fixed lg:inset-y-0 bg-[#123b30] text-white p-6 flex flex-col">

      <div className="flex items-center gap-3 mb-10">
        <div className="bg-white/10 rounded-xl p-3">
          <Snowflake size={28} className="text-cyan-200" />
        </div>
        <div>
          <h1 className="text-xl font-bold">FrostGuard AI</h1>
          <p className="text-xs text-emerald-200">
            Crop Intelligence
          </p>
        </div>
      </div>

      <p className="text-xs tracking-widest text-emerald-300 mb-4">
        WORKSPACE
      </p>

      <nav className="space-y-2">
        {navigation.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setPage(id)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl text-sm text-left transition ${
              page === id
                ? 'bg-white/15 text-white font-semibold'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}
      </nav>

      <div className="mt-8 lg:mt-auto space-y-4">
        <div className="bg-white/10 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={18} className="text-emerald-300" />
            <span className="font-semibold text-sm">
              Automated Monitoring
            </span>
          </div>

          <p className="text-sm text-emerald-100">
            {farm?.monitoring_enabled
              ? 'Enabled · Every 6 hours'
              : 'Not enabled'}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-emerald-200">
          <ShieldCheck size={16} />
          Powered by AWS & Amazon Bedrock
        </div>
      </div>
    </aside>
  )
}