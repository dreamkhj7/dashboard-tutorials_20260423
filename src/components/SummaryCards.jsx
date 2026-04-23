import { useMemo } from 'react'

function StatCard({ label, value, accent, icon }) {
  return (
    <div className={`rounded-xl p-5 border ${accent} bg-white/[0.03] flex items-center gap-4`}>
      <div className="text-2xl">{icon}</div>
      <div>
        <p className="text-3xl font-bold text-white leading-none">{value}</p>
        <p className="text-sm text-slate-400 mt-1">{label}</p>
      </div>
    </div>
  )
}

export default function SummaryCards({ rows }) {
  const stats = useMemo(() => {
    const today = new Date()
    const todayStr = today.toDateString()

    const todayRows = rows.filter(r => new Date(r.embargo_at).toDateString() === todayStr)
    const soon = rows.filter(r => {
      const diff = new Date(r.embargo_at) - today
      return diff > 0 && diff < 24 * 60 * 60 * 1000
    })

    return {
      todayTotal: todayRows.length,
      requested: rows.filter(r => r.status === 'requested').length,
      inProgress: rows.filter(r => r.status === 'in_progress').length,
      completed: rows.filter(r => r.status === 'completed').length,
      soon: soon.length,
    }
  }, [rows])

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      <StatCard label="오늘 엠바고" value={stats.todayTotal} accent="border-violet-500/30" icon="📅" />
      <StatCard label="요청됨" value={stats.requested} accent="border-slate-500/30" icon="📋" />
      <StatCard label="진행중" value={stats.inProgress} accent="border-blue-500/30" icon="⚡" />
      <StatCard label="완료" value={stats.completed} accent="border-emerald-500/30" icon="✅" />
      <StatCard label="24h 이내" value={stats.soon} accent="border-amber-500/30" icon="⏰" />
    </div>
  )
}
