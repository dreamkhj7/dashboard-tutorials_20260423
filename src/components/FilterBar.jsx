const DATE_PRESETS = [
  { value: 'all', label: '전체' },
  { value: 'today', label: '오늘' },
  { value: 'this_week', label: '이번 주' },
  { value: 'custom', label: '직접 입력' },
]

const STATUS_OPTIONS = [
  { value: '', label: '상태 전체' },
  { value: 'requested', label: '요청됨' },
  { value: 'in_progress', label: '진행중' },
  { value: 'completed', label: '완료' },
]

export default function FilterBar({ filters, onFilterChange, tags }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Date presets */}
      <div className="flex rounded-lg border border-white/10 overflow-hidden">
        {DATE_PRESETS.map(p => (
          <button
            key={p.value}
            onClick={() => onFilterChange({ date: p.value, customStart: '', customEnd: '' })}
            className={`px-3 py-1.5 text-sm font-medium transition-colors ${
              filters.date === p.value
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Custom date range */}
      {filters.date === 'custom' && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={filters.customStart}
            onChange={e => onFilterChange({ customStart: e.target.value })}
            className="px-3 py-1.5 text-sm bg-white/5 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:border-violet-500"
          />
          <span className="text-slate-500">~</span>
          <input
            type="date"
            value={filters.customEnd}
            onChange={e => onFilterChange({ customEnd: e.target.value })}
            className="px-3 py-1.5 text-sm bg-white/5 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:border-violet-500"
          />
        </div>
      )}

      {/* Status filter */}
      <select
        value={filters.status}
        onChange={e => onFilterChange({ status: e.target.value })}
        className="px-3 py-1.5 text-sm bg-white/5 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:border-violet-500 cursor-pointer"
      >
        {STATUS_OPTIONS.map(o => (
          <option key={o.value} value={o.value} className="bg-[#1e2030]">{o.label}</option>
        ))}
      </select>

      {/* Tag filter */}
      {tags.length > 0 && (
        <select
          value={filters.tag}
          onChange={e => onFilterChange({ tag: e.target.value })}
          className="px-3 py-1.5 text-sm bg-white/5 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:border-violet-500 cursor-pointer"
        >
          <option value="" className="bg-[#1e2030]">태그 전체</option>
          {tags.map(t => (
            <option key={t} value={t} className="bg-[#1e2030]">{t}</option>
          ))}
        </select>
      )}
    </div>
  )
}
