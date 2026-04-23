import { useState } from 'react'
import { supabase } from '../lib/supabase'

const STATUS_OPTIONS = ['requested', 'in_progress', 'completed']
const STATUS_LABELS = { requested: '요청됨', in_progress: '진행중', completed: '완료' }

function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleString('ko-KR', {
    month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  })
}

function isUrgent(embargo_at) {
  const diff = new Date(embargo_at) - new Date()
  return diff > 0 && diff < 3 * 60 * 60 * 1000
}

export default function EmbargoTable({ rows, onRefresh, onEdit }) {
  const [loadingId, setLoadingId] = useState(null)

  async function handleStatusChange(id, status) {
    setLoadingId(id)
    await supabase.from('embargo_requests').update({ status }).eq('id', id)
    await onRefresh()
    setLoadingId(null)
  }

  async function handlePdfToggle(id, current) {
    await supabase.from('embargo_requests').update({ pdf_sent: !current }).eq('id', id)
    await onRefresh()
  }

  async function handleDelete(id, title) {
    if (!confirm(`"${title}" 요청을 삭제하시겠습니까?`)) return
    await supabase.from('embargo_requests').delete().eq('id', id)
    await onRefresh()
  }

  if (rows.length === 0) {
    return (
      <div className="text-center py-20 text-slate-500">
        <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-sm">조건에 맞는 엠바고 요청이 없습니다.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10 bg-white/[0.02]">
            <th className="text-left px-4 py-3 text-slate-400 font-medium">제목</th>
            <th className="text-left px-4 py-3 text-slate-400 font-medium">엠바고 일시</th>
            <th className="text-left px-4 py-3 text-slate-400 font-medium">상태</th>
            <th className="text-center px-4 py-3 text-slate-400 font-medium">PDF</th>
            <th className="text-left px-4 py-3 text-slate-400 font-medium">태그</th>
            <th className="text-right px-4 py-3 text-slate-400 font-medium">액션</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06]">
          {rows.map(row => (
            <tr key={row.id} className="hover:bg-white/[0.02] transition-colors group">
              {/* Title */}
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  {isUrgent(row.embargo_at) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse flex-shrink-0" title="3시간 이내" />
                  )}
                  <span className="text-white font-medium truncate max-w-xs">{row.title}</span>
                </div>
                {row.description && (
                  <p className="text-xs text-slate-500 truncate max-w-xs mt-0.5">{row.description}</p>
                )}
              </td>

              {/* Embargo at */}
              <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                {formatDate(row.embargo_at)}
              </td>

              {/* Status dropdown */}
              <td className="px-4 py-3">
                <select
                  value={row.status}
                  disabled={loadingId === row.id}
                  onChange={e => handleStatusChange(row.id, e.target.value)}
                  className="px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer focus:outline-none border-0 transition-colors disabled:opacity-50
                    data-[s=requested]:bg-slate-700 data-[s=requested]:text-slate-300
                    data-[s=in_progress]:bg-blue-900 data-[s=in_progress]:text-blue-300
                    data-[s=completed]:bg-emerald-900 data-[s=completed]:text-emerald-300"
                  data-s={row.status}
                  style={{
                    backgroundColor: row.status === 'requested' ? 'rgb(51 65 85)' : row.status === 'in_progress' ? 'rgba(30,58,138,0.6)' : 'rgba(6,78,59,0.6)',
                    color: row.status === 'requested' ? 'rgb(203 213 225)' : row.status === 'in_progress' ? 'rgb(147 197 253)' : 'rgb(110 231 183)',
                  }}
                >
                  {STATUS_OPTIONS.map(s => (
                    <option key={s} value={s} className="bg-[#1e2030] text-slate-200">{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </td>

              {/* PDF sent */}
              <td className="px-4 py-3 text-center">
                <input
                  type="checkbox"
                  checked={row.pdf_sent}
                  onChange={() => handlePdfToggle(row.id, row.pdf_sent)}
                  className="w-4 h-4 rounded accent-violet-500 cursor-pointer"
                  aria-label="PDF 발송 여부"
                />
              </td>

              {/* Tag */}
              <td className="px-4 py-3">
                {row.tag && (
                  <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-xs text-slate-400">
                    {row.tag}
                  </span>
                )}
              </td>

              {/* Actions */}
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onEdit(row)}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                    aria-label="수정"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDelete(row.id, row.title)}
                    className="p-1.5 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                    aria-label="삭제"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
