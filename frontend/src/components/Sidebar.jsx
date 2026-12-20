import {
  Snowflake,
  LayoutDashboard,
  Sprout,
  History,
  Activity,
  ShieldCheck,
} from 'lucide-react'

const navigation = [
  { id: 'dashboard', label: 'Farm Overview', icon: LayoutDashboard },
  { id: 'registration', label: 'Farm Registration', icon: Sprout },
  { id: 'history', label: 'Assessment History', icon: History },
]

export default function Sidebar({ page, setPage, farm }) {
  return (
    <aside className="w-full lg:w-64 lg:fixed lg:inset-y-0 bg-espresso text-cream p-6 flex flex-col border-b lg:border-b-0 lg:border-r border-cream/10">

      <div className="flex items-center gap-3 pb-7 mb-7 border-b border-cream/15">
        <div className="bg-olive p-2.5 shrink-0">
          <Snowflake size={24} className="text-cream" />
        </div>
        <div>
          <h1 className="font-editorial text-xl leading-none tracking-wide text-cream">
            FrostGuard
          </h1>
          <p className="text-[10px] uppercase tracking-[0.22em] text-terracotta mt-1.5 font-semibold">
            Crop Intelligence
          </p>
        </div>
      </div>

      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55 mb-3">
        Workspace
      </p>

      <nav className="space-y-1.5">
        {navigation.map(({ id, label, icon: Icon }) => {
          const active = page === id

          return (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={`w-full flex items-center gap-3 px-3.5 py-3 text-xs uppercase tracking-[0.12em] text-left transition border-l-2 ${
                active
                  ? 'bg-cream/10 border-terracotta text-cream font-semibold'
                  : 'border-transparent text-cream/75 hover:bg-cream/5 hover:text-cream'
              }`}
            >
              <Icon size={17} className={active ? 'text-terracotta' : 'text-cream/70'} />
              {label}
            </button>
          )
        })}
      </nav>

      <div className="mt-8 lg:mt-auto space-y-4">
        <div className="bg-olive/90 border border-cream/15 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={16} className="text-cream" />
            <span className="font-semibold text-[11px] uppercase tracking-[0.14em] text-cream">
              Automated Monitoring
            </span>
          </div>

          <p className="text-xs text-cream/90 leading-relaxed">
            {farm?.monitoring_enabled
              ? 'Enabled · Every 6 hours'
              : 'Not enabled'}
          </p>

          {farm?.crop && (
            <p className="text-[11px] uppercase tracking-[0.12em] text-cream/75 mt-3 pt-3 border-t border-cream/20">
              Active Crop: {farm.crop}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-cream/65 leading-snug">
          <ShieldCheck size={15} className="text-terracotta shrink-0" />
          <span>Powered by AWS & Amazon Bedrock</span>
        </div>
      </div>
    </aside>
  )
}
