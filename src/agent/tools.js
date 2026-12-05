import { EXERCISES, MEALS, WEEKDAYS, allergyKey, LIMITATION_AREAS } from '../lib/data.js'

export const MODE_LABEL = 'Rule-based planner'
export const MODE_NOTE = 'No LLM API key is configured. Plans come from FitPilot\'s built-in rule-based planner — no generative AI is involved.'

let uidCounter = 0
const uid = (p) => `${p}-${Date.now().toString(36)}-${(uidCounter++).toString(36)}`

export const GOALS = {
  strength: { label: 'Strength', rotations: ['Full-Body Strength', 'Upper Body Focus', 'Lower Body Focus'], rest: 90, sets: 3 },
  endurance: { label: 'Endurance', rotations: ['Full-Body Circuit', 'Upper Body Circuit', 'Lower Body Circuit'], rest: 45, sets: 3 },
  mobility: { label: 'Mobility', rotations: ['Mobility & Core', 'Gentle Strength', 'Balance & Control'], rest: 30, sets: 2 },
  wellness: { label: 'General wellness', rotations: ['Full-Body Basics', 'Core & Posture', 'Light Full-Body'], rest: 60, sets: 2 },
}

const EXPERIENCE = {
  beginner: { sets: 0, repAdj: 0, note: 'Learn the movement pattern with a comfortable range.' },
  intermediate: { sets: 1, repAdj: 0, note: 'Use a load that leaves about 2 reps in reserve on the final set.' },
  advanced: { sets: 2, repAdj: 2, note: 'Take working sets close to technical failure while keeping every rep clean.' },
}

export function limitationAreas(profile) {
  const text = `${profile.limitations || ''} ${profile.limitationAreas?.join(' ') || ''}`.toLowerCase()
  return LIMITATION_AREAS.filter((a) => text.includes(a))
}

export function allowedExercises(profile, exclude = []) {
  const blocked = new Set(limitationAreas(profile))
  const equipment = new Set(['bodyweight', ...(profile.equipment || [])])
  return EXERCISES.filter(
    (e) => !exclude.includes(e.id) && !e.avoid?.some((a) => blocked.has(a)) && e.equipment.some((q) => equipment.has(q)),
  )
}

export function resistanceGuidance(ex, profile) {
  const needsLoad = !ex.equipment.includes('bodyweight')
  if (needsLoad && ex.equipment.includes('bands') && profile.equipment.includes('bands') && !ex.equipment.includes('dumbbells'))
    return 'Resistance band: choose a tension where the last 2 reps are challenging with clean form.'
  if (needsLoad) return 'Dumbbells: start light. The last 2 reps should feel challenging but never sloppy.'
  if (profile.experience !== 'beginner' && profile.equipment.includes('dumbbells') && ex.id === 'squat')
    return 'Bodyweight first. Add a dumbbell held at your chest once 12 reps feel comfortable.'
  return 'Bodyweight only — prioritise control and a comfortable range of motion.'
}

function estimateMinutes(exercises, rest) {
  return exercises.reduce((m, e) => m + e.sets * 0.8 + e.sets * (rest / 60), 0) + 5
}

