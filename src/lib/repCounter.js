import { TRACK_DEFS } from './pose.js'

const rad = (a, b, c) => {
  const v1 = { x: a.x - b.x, y: a.y - b.y }
  const v2 = { x: c.x - b.x, y: c.y - b.y }
  const dot = v1.x * v2.x + v1.y * v2.y
  const m = Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y)
  if (!m) return null
  return (Math.acos(Math.min(1, Math.max(-1, dot / m))) * 180) / Math.PI
}

export function measure(landmarks, trackId) {
  const def = TRACK_DEFS[trackId]
  if (!landmarks) return { angle: null, confidence: 0, tracking: false, side: null }
  let best = null
  for (const triad of def.joints) {
    const pts = triad.map((i) => landmarks[i])
    const vis = pts.reduce((s, p) => s + (p.visibility ?? 1), 0) / 3
    if (!best || vis > best.vis) best = { pts, vis, side: triad === def.joints[0] ? 'left' : 'right' }
  }
  const extraVis = def.extra.reduce((s, i) => s + (landmarks[i].visibility ?? 1), 0) / def.extra.length
  const confidence = (best.vis + extraVis) / 2
  const angle = rad(best.pts[0], best.pts[1], best.pts[2])
  return { angle, confidence, tracking: confidence >= 0.5, side: best.side, points: best.pts }
}

export class RepCounter {
  constructor(trackId) {
    this.def = TRACK_DEFS[trackId]
    this.reps = 0
    this.state = 'up'
    this.phase = 'up'
    this.lastAngle = null
    this.lowest = 180
    this.lastRepAngle = null
  }

  reset() {
    this.reps = 0
    this.state = 'up'
    this.phase = 'up'
    this.lastAngle = null
    this.lowest = 180
    this.lastRepAngle = null
  }

  update(angle) {
    if (angle == null) return null
    let event = null
    const { down, up } = this.def
    this.lowest = Math.min(this.lowest, angle)

    if (angle <= down && this.state !== 'down') {
      this.state = 'down'
      this.phase = 'down'
      event = 'bottom'
    } else if (angle >= up && this.state !== 'up') {
      this.state = 'up'
      this.phase = 'up'
      this.reps += 1
      this.lastRepAngle = this.lowest
      this.lowest = 180
      event = 'rep'
    } else if (this.state === 'down') {
      this.phase = angle <= down ? 'down' : 'ascending'
    } else if (this.lastAngle != null && angle < this.lastAngle - 0.4) {
      this.phase = 'descending'
    } else if (angle < up - 12) {
      this.phase = 'ascending'
    } else {
      this.phase = 'up'
    }
    this.lastAngle = angle
    return event
  }
}

export function coachingFor(trackId, counter, event, tracked) {
  if (!tracked) return 'Tracking is unclear — reposition yourself so your full body is visible.'
  const phase = counter.phase
  if (trackId === 'squat') {
    if (event === 'rep') return counter.lastRepAngle > 105 ? `Rep ${counter.reps}. Nice control — a little deeper next time if comfortable.` : `Rep ${counter.reps}. Great depth, smooth and controlled.`
    if (event === 'bottom') return 'Good — drive up through your whole foot.'
    if (phase === 'descending') return 'Sit back and down, chest lifted.'
    if (phase === 'ascending') return 'Push the floor away and stand tall.'
    return 'Feet hip-width apart. Brace, then start your squat.'
  }
  if (event === 'rep') return `Rep ${counter.reps}. Elbows stayed quiet — keep it up.`
  if (event === 'bottom') return 'Squeeze at the top, then lower slowly.'
  if (phase === 'descending') return 'Lower with control — no swinging.'
  if (phase === 'ascending') return 'Curl up, elbows pinned to your sides.'
  return 'Arms long at your sides, palms forward. Ready when you are.'
}
