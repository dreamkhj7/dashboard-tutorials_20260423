import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

const defaultForm = {
  title: '',
  description: '',
  embargo_at: '',
  status: 'requested',
  pdf_sent: false,
  tag: '',
}

function toLocalDatetime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function EmbargoModal({ editRow, onClose, onRefresh }) {
  const [form, setForm] = useState(defaultForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const firstInputRef = useRef(null)
  const isEdit = !!editRow

  useEffect(() => {
    if (editRow) {
      setForm({
        title: editRow.title,
        description: editRow.description ?? '',
        embargo_at: toLocalDatetime(editRow.embargo_at),
        status: editRow.status,
        pdf_sent: editRow.pdf_sent,
        tag: editRow.tag ?? '',
      })
    } else {
      setForm({ ...defaultForm, embargo_at: toLocalDatetime(new Date().toISOString()) })
    }
    setTimeout(() => firstInputRef.current?.focus(), 50)
  }, [editRow])

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function set(key, val) {
    setForm(f => ({ ...f, [key]: val }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.title.trim()) return setError('제목을 입력해주세요.')
    if (!form.embargo_at) return setError('엠바고 일시를 입력해주세요.')

    setSaving(true)
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      embargo_at: new Date(form.embargo_at).toISOString(),
      status: form.status,
      pdf_sent: form.pdf_sent,
      tag: form.tag.trim() || null,
    }

    let err
    if (isEdit) {
      ;({ error: err } = await supabase.from('embargo_requests').update(payload).eq('id', editRow.id))
    } else {
      ;({ error: err } = await supabase.from('embargo_requests').insert(payload))
    }

    setSaving(false)
    if (err) return setError(err.message)
    await onRefresh()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? '요청 수정' : '신규 요청 등록'}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-[#16181f] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="text-base font-semibold text-white">
            {isEdit ? '요청 수정' : '신규 요청 등록'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            aria-label="닫기"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && (
            <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">{error}</p>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">제목 <span className="text-red-400">*</span></label>
            <input
              ref={firstInputRef}
              type="text"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="엠바고 요청 제목"
              className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">설명</label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="상세 내용을 입력하세요"
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-violet-500 transition-colors resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">엠바고 일시 <span className="text-red-400">*</span></label>
            <input
              type="datetime-local"
              value={form.embargo_at}
              onChange={e => set('embargo_at', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {isEdit && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">상태</label>
                <select
                  value={form.status}
                  onChange={e => set('status', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-violet-500 cursor-pointer"
                >
                  <option value="requested" className="bg-[#1e2030]">요청됨</option>
                  <option value="in_progress" className="bg-[#1e2030]">진행중</option>
                  <option value="completed" className="bg-[#1e2030]">완료</option>
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">태그</label>
              <input
                type="text"
                value={form.tag}
                onChange={e => set('tag', e.target.value)}
                placeholder="예: 실적, 제품"
                className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-violet-500 transition-colors"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.pdf_sent}
              onChange={e => set('pdf_sent', e.target.checked)}
              className="w-4 h-4 rounded accent-violet-500"
            />
            <span className="text-sm text-slate-300">PDF 발송 완료</span>
          </label>

          {/* Footer buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-medium transition-colors"
            >
              {saving ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
