import React from 'react'
import { ArrowRight, CalendarDays, Flame, HeartPulse, Sparkles, Video, CheckCircle2, Clock } from 'lucide-react'
import { useStore, todayDow, todayId } from '../lib/store.jsx'
import { WEEKDAYS } from '../lib/data.js'
import { AgentLog, Ring, ModeBadge, Spinner } from '../components/ui.jsx'
import ExerciseDemo from '../components/ExerciseDemo.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { asset } from '../lib/assets.js'

export function weekProgress(state) {
  let total = 0
  let done = 0
  state.plan?.workout.days.forEach((d) => {
    d.exercises.forEach((e) => {
      total += 1
      if (state.progress?.[d.id]?.[e.uid]?.complete) done += 1
    })
  })
  return { total, done, pct: total ? (done / total) * 100 : 0 }
}

function DayCell({ d, dow, isToday, state, onClick }) {
  const { t, tr } = useI18n()
  const progress = d ? state.progress?.[d.id] || {} : {}
  const complete = d ? d.exercises.length > 0 && d.exercises.every((e) => progress[e.uid]?.complete) : false
  const partial = d ? d.exercises.some((e) => progress[e.uid]?.complete) && !complete : false
  const date = new Date()
  const diff = dow - todayDow()
  date.setDate(date.getDate() + diff)
  return (
    <button type="button" onClick={onClick} className={`relative flex flex-col items-center rounded-2xl border px-1 py-3 transition ${isToday ? 'border-volt-400/70 bg-volt-400/10' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20'} ${d ? 'cursor-pointer' : 'cursor-default'}`}>
      {isToday && <span className="absolute -top-2 rounded-full bg-volt-400 px-2 py-0.5 text-[10px] font-bold uppercase text-ink-950">{t('dash.today')}</span>}
      <span className={`text-[11px] font-semibold uppercase tracking-wider ${isToday ? 'text-volt-300' : 'text-mist-400'}`}>{t(`weekday.${dow}`)}</span>
      <span className="font-display text-xl font-bold">{date.getDate()}</span>
      <span className="mt-1.5 h-6 text-center text-[11px] leading-tight text-mist-400">{d ? (tr.lang === 'en' ? d.title.split(' ')[0] : tr.any(d.title)) : t('dash.rest')}</span>
      {complete ? <CheckCircle2 size={16} className="text-volt-400" /> : partial ? <span className="h-3.5 w-3.5 rounded-full border-2 border-volt-400/70 border-t-transparent" /> : <span className={`h-3.5 w-3.5 rounded-full ${d ? 'bg-white/10' : ''}`} />}
    </button>
  )
}

