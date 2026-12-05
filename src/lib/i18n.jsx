import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Languages } from 'lucide-react'
import { EXERCISES, MEALS } from './data.js'
import { en, zh } from './locales/ui.js'
import { zhExercises, zhMeals, zhItems, zhQuantity, zhSentences, zhSubNotes } from './locales/zh-data.js'

const LANG_KEY = 'fitpilot-lang'
const DICTS = { en, zh }
export const LOCALES = { en: 'en-US', zh: 'zh-CN' }
export const VOICE_LANGS = { en: 'en-US', zh: 'zh-CN' }

// English option label -> Chinese, for labels the planner writes into log summaries.
const LABEL_ZH = {}
for (const g of ['exp', 'goal', 'diet', 'budget', 'equip', 'recovery', 'allergen', 'area']) for (const k in en[g]) LABEL_ZH[en[g][k]] = zh[g][k]
for (const g of ['exp', 'goal']) for (const k in en[g]) LABEL_ZH[k] = zh[g][k]

const get = (dict, key) => key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict)
const fmt = (s, params) => (params ? s.replace(/\{(\w+)\}/g, (_, k) => (params[k] ?? '')) : s)

// ---------- Translators for library data and English strings stored in plans, history and logs ----------

const exerciseOf = (x) => {
  if (!x) return null
  if (typeof x === 'object') return EXERCISES.find((e) => e.id === (x.libId || x.id)) || null
  return EXERCISES.find((e) => e.id === x || e.name === x) || null
}
const enName = (x) => (typeof x === 'object' ? x.name : (exerciseOf(x)?.name || x))
const enMealName = (x) => (typeof x === 'object' ? x.name : x)
const ALLERGEN_KEYS = { dairy: '乳制品', gluten: '麸质', egg: '蛋类', peanut: '花生', 'tree nut': '坚果', soy: '大豆', fish: '鱼类', shellfish: '贝类', sesame: '芝麻' }

const enTr = {
  lang: 'en',
  exName: enName,
  muscle: (x) => (typeof x === 'object' ? x.muscle : (exerciseOf(x)?.muscle || '')),
  instructions: (x) => (typeof x === 'object' ? x.instructions : exerciseOf(x)?.instructions || []),
  cues: (x) => exerciseOf(x)?.cues || [],
  mealName: enMealName,
  meal: (m) => ({ ...m, substitutions: (m.substitutions || []).map((s) => ({ ...s, use: s.use ?? s.qty })) }),
  item: (s) => s,
  qty: (q) => q,
  reps: (r) => r,
  allergen: (k) => k,
  any: (s) => s,
}

