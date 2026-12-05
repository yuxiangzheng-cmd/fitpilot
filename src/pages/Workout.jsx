import React, { useState } from 'react'
import { ArrowLeftRight, Check, ChevronDown, RefreshCw, Video, Clock, Activity, History } from 'lucide-react'
import { useStore, todayDow } from '../lib/store.jsx'
import { WEEKDAYS } from '../lib/data.js'
import { AgentLog, Modal, ModeBadge, Spinner } from '../components/ui.jsx'
import ExerciseDemo from '../components/ExerciseDemo.jsx'
import FeedbackModal from '../components/FeedbackModal.jsx'
import { useI18n } from '../lib/i18n.jsx'

function ExerciseCard({ day, ex, progress, onProgress, onReplace, onTrack }) {
  const { t, tr } = useI18n()
  const [open, setOpen] = useState(false)
  const sets = progress?.sets || []
  const complete = progress?.complete || sets.filter((r) => r > 0).length >= ex.sets
  const cues = tr.cues(ex)
  return (
    <div className={`card card-hover overflow-hidden transition ${complete ? 'border-volt-400/50' : ''}`}>
      <div className="flex gap-4 p-4 sm:p-5">
        <div className="hidden w-28 shrink-0 items-center sm:flex"><ExerciseDemo anim={ex.anim} className="h-44 w-28" /></div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="font-display text-2xl font-bold leading-tight">{tr.exName(ex)}</h4>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-volt-300">{tr.muscle(ex)}</p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold">
              <input type="checkbox" className="peer sr-only" checked={!!complete} onChange={(e) => onProgress({ ...progress, sets, complete: e.target.checked })} />
              <span className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${complete ? 'border-volt-400 bg-volt-400 text-ink-950' : 'border-white/20'}`}>{complete && <Check size={13} strokeWidth={3} />}</span>
              {t(complete ? 'wk.completed' : 'wk.markDone')}
            </label>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[[t('wk.sets'), ex.sets], [t('wk.reps'), tr.reps(ex.reps)], [t('wk.rest'), t('wk.seconds', { n: ex.rest })]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-ink-950/50 px-2 py-2.5"><div className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">{k}</div><div className="font-display text-2xl font-extrabold tabular">{v}</div></div>
            ))}
          </div>

          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-mist-400">
              <span>{t('wk.actual')}</span>
              {ex.track && <button type="button" onClick={onTrack} className="flex items-center gap-1 rounded-full bg-volt-400/15 px-2.5 py-1 text-volt-300 hover:bg-volt-400/25 cursor-pointer"><Video size={12} /> {t('wk.count')}</button>}
            </div>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: ex.sets }).map((_, i) => (
                <label key={i} className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-ink-950/60 px-2 py-1.5 text-sm">
                  <span className="text-[11px] text-mist-500">S{i + 1}</span>
                  <input
                    type="number" min={0} max={100} placeholder={ex.isHold ? t('wk.sec') : '–'}
                    className="w-12 bg-transparent text-center font-semibold tabular outline-none"
                    value={sets[i] ?? ''}
                    onChange={(e) => {
                      const next = [...sets]
                      const v = e.target.value === '' ? '' : Math.max(0, Number(e.target.value))
                      next[i] = v
                      onProgress({ ...progress, sets: next })
                    }}
                  />
                </label>
              ))}
            </div>
          </div>

          {ex.adjust && <p className="mt-3 rounded-lg bg-volt-400/10 px-3 py-2 text-xs text-volt-300"><span className="font-semibold">{t('wk.adjusted')}</span> {tr.any(ex.adjust)}</p>}

          <p className="mt-4 flex items-start gap-2 text-sm text-mist-300"><span className="mt-0.5 shrink-0 rounded bg-white/5 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-mist-400">{t('wk.load')}</span>{tr.any(ex.resistance)}</p>

          <button type="button" onClick={() => setOpen(!open)} className="mt-3 flex items-center gap-1 text-sm font-semibold text-volt-300 hover:underline cursor-pointer">
            {t('wk.instructions')} <ChevronDown size={16} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <div className="mt-2 animate-rise rounded-xl bg-ink-950/50 p-4">
              <ol className="space-y-2 text-sm text-mist-200">{tr.instructions(ex).map((s, i) => <li key={i} className="flex gap-3"><span className="font-display text-volt-400">{i + 1}</span>{s}</li>)}</ol>
              {cues.length > 0 && <p className="mt-3 text-xs text-mist-500">{t('wk.cues')}{cues.join(' · ')}</p>}
            </div>
          )}

          <div className="mt-4 flex justify-end">
            <button type="button" onClick={onReplace} className="flex items-center gap-1.5 text-xs font-semibold text-mist-400 hover:text-volt-300 cursor-pointer"><RefreshCw size={13} /> {t('wk.replace')}</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Workout({ go }) {
  const { state, setProgress, run } = useStore()
  const { t, tr, locale } = useI18n()
  const [dayId, setDayId] = useState(() => {
    const days = state.plan?.workout.days || []
    const t = todayDow()
    return (days.find((d) => d.dow === t) || days.find((d) => d.dow > t) || days[0])?.id
  })
  const [reschedule, setReschedule] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [message, setMessage] = useState(null)

  const plan = state.plan
  if (!plan) return <div className="card p-8"><Spinner label={t('wk.waiting')} /></div>
  const day = plan.workout.days.find((d) => d.id === dayId) || plan.workout.days[0]
  const progressOf = (uid) => state.progress?.[day.id]?.[uid]
  const todayIsThis = day.dow === todayDow()

  const replace = async (uid) => {
    const res = await run('replace-exercise', { dayId: day.id, uid }, 200)
    if (res.message) setMessage(res.message)
  }

  const doReschedule = async (dow) => {
    setReschedule(false)
    const res = await run('reschedule', { dayId: day.id, toDow: dow }, 200)
    if (res.plan) setDayId(`day-${dow}`)
    if (res.message) setMessage(res.message)
  }

  const finish = () => {
    const exercises = day.exercises.map((e) => {
      const p = progressOf(e.uid) || {}
      return { uid: e.uid, libId: e.libId, name: e.name, sets: e.sets, targetReps: e.reps, reps: p.sets || [], tracked: p.tracked || 'manual', completed: !!p.complete || (p.sets || []).some((r) => r > 0) }
    })
    const date = todayIsThis ? new Date().toISOString() : new Date().toISOString()
    setFeedback({ date, dayId: day.id, title: day.title, exercises, minutes: day.minutes })
  }

  const doneCount = day.exercises.filter((e) => progressOf(e.uid)?.complete).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mist-400">{t('wk.kicker')}</p>
          <h1 className="h-display mt-1 text-5xl sm:text-6xl">{tr.any(day.title)}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-3 text-sm text-mist-400">
            <span className="rounded-full bg-volt-400/15 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-volt-300">{t(`weekday.${day.dow}`)}{todayIsThis ? t('wk.today') : ''}</span>
            <span className="flex items-center gap-1"><Clock size={14} /> {t('dash.minutes', { n: day.minutes })}</span>
            <span className="flex items-center gap-1"><Activity size={14} /> {t('level.intensity', { level: t(`level.${day.level}`) })}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ModeBadge />
          <button type="button" onClick={() => setReschedule(true)} className="btn-ghost"><ArrowLeftRight size={15} /> {t('wk.reschedule')}</button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
        {plan.workout.days.map((d) => (
          <button key={d.id} type="button" onClick={() => setDayId(d.id)} className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition ${d.id === day.id ? 'bg-volt-400 text-ink-950' : 'border border-white/10 bg-white/[0.03] text-mist-200 hover:border-white/25'} cursor-pointer`}>
            {t(`weekday.${d.dow}`)} <span className="opacity-60">· {tr.any(d.title)}</span>
          </button>
        ))}
      </div>

      {day.note && <p className="rounded-xl border border-volt-400/20 bg-volt-400/5 px-4 py-3 text-sm text-volt-300">{tr.any(day.note)}</p>}
      <p className="text-sm text-mist-400"><span className="font-semibold text-mist-200">{t('wk.warmup')}</span> {tr.any(day.warmup)}</p>

      {message && <p className="rounded-xl bg-volt-400/10 px-4 py-3 text-sm text-volt-300">{tr.any(message)}</p>}

      <div className="grid gap-5 lg:grid-cols-2">
        {day.exercises.map((ex) => (
          <ExerciseCard
            key={ex.uid} day={day} ex={ex} progress={progressOf(ex.uid)}
            onProgress={(v) => setProgress(day.id, ex.uid, v)}
            onReplace={() => replace(ex.uid)}
            onTrack={() => go('live', { dayId: day.id, uid: ex.uid, track: ex.track })}
          />
        ))}
      </div>

      {state.busy && <div className="card p-5"><AgentLog log={state.log} compact limit={3} /></div>}

      <div className="card sticky bottom-16 flex items-center justify-between gap-3 p-4 lg:bottom-4 lg:flex-wrap lg:gap-4 lg:p-5">
        <div className="min-w-0">
          <p className="font-display text-xl font-bold lg:text-2xl">{t('wk.done', { done: doneCount, total: day.exercises.length })}</p>
          <p className="hidden text-xs text-mist-500 lg:block">{t('wk.finishHint')}</p>
        </div>
        <button type="button" onClick={finish} className="btn-primary shrink-0 px-4 py-2.5 lg:px-7 lg:py-3">{t('wk.finish')}</button>
      </div>

      <section className="card p-6">
        <h3 className="mb-4 flex items-center gap-2 font-display text-2xl font-bold uppercase"><History size={20} className="text-volt-400" /> {t('wk.records')}</h3>
        {!state.history.length ? <p className="text-sm text-mist-400">{t('wk.noRecords')}</p> : (
          <div className="space-y-3">
            {state.history.map((h, i) => (
              <div key={i} className="rounded-xl border border-white/[0.06] bg-ink-950/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{tr.any(h.title)} <span className="text-xs text-mist-500">· {new Date(h.date).toLocaleDateString(locale, { month: 'short', day: 'numeric' })}</span></p>
                  <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase">
                    <span className="rounded-full bg-volt-400/15 px-2 py-0.5 text-volt-300">{t('wk.pct', { pct: Math.round(h.feedback?.completion ?? 0) })}</span>
                    {h.feedback ? (
                      <>
                        <span className="rounded-full bg-white/5 px-2 py-0.5 text-mist-300">{t('wk.felt', { d: t(`diff.${h.feedback.difficulty}`) })}</span>
                        <span className={`rounded-full px-2 py-0.5 ${h.feedback.discomfort === 'pain' ? 'bg-danger-400/15 text-danger-400' : 'bg-white/5 text-mist-300'}`}>{t('wk.fatigue', { f: t(`fatigue.${h.feedback.fatigue}`) })}</span>
                      </>
                    ) : <span className="rounded-full bg-white/5 px-2 py-0.5 text-mist-300">{t('wk.noFeedback')}</span>}
                  </div>
                </div>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-mist-400">
                  {h.exercises.filter((e) => e.reps.length || e.completed).map((e) => <span key={e.uid}>{tr.exName(e)}: <span className="text-mist-200">{e.reps.length ? e.reps.join(' / ') : t('wk.doneWord')}</span>{e.tracked === 'vision' && <span className="ml-1 text-[10px] text-volt-300">{t('wk.vision')}</span>}</span>)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <FeedbackModal open={!!feedback} record={feedback} onClose={() => setFeedback(null)} />

      <Modal open={reschedule} onClose={() => setReschedule(false)} title={t('wk.resTitle')}>
        <p className="mb-4 text-sm text-mist-400">{t('wk.resBody', { title: tr.any(day.title) })}</p>
        <div className="grid grid-cols-4 gap-2">
          {WEEKDAYS.map((w, i) => i !== day.dow && (
            <button key={w} type="button" onClick={() => doReschedule(i)} className="rounded-xl border border-white/10 bg-white/[0.03] px-2 py-3 text-sm font-semibold hover:border-volt-400/60 hover:bg-volt-400/10 cursor-pointer">
              {t(`weekday.${i}`)}{plan.workout.days.some((d) => d.dow === i) && <span className="block text-[10px] text-mist-500">{t('wk.resHas')}</span>}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  )
}