export default function Dashboard({ go }) {
  const { state } = useStore()
  const { t, tr, locale } = useI18n()
  const plan = state.plan
  if (!plan) {
    return (
      <div className="card p-8">
        {state.busy ? <Spinner label={t('dash.building')} /> : <p className="text-sm text-mist-400">{t('dash.noPlan')}</p>}
        <div className="mt-6"><AgentLog log={state.log} compact /></div>
      </div>
    )
  }

  const tDow = todayDow()
  const today = plan.workout.days.find((d) => d.dow === tDow)
  const next = today || plan.workout.days.find((d) => d.dow > tDow) || plan.workout.days[0]
  const focus = today || next
  const prog = weekProgress(state)
  const last = state.history[0]
  const firstName = state.profile.name?.split(' ')[0]
  const hour = new Date().getHours()
  const greeting = t(hour < 12 ? 'dash.morning' : hour < 18 ? 'dash.afternoon' : 'dash.evening')

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mist-400">{firstName ? t('dash.greet', { greeting, name: firstName }) : greeting} — {new Date().toLocaleDateString(locale, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
          <h1 className="h-display mt-1 text-5xl sm:text-6xl">{t(today ? 'dash.trainingDay' : 'dash.recoveryDay')}</h1>
        </div>
        <div className="flex items-center gap-3">
          <ModeBadge />
          <button type="button" onClick={() => go('live')} className="btn-primary"><Video size={16} /> {t('dash.liveBtn')}</button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="card relative overflow-hidden p-6 sm:p-7">
            <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-volt-400/10 blur-3xl" />
            <div className="relative grid gap-6 md:grid-cols-[1fr_auto]">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-volt-300">
                  <span className="rounded-full bg-volt-400/15 px-2.5 py-1">{t(today ? 'dash.todayW' : 'dash.next')}</span>
                  <span className="rounded-full bg-white/5 px-2.5 py-1 text-mist-200">{t('level.intensity', { level: t(`level.${focus.level}`) })}</span>
                  <span className="rounded-full bg-white/5 px-2.5 py-1 text-mist-200 flex items-center gap-1"><Clock size={12} /> {t('dash.minutes', { n: focus.minutes })}</span>
                </div>
                <h2 className="h-display mt-4 text-4xl sm:text-5xl">{tr.any(focus.title)}</h2>
                <p className="mt-2 text-sm text-mist-400">{t('dash.meta', { dow: t(`weekday.${focus.dow}`), n: focus.exercises.length })} · {tr.any(focus.warmup)}</p>
                <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                  {focus.exercises.map((e) => (
                    <li key={e.uid} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-ink-950/40 px-3.5 py-2.5 text-sm">
                      <span className="truncate">{tr.exName(e)}{e.track && <span className="ml-2 rounded bg-volt-400/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-volt-300">{t('dash.vision')}</span>}</span>
                      <span className="shrink-0 font-display text-base font-bold text-mist-200 tabular">{e.sets} × {tr.reps(e.reps)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={() => go('workout')} className="btn-primary">{t('dash.start')} <ArrowRight size={16} /></button>
                  {focus.exercises.find((e) => e.track) && (
                    <button type="button" onClick={() => go('live', { dayId: focus.id, uid: focus.exercises.find((e) => e.track).uid })} className="btn-ghost"><Video size={16} /> {t('dash.track')}</button>
                  )}
                </div>
              </div>
              <div className="hidden h-full min-h-[260px] items-center md:flex">
                <ExerciseDemo anim={focus.exercises[0]?.anim || 'squat'} className="h-64 w-auto" />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase"><CalendarDays size={20} className="text-volt-400" /> {t('dash.week')}</h3>
              <button type="button" onClick={() => go('workout')} className="text-sm font-semibold text-volt-300 hover:underline cursor-pointer">{t('dash.openPlanner')}</button>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {WEEKDAYS.map((w, i) => (
                <DayCell key={w} dow={i} isToday={i === tDow} d={plan.workout.days.find((d) => d.dow === i)} state={state} onClick={() => go('workout')} />
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card p-6">
            <h3 className="mb-4 flex items-center gap-2 font-display text-2xl font-bold uppercase"><Flame size={20} className="text-volt-400" /> {t('dash.progress')}</h3>
            <div className="flex items-center gap-5">
              <Ring value={prog.pct} label={t('dash.complete')} />
              <div className="text-sm">
                <p className="font-display text-3xl font-extrabold tabular">{prog.done}<span className="text-mist-500">/{prog.total}</span></p>
                <p className="text-mist-400">{t('dash.exDone')}</p>
                <p className="mt-2 text-xs text-mist-500">{t('dash.sessions', { sessions: plan.workout.days.length, rest: plan.workout.restDays })}</p>
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h3 className="mb-4 flex items-center gap-2 font-display text-2xl font-bold uppercase"><HeartPulse size={20} className="text-volt-400" /> {t('dash.recovery')}</h3>
            <p className="font-display text-3xl font-extrabold text-volt-300">{t(`recovery.${state.profile.recovery}`)}</p>
            <p className="mt-1 text-xs text-mist-500">{t('dash.selfReported')}{last ? t('dash.lastFeedback') : ''}</p>
            {last?.feedback ? (
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                {[[t('dash.fatigue'), t(`fatigue.${last.feedback.fatigue}`)], [t('dash.discomfort'), t(`discomfort.${last.feedback.discomfort}`)]].map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-white/[0.04] px-3 py-2"><div className="uppercase tracking-wider text-mist-500">{k}</div><div className={`font-semibold ${last.feedback.discomfort === 'pain' ? 'text-danger-400' : 'text-mist-50'}`}>{v}</div></div>
                ))}
              </div>
            ) : <p className="mt-3 text-sm text-mist-400">{t('dash.noHistory')}</p>}
          </section>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h3 className="mb-4 flex items-center gap-2 font-display text-2xl font-bold uppercase"><Sparkles size={20} className="text-volt-400" /> {t('dash.coach')}</h3>
          {plan.safetyNote && <p className="mb-3 rounded-xl border border-danger-400/30 bg-danger-400/10 p-3 text-sm text-danger-400">{tr.any(plan.safetyNote)}</p>}
          <ul className="space-y-2.5 text-sm text-mist-200">
            {plan.adjustments.map((a, i) => <li key={i} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-volt-400" />{tr.any(a)}</li>)}
            {plan.workout.guidance.map((g, i) => <li key={`g${i}`} className="flex gap-3 text-mist-400"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mist-500" />{tr.any(g)}</li>)}
          </ul>
        </section>
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase"><Sparkles size={20} className="text-volt-400" /> {t('dash.activity')}</h3>
            {state.busy && <Spinner label={t('ui.running')} />}
          </div>
          <AgentLog log={state.log} compact limit={5} />
        </section>
      </div>

      <section className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-2xl font-bold uppercase">{t('dash.meals')}</h3>
          <button type="button" onClick={() => go('nutrition')} className="text-sm font-semibold text-volt-300 hover:underline cursor-pointer">{t('dash.openNutrition')}</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {['breakfast', 'lunch', 'dinner'].map((k) => {
            const raw = plan.meals[k]
            const m = tr.meal(raw)
            return (
              <button type="button" key={k} onClick={() => go('nutrition')} className="card card-hover group overflow-hidden text-left cursor-pointer">
                <div className="relative h-36 overflow-hidden">
                  {raw.image ? <img src={asset(raw.image)} alt={m.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" /> : <div className="flex h-full items-center justify-center bg-ink-700 px-4 text-center text-sm text-mist-400">{m.name}</div>}
                  <span className="absolute left-3 top-3 rounded-full bg-ink-950/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-volt-300 backdrop-blur">{t(`slot.${k}`)}</span>
                </div>
                <div className="p-4"><p className="font-display text-xl font-bold">{m.name}</p><p className="mt-1 line-clamp-2 text-xs text-mist-400">{m.nutrition}</p></div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
