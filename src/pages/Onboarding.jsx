import React, { useState } from 'react'
import { Activity, ShieldCheck, Video, ChevronRight, AlertTriangle } from 'lucide-react'
import { useStore } from '../lib/store.jsx'
import { useI18n, LangSwitch } from '../lib/i18n.jsx'
import { ChipGroup, AgentLog, ModeBadge } from '../components/ui.jsx'
import ExerciseDemo from '../components/ExerciseDemo.jsx'
import { WEEKDAYS, ALLERGENS, LIMITATION_AREAS } from '../lib/data.js'

const DEFAULT = {
  name: '', ageGroup: '18–24', experience: 'beginner', goal: 'strength',
  equipment: ['bodyweight'], days: [0, 2, 4], duration: 30,
  diet: 'none', allergies: [], budget: 'medium', snacks: true,
  recovery: 'rested', limitationAreas: [], limitations: '',
}

const SECTION = 'flex gap-6'
const NUM = 'font-display text-4xl font-extrabold text-volt-400/80 leading-none w-8 shrink-0'
const H = 'font-display text-2xl font-bold uppercase mb-4'
const FIELDS = 'mb-5'

function Field({ label, children, hint }) {
  return (
    <div className={FIELDS}>
      <span className="label">{label}</span>
      {children}
      {hint && <p className="mt-2 text-xs text-mist-500">{hint}</p>}
    </div>
  )
}

const labelled = (t, group, values) => values.map((v) => ({ value: v, label: t(`${group}.${v}`) }))