function makeZhTr(t) {
  const zh = (x) => zhExercises[exerciseOf(x)?.id]
  const zhMealName = (x) => {
    const name = enMealName(x)
    const lib = MEALS.find((m) => m.name === name)
    return (lib && zhMeals[lib.id]?.name) || zhSentences[name] || name
  }
  const item = (s) => zhItems[s] || s
  // Translates a name that may be an exercise, meal, day title or plain text.
  const name = (s) => {
    const ex = exerciseOf(s)
    if (ex) return zhExercises[ex.id].name
    if (LABEL_ZH[s]) return LABEL_ZH[s]
    if (MEALS.some((m) => m.name === s) || /Grain Bowl$/.test(s)) return zhMealName(s)
    return zhSentences[s] || s
  }
  const pairs = [
    ...Object.keys(zhSentences).filter((k) => /^[A-Z]/.test(k)).map((k) => [k, zhSentences[k]]),
    ...MEALS.map((m) => [m.name, zhMeals[m.id].name]),
    ...['Breakfast', 'Lunch', 'Dinner'].map((k) => [`${k} Grain Bowl`, zhSentences[`${k} Grain Bowl`] || zhMeals['bowl-fallback'].name]),
  ].sort((a, b) => b[0].length - a[0].length)

  const any = (s) => {
    if (typeof s !== 'string') return s
    if (zhSentences[s]) return zhSentences[s]
    let m
    if ((m = s.match(/^(\d+) rest days are scheduled this week/))) return `${m[1]} 个休息日已排入本周计划——恢复也是计划的一部分。`
    if ((m = s.match(/^Replaced (.+) with (.+)\.$/))) return `已将「${name(m[1])}」替换为「${name(m[2])}」。`
    if ((m = s.match(/^Swapped (\w+) for (.+)\.$/))) return m[2] === 'new snacks' ? '已更换加餐。' : `已将${t(`slot.${m[1]}`)}换为「${zhMealName(m[2])}」。`
    if (s === 'Swapped the two training days.') return '已对调这两个训练日。'
    if (s === 'Moved the workout.') return '已移动这次训练。'
    if ((m = s.match(/^Drafted (\d+) sessions? \((.+)\)\.$/)))
      return `已拟定 ${m[1]} 次训练（${m[2].split(', ').map((p) => { const [d, title] = p.split(': '); return `${t(`weekday.${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(d)}`)}：${name(title)}` }).join('、')}）。`
    if ((m = s.match(/^Selected breakfast, lunch and dinner( plus snacks)?: (.+)\.$/)))
      return `已选定早餐、午餐和晚餐${m[1] ? '及加餐' : ''}：${m[2].split(' · ').map(zhMealName).join(' · ')}。`
    if ((m = s.match(/^Loaded local profile: (.+), (.+), (\d+) days\/week, allergies: (.+)\.$/))) {
      const allergies = m[4] === 'none' ? '无' : /^\d+$/.test(m[4]) ? `${m[4]} 种` : m[4].split(', ').map(name).join('、')
      return `已加载本地档案：${name(m[1])}，${name(m[2])}，每周 ${m[3]} 天，过敏原：${allergies}。`
    }
    if ((m = s.match(/^Read (\d+) workout records? from local storage\.$/))) return `已从本地存储读取 ${m[1]} 条训练记录。`
    if ((m = s.match(/^Found (\d+) issue\(s\): (.+)$/)))
      return `发现 ${m[1]} 个问题：${m[2].split(/\. (?=[A-Z])/).map((issue) => any(issue.replace(/\.$/, ''))).join('')}`
    if ((m = s.match(/^Saved updated plan to this browser( with (\d+) adjustment note\(s\))?\.$/)))
      return `已将更新后的计划保存到此浏览器${m[1] ? `，附 ${m[2]} 条调整说明` : ''}。`
    if ((m = s.match(/^Only (\d+) minutes available next time/))) return `下次只有 ${m[1]} 分钟可用，因此已缩减下一次训练以适应时间。`
    if ((m = s.match(/^(\d+)% of the planned exercises/))) return `计划中的动作完成了 ${m[1]}%，因此下一次训练保持适中的量。`
    if ((m = s.match(/^Built (\d+) (\w+) sessions for a (\w+) level/))) return `已为${t(`exp.${m[3]}`)}水平制定 ${m[1]} 次${t(`goal.${m[2]}`)}训练，并根据你的器械和时间安排进行了匹配。`
    if ((m = s.match(/^Failed: (.+)$/))) return `失败：${m[1]}`
    if ((m = s.match(/^(.+): (fewer than 3 exercises|sets out of safe range \((\d+)\)|reps out of safe range \((\d+)\)|rest is too short \((\d+)s\))\.?$/))) {
      const v = m[3] || m[4] || m[5]
      const tail = m[2].startsWith('fewer') ? '动作少于 3 个' : m[2].startsWith('sets') ? `组数超出安全范围（${v}）` : m[2].startsWith('reps') ? `次数超出安全范围（${v}）` : `组间休息过短（${v} 秒）`
      return `${name(m[1])}：${tail}。`
    }
    if ((m = s.match(/^(.+) conflicts with a reported limitation\.$/))) return `${name(m[1])}与你报告的受限部位冲突。`
    if ((m = s.match(/^Missing (breakfast|lunch|dinner)\.$/))) return `缺少${t(`slot.${m[1]}`)}。`
    if ((m = s.match(/^(.+) contains a (reported allergen|restricted-dieting language)\.$/)))
      return `${name(m[1])}${m[2] === 'reported allergen' ? '含有你报告的过敏原' : '包含限制性节食相关的表述'}。`
    if ((m = s.match(/^Rep (\d+)\. (.+)$/))) return `第 ${m[1]} 次。${zhSentences[m[2]] || m[2]}`
    if ((m = s.match(/^(.+) — Live Coach session$/))) return `${name(m[1])}——实时教练训练`
    let out = s
    for (const [k, v] of pairs) out = out.split(k).join(v)
    return out
  }

  return {
    lang: 'zh',
    exName: (x) => zh(x)?.name || enName(x),
    muscle: (x) => zh(x)?.muscle || enTr.muscle(x),
    instructions: (x) => zh(x)?.instructions || enTr.instructions(x),
    cues: (x) => zh(x)?.cues || [],
    mealName: zhMealName,
    meal: (m) => {
      const d = zhMeals[m.id]
      if (!d) return m
      return {
        ...m,
        name: zhMealName(m),
        ingredients: m.ingredients.map((i) => ({ item: item(i.item), qty: zhQuantity(i.qty) })),
        instructions: d.instructions,
        nutrition: d.nutrition,
        substitutions: (m.substitutions || []).map((s) => ({ instead: item(s.instead), use: item(s.use ?? s.qty), note: s.note ? zhSubNotes[s.note] || s.note : undefined })),
        budgetTip: d.budgetTip,
      }
    },
    item,
    qty: (q) => q.split(' + ').map(zhQuantity).join(' + '),
    reps: (r) => (typeof r === 'string' ? r.replace(/sec$/, '秒') : r),
    allergen: (k) => ALLERGEN_KEYS[k] || k,
    any,
  }
}

// ---------- React context ----------

const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => (localStorage.getItem(LANG_KEY) === 'zh' ? 'zh' : 'en'))
  const setLang = (l) => {
    localStorage.setItem(LANG_KEY, l)
    setLangState(l)
  }
  const dict = DICTS[lang]
  const tr = useMemo(() => (lang === 'zh' ? makeZhTr((k, p) => fmt(get(zh, k) ?? k, p)) : enTr), [lang])
  const t = useCallback(
    (key, params) => {
      const s = get(dict, key)
      return typeof s === 'string' ? fmt(s, params) : key
    },
    [dict],
  )
  useEffect(() => {
    document.documentElement.lang = LOCALES[lang]
    document.title = dict.app.title
  }, [lang, dict])
  const value = useMemo(() => ({ lang, setLang, t, tr, locale: LOCALES[lang] }), [lang, t, tr])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useI18n = () => useContext(LangContext)

export function LangSwitch({ className = '' }) {
  const { lang, setLang, t } = useI18n()
  return (
    <div className={`inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 ${className}`} role="group" aria-label={t('lang.label')}>
      <Languages size={15} className="ml-1.5 text-mist-400" aria-hidden="true" />
      {['en', 'zh'].map((l) => (
        <button
          key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
          className={`rounded-full px-3 py-1 text-xs font-bold tracking-wide transition cursor-pointer ${lang === l ? 'bg-volt-400 text-ink-950' : 'text-mist-300 hover:bg-white/10 hover:text-mist-50'}`}
        >
          {l === 'en' ? 'EN' : '中文'}
        </button>
      ))}
    </div>
  )
}
