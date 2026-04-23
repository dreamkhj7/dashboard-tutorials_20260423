const STATUS_CONFIG = {
  requested: { label: '요청됨', bg: 'bg-slate-700', text: 'text-slate-300', dot: 'bg-slate-400' },
  in_progress: { label: '진행중', bg: 'bg-blue-900/60', text: 'text-blue-300', dot: 'bg-blue-400' },
  completed: { label: '완료', bg: 'bg-emerald-900/60', text: 'text-emerald-300', dot: 'bg-emerald-400' },
}

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.requested
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}

export { STATUS_CONFIG }
