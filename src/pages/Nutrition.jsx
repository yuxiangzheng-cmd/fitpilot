import React, { useMemo, useState } from 'react'
import { RefreshCw, Download, Copy, ShoppingCart, Leaf, AlertCircle, Wallet } from 'lucide-react'
import { useStore } from '../lib/store.jsx'
import { ModeBadge, Spinner } from '../components/ui.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { asset } from '../lib/assets.js'

const SLOTS = ['breakfast', 'lunch', 'dinner']

// Aggregates by the language-independent English item name.
export function shoppingList(meals) {
  const map = new Map()
  const all = [...SLOTS.map((k) => meals[k]), ...(meals.snacks || [])].filter(Boolean)
  for (const m of all) for (const i of m.ingredients) {
    if (!map.has(i.item)) map.set(i.item, [])
    map.get(i.item).push(i.qty)
  }
  return [...map.entries()].map(([item, qtys]) => ({ item, qty: qtys.join(' + ') }))
}

function MealCard({ meal, slot, onSwap, busy }) {
  const { t, tr } = useI18n()
  return (
    <article className="card card-hover overflow-hidden">
      <div className="relative h-52 overflow-hidden">
        {meal.image ? <img src={asset(meal.image)} alt={meal.name} className="h-full w-full object-cover" loading="lazy" /> : <div className="flex h-full items-center justify-center bg-ink-700 px-6 text-center text-sm text-mist-400">{meal.name}</div>}
        <span className="absolute left-3 top-3 rounded-full bg-ink-950/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-volt-300 backdrop-blur">{t(`slot.${slot}`)}</span>
        <span className="absolute right-3 top-3 rounded-full bg-ink-950/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-mist-200 backdrop-blur">{t(`diet.${meal.diet}`)}</span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-2xl font-bold">{meal.name}</h3>
            {meal.allergens?.length > 0 && <p className="mt-1 text-[11px] text-mist-500">{t('nut.contains')}{meal.allergens.map(tr.allergen).join(t('ui.listSep'))}</p>}
          </div>
          <button type="button" onClick={onSwap} disabled={busy} className="btn-ghost shrink-0 px-3 py-2 text-xs"><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /> {t('nut.swap')}</button>
        </div>

        <div className="mt-4 grid gap-5 sm:grid-cols-[1fr_1.3fr]">
          <div>
            <h4 className="label mb-2">{t('nut.ingredients')}</h4>
            <ul className="space-y-1.5 text-sm">{meal.ingredients.map((i) => <li key={i.item} className="flex justify-between gap-3 border-b border-white/[0.05] pb-1.5"><span>{i.item}</span><span className="text-mist-400 tabular">{i.qty}</span></li>)}</ul>
          </div>
          <div>
            <h4 className="label mb-2">{t('nut.prep')}</h4>
            <ol className="space-y-1.5 text-sm text-mist-200">{meal.instructions.map((s, i) => <li key={i} className="flex gap-2"><span className="font-display text-volt-400">{i + 1}</span>{s}</li>)}</ol>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-volt-400/[0.07] p-4">
          <h4 className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-volt-300"><Leaf size={13} /> {t('nut.why')}</h4>
          <p className="text-sm text-mist-200">{meal.nutrition}</p>
        </div>

        {meal.substitutions?.length > 0 && (
          <div className="mt-3 text-sm">
            <h4 className="label mb-1">{t('nut.subs')}</h4>
            <ul className="space-y-1 text-mist-300">{meal.substitutions.map((s) => <li key={s.instead + s.use}>· {s.instead} → <span className="text-mist-50">{s.use}</span>{s.note && <span className="text-mist-500"> ({s.note})</span>}</li>)}</ul>
          </div>
        )}
        {meal.budgetTip && <p className="mt-3 flex items-start gap-2 text-xs text-mist-400"><Wallet size={14} className="mt-0.5 shrink-0 text-volt-400" />{meal.budgetTip}</p>}
      </div>
    </article>
  )
}

