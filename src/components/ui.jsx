import React, { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Check, Loader2, X } from 'lucide-react'
import { useI18n } from '../lib/i18n.jsx'

export function Chip({ on, children, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`chip ${on ? 'chip-on' : ''}`}>
      {children}
    </button>
  )
}

export function ChipGroup({ options, value, onChange, multiple }) {
  const opts = options.map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) }))
  const toggle = (v) => {
    if (multiple) {
      const next = value.includes(v) ? value.filter((x) => x !== v) : [...value, v]
      onChange(next)
    } else onChange(v)
  }
  return (
    <div className="flex flex-wrap gap-2">
      {opts.map((o) => (
        <Chip key={String(o.value)} on={multiple ? value.includes(o.value) : value === o.value} onClick={() => toggle(o.value)}>
          {o.label}
        </Chip>
      ))}
    </div>
  )
}

export function Ring({ value, size = 120, stroke = 10, label }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.min(100, Math.max(0, value || 0))
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#c6f432" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.2,0.8,0.2,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-extrabold tabular">{Math.round(pct)}%</span>
        {label && <span className="text-[11px] uppercase tracking-wider text-mist-400">{label}</span>}
      </div>
    </div>
  )
}

export function AgentLog({ log, compact, limit = 6 }) {
  const { t, tr } = useI18n()
  const entries = [...log].reverse().slice(0, compact ? limit : 100)
  if (!entries.length)
    return <p className="text-sm text-mist-400">{t('ui.logEmpty')}</p>
  return (
    <ol className="space-y-2.5">
      {entries.map((e) => (
        <li key={e.id} className="flex gap-3 text-sm animate-rise">
          <span
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
              e.status === 'done' ? 'bg-volt-400/15 text-volt-300' : e.status === 'error' ? 'bg-danger-400/15 text-danger-400' : 'bg-white/5 text-mist-200'
            }`}
          >
            {e.status === 'done' ? <Check size={14} strokeWidth={3} /> : e.status === 'error' ? <AlertTriangle size={13} /> : <Loader2 size={13} className="animate-spin" />}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2">
              <code className="font-mono text-[12.5px] font-semibold text-mist-50">{e.tool}()</code>
              <span className="text-[11px] text-mist-500">{e.time}</span>
            </div>
            <p className="text-[13px] leading-snug text-mist-400">{tr.any(e.summary)}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function ModeBadge() {
  const { t } = useI18n()
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-mist-200">
      <span className="h-1.5 w-1.5 rounded-full bg-mist-400" />
      {t('ui.modeBadge')}
    </span>
  )
}

export function Modal({ open, onClose, title, children, width = 'max-w-lg' }) {
  const { t } = useI18n()
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className={`card w-full ${width} animate-rise p-6 max-h-[92vh] overflow-y-auto scrollbar-thin`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl font-bold uppercase">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-mist-400 hover:bg-white/5 hover:text-mist-50 cursor-pointer" aria-label={t('ui.close')}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Spinner({ label }) {
  return (
    <div className="flex items-center gap-3 text-sm text-mist-400">
      <Loader2 size={18} className="animate-spin text-volt-400" />
      {label}
    </div>
  )
}

export function useDragSafe() {
  const ref = useRef(null)
  const [drag, setDrag] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const down = () => setDrag(true)
    const up = () => setDrag(false)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => { el.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up) }
  }, [])
  return { ref, drag }
}