export function generateWorkoutPlan(profile, feedback = null, history = []) {
  const goal = GOALS[profile.goal] || GOALS.wellness
  const exp = EXPERIENCE[profile.experience] || EXPERIENCE.beginner
  const pool = allowedExercises(profile)
  const days = [...profile.days].sort()
  const restDays = 7 - days.length

  const recoveryMode = profile.recovery === 'very sore' || feedback?.fatigue === 'high' || feedback?.fatigue === 'very high'
  const painMode = feedback?.discomfort === 'pain'
  const intensityCap = recoveryMode ? 'low' : profile.recovery === 'slightly sore' ? 'moderate' : 'high'

  const planDays = days.map((dow, i) => {
    const title = i === 0 && painMode ? 'Recovery & Mobility' : goal.rotations[i % goal.rotations.length]
    const isConsecutive = i > 0 && days[i - 1] === dow - 1
    const level = intensityCap === 'low' || (i === 0 && painMode) || (isConsecutive && profile.experience === 'beginner' && i % 2 === 1) ? 'low' : intensityCap
    let picks

    if (i === 0 && painMode) {
      picks = pool.filter((e) => e.intensity === 'low' && e.region !== 'lower').slice(0, 4)
    } else if (title.startsWith('Upper')) {
      picks = [...pool.filter((e) => e.region === 'upper'), ...pool.filter((e) => e.region === 'core')]
    } else if (title.startsWith('Lower')) {
      picks = [...pool.filter((e) => e.region === 'lower'), ...pool.filter((e) => e.region === 'core')]
    } else {
      const lower = pool.filter((e) => e.region === 'lower')
      const upper = pool.filter((e) => e.region === 'upper')
      const core = pool.filter((e) => e.region === 'core' || e.region === 'mobility')
      picks = []
      for (let k = 0; k < 6; k++) picks.push(...[lower[k % Math.max(lower.length, 1)], upper[k % Math.max(upper.length, 1)], core[k % Math.max(core.length, 1)]])
    }
    const unique = [...new Map(picks.map((e) => [e.id, e])).values()]
    const rank = { low: 0, moderate: 1, high: 2 }
    const ordered = level === 'low' ? [...unique].sort((a, b) => rank[a.intensity] - rank[b.intensity]) : unique
    let sets = Math.max(1, goal.sets + exp.sets - (level === 'low' ? 1 : 0))
    if (profile.experience === 'beginner' && level !== 'low') sets = Math.min(sets, 3)
    const rest = level === 'low' ? Math.max(goal.rest, 60) : goal.rest
    let list = ordered.slice(0, 6).map((e) => ({
      uid: uid('ex'), libId: e.id, name: e.name, muscle: e.muscle, region: e.region, track: e.track, anim: e.anim,
      sets, reps: typeof e.reps === 'number' ? e.reps + (profile.goal === 'endurance' ? 4 : 0) + exp.repAdj : e.reps,
      isHold: !!e.isHold, perSide: !!e.perSide, rest, instructions: e.instructions, cues: e.cues,
      resistance: resistanceGuidance(e, profile), intensity: e.intensity,
    }))

    // Fit the session to the time the user actually has: drop exercises to 4, then even out sets, then drop to 3.
    const budget = feedback?.timeNext && i === 0 ? feedback.timeNext : profile.duration
    let minutes = estimateMinutes(list, rest)
    while (minutes > budget && list.length > 4) {
      list.pop()
      minutes = estimateMinutes(list, rest)
    }
    const trimSets = () => list.reduce((a, b) => (b.sets >= a.sets ? b : a)).sets -= 1
    while (minutes > budget && list.some((e) => e.sets > 2)) {
      trimSets()
      minutes = estimateMinutes(list, rest)
    }
    while (minutes > budget && list.length > 3) {
      list.pop()
      minutes = estimateMinutes(list, rest)
    }
    while (minutes > budget && list.some((e) => e.sets > 1)) {
      trimSets()
      minutes = estimateMinutes(list, rest)
    }

    // Feedback-driven adjustments on the next session only.
    if (i === 0 && feedback && !painMode) {
      list.forEach((e) => {
        const done = feedback.records?.[e.libId]
        if (done && done < e.reps * 0.6 && (feedback.difficulty === 'hard' || feedback.difficulty === 'very hard')) {
          e.sets = Math.max(1, e.sets - 1)
          e.adjust = 'Reduced by one set because recent reps fell short of target.'
        } else if (feedback.difficulty === 'easy' && feedback.fatigue === 'low') {
          if (typeof e.reps === 'number') e.reps += 2
          else if (e.sets < 5) e.sets += 1
          e.adjust = 'Progressed slightly: last session felt easy with low fatigue.'
        } else if (feedback.fatigue === 'high' || feedback.fatigue === 'very high') {
          e.sets = Math.max(1, e.sets - 1)
          e.adjust = 'Volume reduced to support recovery after a high-fatigue session.'
        }
      })
    }

    return {
      id: `day-${dow}`, dow, title: `${title}`, focus: title, level,
      minutes: Math.round(estimateMinutes(list, rest)),
      exercises: list,
      note: i === 0 && painMode
        ? 'Pain was reported after the last session. This is a gentle recovery session: skip anything that hurts and seek professional guidance if pain continues.'
        : level === 'low' ? 'Recovery-focused: lighter intensity and more rest between sets.' : null,
      warmup: '3–5 minutes of easy marching and arm circles before the first set.',
    }
  })

  return {
    weekOf: new Date().toISOString().slice(0, 10),
    restDays,
    days: planDays,
    guidance: [
      exp.note,
      restDays >= 2 ? `${restDays} rest days are scheduled this week — recovery is part of the plan.` : 'Keep at least one full rest day each week.',
    ],
    safetyNote: painMode
      ? 'You reported pain. The plan now avoids the affected intensity. Stop any activity that hurts and consider speaking with a qualified healthcare professional.'
      : null,
  }
}