export default function Nutrition() {
  const { state, run } = useStore()
  const { t, tr, locale } = useI18n()
  const [checked, setChecked] = useState({})
  const [copied, setCopied] = useState(false)
  const meals = state.plan?.meals
  const list = useMemo(() => (meals ? shoppingList(meals) : []), [meals])

  if (!meals) return <div className="card p-8"><Spinner label={t('nut.waiting')} /></div>

  const view = { ...meals, breakfast: tr.meal(meals.breakfast), lunch: tr.meal(meals.lunch), dinner: tr.meal(meals.dinner), snacks: (meals.snacks || []).map((s) => tr.meal(s)) }
  const exportText = () => {
    const lines = [`${t('nut.exportTitle')} — ${new Date().toLocaleDateString(locale)}`, '']
    for (const k of SLOTS) lines.push(`${t(`slot.${k}`)}: ${view[k].name}`)
    if (meals.snacks?.length) lines.push(`${t('slot.snacks')}: ${view.snacks.map((s) => s.name).join(', ')}`)
    lines.push('', t('nut.items'), ...list.map((i) => `- ${tr.item(i.item)}: ${tr.qty(i.qty)}`))
    return lines.join('\n')
  }
  const download = () => {
    const blob = new Blob([exportText()], { type: 'text/plain;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'fitpilot-shopping-list.txt'
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exportText())
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      download()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mist-400">{t('nut.kicker')}</p>
          <h1 className="h-display mt-1 text-5xl sm:text-6xl">{t('nut.title')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-mist-400">{tr.any(meals.note)}</p>
        </div>
        <ModeBadge />
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-sm text-mist-300">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-volt-400" />
        <p>{t('nut.disclaimer')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {SLOTS.map((k) => (
          <MealCard key={meals[k].uid || k} meal={view[k]} slot={k} busy={state.busy} onSwap={() => run('swap-meal', { slot: k }, 200)} />
        ))}
      </div>

      {meals.snacks?.length > 0 && (
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-2xl font-bold uppercase">{t('nut.snacks')}</h3>
            <button type="button" onClick={() => run('swap-meal', { slot: 'snacks' }, 200)} disabled={state.busy} className="btn-ghost px-3 py-2 text-xs"><RefreshCw size={14} className={state.busy ? 'animate-spin' : ''} /> {t('nut.swapSnacks')}</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {meals.snacks.map((s, i) => (
              <div key={s.uid || s.id} className="rounded-xl border border-white/[0.06] bg-ink-950/40 p-4">
                <p className="font-display text-lg font-bold">{view.snacks[i].name}</p>
                <p className="text-xs text-mist-400">{view.snacks[i].ingredients.map((ing) => ing.item).join(' · ')}{s.allergens.length ? t('nut.containsLower', { list: s.allergens.map(tr.allergen).join(t('ui.listSep')) }) : ''}</p>
                <p className="mt-2 text-sm text-mist-200">{view.snacks[i].nutrition}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase"><ShoppingCart size={20} className="text-volt-400" /> {t('nut.shopping')}</h3>
          <div className="flex gap-2">
            <button type="button" onClick={copy} className="btn-ghost"><Copy size={15} /> {t(copied ? 'nut.copied' : 'nut.copy')}</button>
            <button type="button" onClick={download} className="btn-primary"><Download size={15} /> {t('nut.export')}</button>
          </div>
        </div>
        <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {list.map(({ item, qty }) => (
            <li key={item}>
              <label className="flex cursor-pointer items-center gap-3 border-b border-white/[0.05] py-2 text-sm">
                <input type="checkbox" className="peer sr-only" checked={!!checked[item]} onChange={() => setChecked((c) => ({ ...c, [item]: !c[item] }))} />
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${checked[item] ? 'border-volt-400 bg-volt-400 text-ink-950' : 'border-white/20'}`}>{checked[item] ? '✓' : ''}</span>
                <span className={`flex-1 ${checked[item] ? 'text-mist-500 line-through' : ''}`}>{tr.item(item)}</span>
                <span className="text-xs text-mist-400 tabular">{tr.qty(qty)}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