export default function Onboarding({ editing, onDone }) {
  const { setProfile, run, state } = useStore()
  const { t } = useI18n()
  const [p, setP] = useState(editing ? { ...DEFAULT, ...state.profile } : DEFAULT)
  const [error, setError] = useState(null)
  const set = (k, v) => setP((s) => ({ ...s, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    if (!p.days.length) return setError(t('ob.errDays'))
    setProfile(p)
    const res = await run('regenerate', { profile: p })
    if (res.error) setError(res.error)
    else onDone()
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-white/[0.06] p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 top-10 h-[520px] w-[520px] rounded-full bg-volt-400/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-volt-400 text-ink-950"><Activity size={20} strokeWidth={3} /></span>
            FitPilot
          </div>
          <h1 className="h-display relative mt-10 text-[64px]">
            {t('ob.title1')} <span className="text-volt-400">{t('ob.title2')}</span>
          </h1>
          <p className="relative mt-5 max-w-md text-mist-400">{t('ob.sub')}</p>
        </div>
        <div className="relative flex items-center gap-6">
          <ExerciseDemo anim="squat" className="h-56 w-auto animate-float" />
          <ul className="space-y-4 text-sm text-mist-200">
            <li className="flex gap-3"><Video className="mt-0.5 shrink-0 text-volt-400" size={18} /> {t('ob.f1')}</li>
            <li className="flex gap-3"><Activity className="mt-0.5 shrink-0 text-volt-400" size={18} /> {t('ob.f2')}</li>
            <li className="flex gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-volt-400" size={18} /> {t('ob.f3')}</li>
          </ul>
        </div>
        <p className="relative text-xs text-mist-500">{t(editing ? 'ob.footEdit' : 'ob.foot')}</p>
      </aside>

      <form onSubmit={submit} className="mx-auto w-full max-w-2xl p-6 sm:p-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="h-display text-4xl">{t(editing ? 'ob.hEdit' : 'ob.hNew')}</h2>
            <p className="mt-2 text-sm text-mist-400">{t('ob.sub2')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2"><ModeBadge /><LangSwitch /></div>
        </div>

        <div className="space-y-9">
          <section className={SECTION}><span className={NUM}>01</span>
            <div className="min-w-0 flex-1">
              <h3 className={H}>{t('ob.s1')}</h3>
              <Field label={t('ob.name')}><input className="field" value={p.name} onChange={(e) => set('name', e.target.value)} placeholder={t('ob.namePh')} /></Field>
              <Field label={t('ob.age')}><ChipGroup options={labelled(t, 'age', ['Under 18', '18–24', '25–34', '35–44', '45–54', '55+'])} value={p.ageGroup} onChange={(v) => set('ageGroup', v)} /></Field>
              <Field label={t('ob.exp')}><ChipGroup options={labelled(t, 'exp', ['beginner', 'intermediate', 'advanced'])} value={p.experience} onChange={(v) => set('experience', v)} /></Field>
            </div>
          </section>

          <section className={SECTION}><span className={NUM}>02</span>
            <div className="min-w-0 flex-1">
              <h3 className={H}>{t('ob.s2')}</h3>
              <Field label={t('ob.goal')}><ChipGroup options={labelled(t, 'goal', ['strength', 'endurance', 'mobility', 'wellness'])} value={p.goal} onChange={(v) => set('goal', v)} /></Field>
              <Field label={t('ob.days')} hint={t('ob.daysHint')}><ChipGroup options={WEEKDAYS.map((w, i) => ({ value: i, label: t(`weekday.${i}`) }))} multiple value={p.days} onChange={(v) => set('days', v)} /></Field>
              <Field label={t('ob.duration')}><ChipGroup options={[20, 30, 45, 60].map((d) => ({ value: d, label: t('ob.min', { n: d }) }))} value={p.duration} onChange={(v) => set('duration', v)} /></Field>
              <Field label={t('ob.equipment')}><ChipGroup options={labelled(t, 'equip', ['bodyweight', 'dumbbells', 'bands'])} multiple value={p.equipment} onChange={(v) => set('equipment', v.length ? v : ['bodyweight'])} /></Field>
            </div>
          </section>

          <section className={SECTION}><span className={NUM}>03</span>
            <div className="min-w-0 flex-1">
              <h3 className={H}>{t('ob.s3')}</h3>
              <Field label={t('ob.diet')}><ChipGroup options={labelled(t, 'diet', ['none', 'vegetarian', 'vegan', 'pescatarian'])} value={p.diet} onChange={(v) => set('diet', v)} /></Field>
              <Field label={t('ob.allergies')} hint={t('ob.allergiesHint')}><ChipGroup options={labelled(t, 'allergen', ALLERGENS)} multiple value={p.allergies} onChange={(v) => set('allergies', v)} /></Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t('ob.budget')}><ChipGroup options={labelled(t, 'budget', ['low', 'medium', 'high'])} value={p.budget} onChange={(v) => set('budget', v)} /></Field>
                <Field label={t('ob.snacks')}><ChipGroup options={[{ value: true, label: t('ob.snacksYes') }, { value: false, label: t('ob.snacksNo') }]} value={p.snacks} onChange={(v) => set('snacks', v)} /></Field>
              </div>
            </div>
          </section>

          <section className={SECTION}><span className={NUM}>04</span>
            <div className="min-w-0 flex-1">
              <h3 className={H}>{t('ob.s4')}</h3>
              <Field label={t('ob.recovery')}><ChipGroup options={labelled(t, 'recovery', ['rested', 'slightly sore', 'very sore'])} value={p.recovery} onChange={(v) => set('recovery', v)} /></Field>
              <Field label={t('ob.areas')} hint={t('ob.areasHint')}><ChipGroup options={labelled(t, 'area', LIMITATION_AREAS)} multiple value={p.limitationAreas} onChange={(v) => set('limitationAreas', v)} /></Field>
              <Field label={t('ob.notes')}><textarea className="field min-h-[88px]" value={p.limitations} onChange={(e) => set('limitations', e.target.value)} placeholder={t('ob.notesPh')} /></Field>
            </div>
          </section>
        </div>

        {error && (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-danger-400/30 bg-danger-400/10 px-4 py-3 text-sm text-danger-400"><AlertTriangle size={16} /> {error}</div>
        )}

        <div className="mt-10 flex flex-col gap-4 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-mist-500">{t('ob.planNote')}</p>
          <button type="submit" disabled={state.busy} className="btn-primary px-7 py-3.5 text-base">
            {state.busy ? t('ob.building') : t(editing ? 'ob.saveEdit' : 'ob.build')} {!state.busy && <ChevronRight size={18} />}
          </button>
        </div>
        {state.busy && (
          <div className="card mt-6 p-5">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mist-400"><Activity size={14} className="text-volt-400" /> {t('ob.activity')}</div>
            <AgentLog log={state.log} compact limit={4} />
          </div>
        )}
      </form>
    </div>
  )
}
