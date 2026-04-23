import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase'
import Header from './components/Header'
import SummaryCards from './components/SummaryCards'
import FilterBar from './components/FilterBar'
import EmbargoTable from './components/EmbargoTable'
import EmbargoModal from './components/EmbargoModal'

const defaultFilters = {
  date: 'all',
  status: '',
  tag: '',
  customStart: '',
  customEnd: '',
}

function applyFilters(rows, filters) {
  const now = new Date()

  return rows.filter(row => {
    const at = new Date(row.embargo_at)

    if (filters.date === 'today') {
      if (at.toDateString() !== now.toDateString()) return false
    } else if (filters.date === 'this_week') {
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - now.getDay() + 1)
      weekStart.setHours(0, 0, 0, 0)
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekStart.getDate() + 6)
      weekEnd.setHours(23, 59, 59, 999)
      if (at < weekStart || at > weekEnd) return false
    } else if (filters.date === 'custom') {
      if (filters.customStart && at < new Date(filters.customStart)) return false
      if (filters.customEnd) {
        const end = new Date(filters.customEnd)
        end.setHours(23, 59, 59, 999)
        if (at > end) return false
      }
    }

    if (filters.status && row.status !== filters.status) return false
    if (filters.tag && row.tag !== filters.tag) return false

    return true
  })
}

export default function App() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState(defaultFilters)
  const [modalOpen, setModalOpen] = useState(false)
  const [editRow, setEditRow] = useState(null)

  const fetchData = useCallback(async () => {
    const { data } = await supabase
      .from('embargo_requests')
      .select('*')
      .order('embargo_at', { ascending: true })
    if (data) setRows(data)
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const tags = useMemo(() => [...new Set(rows.map(r => r.tag).filter(Boolean))], [rows])
  const filtered = useMemo(() => applyFilters(rows, filters), [rows, filters])

  function handleFilterChange(patch) {
    setFilters(f => ({ ...f, ...patch }))
  }

  function openNew() { setEditRow(null); setModalOpen(true) }
  function openEdit(row) { setEditRow(row); setModalOpen(true) }
  function closeModal() { setModalOpen(false); setEditRow(null) }

  return (
    <div className="min-h-screen bg-[#0f1117]">
      <Header onNew={openNew} />

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Summary */}
        <section>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">현황 요약</h2>
          <SummaryCards rows={rows} />
        </section>

        {/* List */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest">엠바고 목록</h2>
            <span className="text-xs text-slate-600">{filtered.length}건</span>
          </div>
          <div className="mb-4">
            <FilterBar filters={filters} onFilterChange={handleFilterChange} tags={tags} />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-6 h-6 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
            </div>
          ) : (
            <EmbargoTable rows={filtered} onRefresh={fetchData} onEdit={openEdit} />
          )}
        </section>
      </main>

      {modalOpen && (
        <EmbargoModal
          editRow={editRow}
          onClose={closeModal}
          onRefresh={fetchData}
        />
      )}
    </div>
  )
}
