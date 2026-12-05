import React, { useState } from 'react'
import { Pencil, RefreshCw, Trash2, ShieldCheck, Activity, AlertTriangle } from 'lucide-react'
import { useStore } from '../lib/store.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { WEEKDAYS, ALLERGENS } from '../lib/data.js'
import { AgentLog, ModeBadge, Spinner } from '../components/ui.jsx'

function Row({ k, v }) {
  return <div className="flex justify-between gap-4 border-b border-white/[0.05] py-2.5 text-sm"><span className="text-mist-400">{k}</span><span className="text-right font-medium text-mist-50">{v}</span></div>
}

export default function Profile({ onEdit }) {
  const { state, run, reset } = useStore()
  const { t } = useI18n()
  const [confirm, setConfirm] = useState(false)
  const p = state.profile
  const list = (items) => items.map((x) => t(x)).join(t('ui.listSep'))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mist-400">{t('pro.kicker')}</p>
          <h1 className="h-display mt-1 text-5xl sm:text-6xl">{p.name ? p.name : t('pro.title')}</h1>
        </div>
        <div className="flex gap-2">
          <ModeBadge />
          <button type="button" onClick={onEdit} className="btn-primary"><Pencil size={15} /> {t('pro.edit')}</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-6">
          <h3 className="mb-3 font-display text-2xl font-bold uppercase">{t('pro.you')}</h3>
          <Row k={t('pro.age')} v={t(`age.${p.ageGroup}`)} />
          <Row k={t('pro.exp')} v={t(`exp.${p.experience}`)} />
          <Row k={t('pro.goal')} v={t(`goal.${p.goal}`)} />
          <Row k={t('pro.recovery')} v={t(`recovery.${p.recovery}`)} />
          <Row k={t('pro.areas')} v={p.limitationAreas.length ? list(p.limitationAreas.map((a) => `area.${a}`)) : t('pro.none')} />
          {p.limitations && <Row k={t('pro.notes')} v={p.limitations} />}
        </section>
        <section className="card p-6">
          <h3 className="mb-3 font-display text-2xl font-bold uppercase">{t('pro.training')}</h3>
          <Row k={t('pro.days')} v={list(p.days.map((d) => `weekday.${d}`))} />
          <Row k={t('pro.length')} v={t('ob.min', { n: p.duration })} />
          <Row k={t('pro.equipment')} v={list(p.equipment.map((e) => `equip.${e}`))} />
        </section>
        <section className="card p-6">
          <h3 className="mb-3 font-display text-2xl font-bold uppercase">{t('pro.nutrition')}</h3>
          <Row k={t('pro.diet')} v={t(`diet.${p.diet}`)} />
          <Row k={t('pro.allergies')} v={p.allergies.length ? list(ALLERGENS.filter((a) => p.allergies.includes(a)).map((a) => `allergen.${a}`)) : t('pro.none')} />
          <Row k={t('pro.budget')} v={t(`budget.${p.budget}`)} />
          <Row k={t('pro.snacks')} v={t(p.snacks ? 'pro.snacksYes' : 'pro.snacksNo')} />
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h3 className="mb-3 font-display text-2xl font-bold uppercase">{t('pro.controls')}</h3>
          <p className="mb-4 text-sm text-mist-400">{t('pro.controlsSub')}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => run('regenerate')} disabled={state.busy} className="btn-primary"><RefreshCw size={15} className={state.busy ? 'animate-spin' : ''} /> {t('pro.regenerate')}</button>
            {!confirm ? (
              <button type="button" onClick={() => setConfirm(true)} className="btn-danger"><Trash2 size={15} /> {t('pro.clear')}</button>
            ) : (
              <button type="button" onClick={() => { reset(); setConfirm(false) }} className="btn-danger"><AlertTriangle size={15} /> {t('pro.confirm')}</button>
            )}
          </div>
          {state.busy && <div className="mt-4"><Spinner label={t('pro.rebuilding')} /></div>}
        </section>
        <section className="card p-6">
          <h3 className="mb-3 flex items-center gap-2 font-display text-2xl font-bold uppercase"><ShieldCheck size={20} className="text-volt-400" /> {t('pro.privacy')}</h3>
          <ul className="space-y-2 text-sm text-mist-300">
            <li>· {t('pro.p1')}</li>
            <li>· {t('pro.p2')}</li>
            <li>· {t('pro.p3')}</li>
          </ul>
        </section>
      </div>

      <section className="card p-6">
        <h3 className="mb-4 flex items-center gap-2 font-display text-2xl font-bold uppercase"><Activity size={20} className="text-volt-400" /> {t('pro.log')}</h3>
        <p className="mb-4 text-xs text-mist-500">{t('pro.logSub')}</p>
        <AgentLog log={state.log} />
      </section>
    </div>
  )
}