export function generateMealPlan(profile, seed = 0) {
  const allergies = (profile.allergies || []).map(allergyKey)
  const diet = profile.diet || 'none'
  const okDiet = { none: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'], pescatarian: ['pescatarian', 'vegetarian', 'vegan'], vegetarian: ['vegetarian', 'vegan'], vegan: ['vegan'] }[diet]
  const safe = (m) => okDiet.includes(m.diet) && !m.allergens.some((a) => allergies.includes(a))

  const pick = (type, offset = 0) => {
    const options = MEALS.filter((m) => m.type === type && safe(m))
    if (!options.length) return { ...MEALS.find((m) => m.id === 'bowl-fallback'), type, name: `${type[0].toUpperCase() + type.slice(1)} Grain Bowl` }
    const m = options[(offset + seed) % options.length]
    return { ...m, uid: uid('meal'), swapped: false }
  }

  const snackOptions = MEALS.filter((m) => m.type === 'snack' && safe(m))
  const snackIdx = [...new Set([0, 1].map((k) => (k + seed) % Math.max(snackOptions.length, 1)))]
  const snacks = profile.snacks ? snackIdx.map((idx) => ({ ...snackOptions[idx], uid: uid('meal') })).filter((s) => s.id) : []

  const trainingDay = profile.days?.length > 0
  return {
    breakfast: pick('breakfast'), lunch: pick('lunch'), dinner: pick('dinner'), snacks,
    trainingDay,
    note: trainingDay
      ? 'Meals are planned for a training day: carbohydrate at each meal supports your session and recovery.'
      : 'Meals are planned for a rest day, with a steady mix of protein, carbohydrate and vegetables.',
  }
}

export const BANNED_NUTRITION_TERMS = /calorie deficit|weight[- ]loss|fat burn|burn fat|detox|cleanse|skip meals|compensate/i

export function validatePlan(plan, profile) {
  const issues = []
  const allergies = (profile.allergies || []).map(allergyKey)
  const blocked = new Set(limitationAreas(profile))

  plan.workout.days.forEach((d) => {
    if (d.exercises.length < 3) issues.push(`${d.title}: fewer than 3 exercises.`)
    d.exercises.forEach((e) => {
      if (e.sets < 1 || e.sets > 6) issues.push(`${e.name}: sets out of safe range (${e.sets}).`)
      if (typeof e.reps === 'number' && (e.reps < 5 || e.reps > 30)) issues.push(`${e.name}: reps out of safe range (${e.reps}).`)
      if (e.rest < 30) issues.push(`${e.name}: rest is too short (${e.rest}s).`)
      const lib = EXERCISES.find((x) => x.id === e.libId)
      if (lib?.avoid?.some((a) => blocked.has(a))) issues.push(`${e.name} conflicts with a reported limitation.`)
    })
  })
  if (profile.experience === 'beginner' && plan.workout.days.length > 5) issues.push('Beginners should keep at least 2 rest days.')

  const meals = ['breakfast', 'lunch', 'dinner']
  meals.forEach((k) => {
    const m = plan.meals[k]
    if (!m) issues.push(`Missing ${k}.`)
    else {
      if (m.allergens.some((a) => allergies.includes(a))) issues.push(`${m.name} contains a reported allergen.`)
      if (BANNED_NUTRITION_TERMS.test(`${m.name} ${m.nutrition}`)) issues.push(`${m.name} contains restricted-dieting language.`)
    }
  })
  ;(plan.meals.snacks || []).forEach((s) => {
    if (s.allergens.some((a) => allergies.includes(a))) issues.push(`${s.name} contains a reported allergen.`)
  })
  return { ok: issues.length === 0, issues }
}

export function fixPlan(plan, profile, issues) {
  const allergySet = new Set((profile.allergies || []).map(allergyKey))
  const blocked = new Set(limitationAreas(profile))
  const fresh = generateMealPlan(profile, 1)
  plan.workout.days = plan.workout.days.map((d) => ({
    ...d,
    exercises: d.exercises.filter((e) => !(EXERCISES.find((x) => x.id === e.libId)?.avoid || []).some((a) => blocked.has(a))),
  }))
  for (const k of ['breakfast', 'lunch', 'dinner']) {
    if (plan.meals[k].allergens.some((a) => allergySet.has(a))) plan.meals[k] = { ...fresh[k] }
  }
  plan.meals.snacks = (plan.meals.snacks || []).filter((s) => !s.allergens.some((a) => allergySet.has(a)))
  return plan
}

export function summarizeAdjustments(prevPlan, nextWorkout, feedback, profile) {
  const notes = []
  if (!feedback) {
    notes.push(`Built ${nextWorkout.days.length} ${profile.goal} sessions for a ${profile.experience} level, matched to your equipment and schedule.`)
    if (profile.recovery === 'very sore') notes.push('You reported being very sore, so every session is set to low intensity this week.')
    else if (profile.recovery === 'slightly sore') notes.push('You reported mild soreness, so intensity is capped at moderate this week.')
    return notes
  }
  if (feedback.discomfort === 'pain') {
    notes.push('Pain reported: the next session is replaced with a low-intensity recovery workout and painful movements are removed.')
    notes.push('Stop any activity that causes pain and consider seeking guidance from a qualified professional.')
    return notes
  }
  if (feedback.difficulty === 'easy' && feedback.fatigue !== 'high' && feedback.fatigue !== 'very high') notes.push('Session felt easy with low fatigue, so the next workout progresses slightly (a few more reps or one set).')
  if (feedback.difficulty === 'hard' || feedback.difficulty === 'very hard') notes.push('Session felt hard, so the next workout holds volume steady rather than increasing it.')
  if (feedback.fatigue === 'high' || feedback.fatigue === 'very high') notes.push('High fatigue reported, so volume is reduced and rest increased to prioritise recovery.')
  if (feedback.timeNext && feedback.timeNext < profile.duration) notes.push(`Only ${feedback.timeNext} minutes available next time, so the next session is trimmed to fit.`)
  if (feedback.completion < 100) notes.push(`${Math.round(feedback.completion)}% of the planned exercises were completed, so the next session is kept at a manageable size.`)
  if (!notes.length) notes.push('Feedback was within a comfortable range, so the plan continues as scheduled.')
  return notes
}

// ---------- Tools (each one really runs and is written to the activity log) ----------

export const TOOLS = {
  getUserProfile: (state) => ({
    summary: `Loaded local profile: ${GOALS[state.profile.goal]?.label}, ${state.profile.experience}, ${state.profile.days.length} days/week, allergies: ${state.profile.allergies.length || 'none'}.`,
    data: state.profile,
  }),
  getWorkoutHistory: (state) => ({
    summary: `Read ${state.history.length} workout record${state.history.length === 1 ? '' : 's'} from local storage.`,
    data: state.history,
  }),
  generateWorkoutPlan: (state, { feedback }) => {
    const data = generateWorkoutPlan(state.profile, feedback, state.history)
    return { summary: `Drafted ${data.days.length} sessions (${data.days.map((d) => `${WEEKDAYS[d.dow]}: ${d.title}`).join(', ')}).`, data }
  },
  generateMealPlan: (state, { seed }) => {
    const data = generateMealPlan(state.profile, seed || 0)
    const names = [data.breakfast, data.lunch, data.dinner].map((m) => m.name).join(' · ')
    return { summary: `Selected breakfast, lunch and dinner${data.snacks.length ? ' plus snacks' : ''}: ${names}.`, data }
  },
  validatePlan: (state, { plan }) => {
    const r = validatePlan(plan, state.profile)
    return { summary: r.ok ? 'Passed: exercise volume, rest, limitations and allergen checks.' : `Found ${r.issues.length} issue(s): ${r.issues.join(' ')}`, data: r }
  },
  updatePlan: (_state, { plan, adjustments }) => ({
    summary: `Saved updated plan to this browser${adjustments?.length ? ` with ${adjustments.length} adjustment note(s)` : ''}.`,
    data: { plan, adjustments },
  }),
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * Runs the agent workflow. Every tool listed in the returned log was really executed.
 * `emit(entry)` is called when a tool starts and again when it finishes.
 */
export async function runAgent(goal, state, payload = {}, emit = () => {}, pace = 350) {
  const call = async (tool, args) => {
    const entry = { id: uid('log'), tool, status: 'running', summary: 'Running…', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }
    emit({ type: 'add', entry })
    await wait(pace)
    const result = TOOLS[tool](state, args)
    emit({ type: 'done', id: entry.id, summary: result.summary })
    return result.data
  }

  let feedback = payload.feedback || null
  const started = Date.now()

  if (goal === 'initial' || goal === 'regenerate' || goal === 'feedback' || goal === 'recovery') {
    if (goal === 'feedback') {
      await call('getUserProfile')
      await call('getWorkoutHistory')
    } else {
      await call('getUserProfile')
    }
    const workout = await call('generateWorkoutPlan', { feedback })
    const mealSeed = goal === 'regenerate' ? (state.plan?.seed || 0) + 1 : 0
    const meals = goal === 'feedback' ? state.plan?.meals || (await call('generateMealPlan', { seed: 0 })) : await call('generateMealPlan', { seed: mealSeed })
    let plan = { mode: 'rule-based', createdAt: new Date().toISOString(), seed: mealSeed, workout, meals, adjustments: [] }
    const check = await call('validatePlan', { plan })
    if (!check.ok) {
      plan = fixPlan(plan, state.profile, check.issues)
      await call('validatePlan', { plan })
    }
    plan.adjustments = summarizeAdjustments(state.plan, workout, feedback, state.profile)
    await call('updatePlan', { plan, adjustments: plan.adjustments })
    return { plan, logNote: `${goal} workflow completed in ${((Date.now() - started) / 1000).toFixed(1)}s` }
  }

  if (goal === 'replace-exercise') {
    const plan = structuredClone(state.plan)
    const day = plan.workout.days.find((d) => d.id === payload.dayId)
    const idx = day.exercises.findIndex((e) => e.uid === payload.uid)
    const old = day.exercises[idx]
    const used = day.exercises.map((e) => e.libId)
    let candidates = allowedExercises(state.profile, used).filter((e) => e.region === old.region)
    if (!candidates.length) candidates = allowedExercises(state.profile, used)
    const e = candidates[Math.floor(Math.random() * candidates.length)]
    day.exercises[idx] = {
      ...old, uid: uid('ex'), libId: e.id, name: e.name, muscle: e.muscle, track: e.track, anim: e.anim,
      reps: e.reps, isHold: !!e.isHold, perSide: !!e.perSide, instructions: e.instructions, cues: e.cues,
      resistance: resistanceGuidance(e, state.profile), intensity: e.intensity, adjust: null,
    }
    await call('getUserProfile')
    await call('validatePlan', { plan })
    await call('updatePlan', { plan, adjustments: plan.adjustments })
    return { plan, message: `Replaced ${old.name} with ${e.name}.` }
  }

  if (goal === 'swap-meal') {
    const plan = structuredClone(state.plan)
    await call('getUserProfile')
    const seed = (plan.seed || 0) + 1 + Math.floor(Math.random() * 3)
    const fresh = generateMealPlan(state.profile, seed)
    const slot = payload.slot
    if (slot === 'snacks') plan.meals.snacks = fresh.snacks
    else plan.meals[slot] = { ...fresh[slot], swapped: true }
    await call('validatePlan', { plan })
    await call('updatePlan', { plan, adjustments: plan.adjustments })
    return { plan, message: `Swapped ${slot} for ${slot === 'snacks' ? 'new snacks' : fresh[slot].name}.` }
  }

  if (goal === 'reschedule') {
    const plan = structuredClone(state.plan)
    const days = plan.workout.days
    const from = days.findIndex((d) => d.id === payload.dayId)
    const toDow = payload.toDow
    const target = days.findIndex((d) => d.dow === toDow)
    if (target >= 0) {
      const a = days[from]; days[from] = { ...days[target], dow: days[from].dow, id: `day-${days[from].dow}` }; days[target] = { ...a, dow: toDow, id: `day-${toDow}` }
    } else {
      days[from] = { ...days[from], dow: toDow, id: `day-${toDow}` }
    }
    plan.workout.days.sort((a, b) => a.dow - b.dow)
    await call('validatePlan', { plan })
    await call('updatePlan', { plan, adjustments: plan.adjustments })
    return { plan, message: target >= 0 ? 'Swapped the two training days.' : 'Moved the workout.' }
  }

  throw new Error(`Unknown agent goal: ${goal}`)
}

export function buildFeedback({ record, difficulty, fatigue, discomfort, timeNext, note }) {
  const records = {}
  record.exercises.forEach((e) => {
    const nums = e.reps.filter((r) => typeof r === 'number')
    if (nums.length) records[e.libId] = Math.max(...nums)
  })
  const planned = record.exercises.length
  const completion = planned ? (record.exercises.filter((e) => e.completed).length / planned) * 100 : 0
  return { difficulty, fatigue, discomfort, timeNext: Number(timeNext), note, records, completion, date: record.date }
}
