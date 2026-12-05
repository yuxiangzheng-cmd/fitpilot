import React, { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n.jsx'

const deg = (d) => (d * Math.PI) / 180
const dir = (theta, len) => ({ x: Math.sin(theta) * len, y: Math.cos(theta) * len })
const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y })

// Two-bone inverse kinematics: returns the middle joint between base and target.
function ik(base, target, l1, l2, sign = 1) {
  const dx = target.x - base.x
  const dy = target.y - base.y
  let d = Math.hypot(dx, dy)
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01)
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a))
  const mx = base.x + (a * dx) / d
  const my = base.y + (a * dy) / d
  return { x: mx - (dy / d) * h * sign, y: my + (dx / d) * h * sign }
}

const kneeDist = (angle, l = 46) => Math.sqrt(2 * l * l - 2 * l * l * Math.cos(deg(angle)))

function sideBody({ ankle, hip, kneeSign = 1, torso, head = true }) {
  const knee = ik(ankle, hip, 46, 46, kneeSign)
  const shoulder = add(hip, torso)
  return { knee, shoulder, headC: add(shoulder, { x: torso.x * 0.38, y: torso.y * 0.38 }) }
}

function squat(t) {
  const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * t)
  const ankle = { x: 104, y: 204 }
  const d = kneeDist(176 - u * 96)
  const hip = { x: 104 - u * 10, y: ankle.y - d }
  const lean = deg(6 + u * 26)
  const { knee, shoulder, headC } = sideBody({ ankle, hip, torso: dir(Math.PI - lean, 62) })
  const arm = deg(20 + u * 70)
  const a1 = add(shoulder, dir(arm, 26))
  const a2 = add(a1, dir(arm + 0.08, 24))
  const off = { x: -4, y: 0 }
  return {
    floor: 210,
    head: headC,
    lines: [
      [[headC, shoulder], 0], [[shoulder, hip], 0], [[hip, knee], 0], [[knee, ankle], 0],
      [[shoulder, a1], 0], [[a1, a2], 0],
      [[add(shoulder, off), add(a1, off)], 1], [[add(a1, off), add(a2, off)], 1],
    ],
    joints: [shoulder, hip, knee, ankle, a2],
    main: knee, hip,
  }
}

function lunge(t) {
  const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * t)
  const front = { x: 138, y: 204 }
  const back = { x: 42, y: 204 }
  const d = kneeDist(176 - u * 84)
  const hip = { x: 92, y: front.y - Math.sqrt(Math.max(10, d * d - 46 * 46)) }
  const knee = ik(front, hip, 46, 46, 1)
  const backKnee = ik(hip, back, 46, 46, -1)
  const shoulder = add(hip, dir(Math.PI, 62))
  const headC = add(shoulder, { x: 0, y: -22 })
  return {
    floor: 210, head: headC,
    lines: [
      [[headC, shoulder], 0], [[shoulder, hip], 0], [[hip, knee], 0], [[knee, front], 0], [[hip, backKnee], 1], [[backKnee, back], 1],
      [[shoulder, add(shoulder, { x: -14, y: 20 })], 1], [[add(shoulder, { x: -14, y: 20 }), add(hip, { x: -10, y: -6 })], 1],
    ],
    joints: [shoulder, hip, knee, front, backKnee],
    main: knee, hip,
  }
}

function hinge(t) {
  const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * t)
  const ankle = { x: 104, y: 204 }
  const d = kneeDist(160)
  const hip = { x: 104 - u * 20, y: ankle.y - Math.sqrt(Math.max(10, d * d - (u * 20) ** 2)) }
  const lean = deg(4 + u * 64)
  const { knee, shoulder, headC } = sideBody({ ankle, hip, torso: dir(Math.PI - lean, 62) })
  const elbow = add(shoulder, { x: 2, y: 22 })
  const wrist = add(elbow, { x: 0, y: 22 })
  return {
    floor: 210, head: headC,
    lines: [
      [[headC, shoulder], 0], [[shoulder, hip], 0], [[hip, knee], 0], [[knee, ankle], 0],
      [[add(shoulder, { x: -4, y: 0 }), add(elbow, { x: -4, y: 0 })], 1], [[add(elbow, { x: -4, y: 0 }), add(wrist, { x: -4, y: 0 })], 1],
    ],
    joints: [shoulder, hip, knee, ankle],
    main: hip, shoulder,
  }
}

function bridge(t) {
  const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * t)
  const shoulder = { x: 76, y: 190 }
  const headC = { x: 52, y: 194 }
  const ankle = { x: 152, y: 204 }
  const hip = { x: 116, y: 196 - u * 40 }
  const knee = ik(ankle, hip, 46, 46, -1)
  return {
    floor: 210, head: headC,
    lines: [
      [[headC, shoulder], 0], [[shoulder, hip], 0], [[hip, knee], 0], [[knee, ankle], 0],
      [[shoulder, add(shoulder, { x: 30, y: 12 })], 1],
    ],
    joints: [shoulder, hip, knee, ankle],
    main: hip,
  }
}

function plank() {
  const ankle = { x: 156, y: 206 }
  const shoulder = { x: 66, y: 128 }
  const hip = { x: 112, y: 168 }
  const elbow = { x: 70, y: 204 }
  const headC = add(shoulder, { x: -18, y: -12 })
  return {
    floor: 210, head: headC,
    lines: [
      [[headC, shoulder], 0], [[shoulder, hip], 0], [[hip, ankle], 0],
      [[shoulder, elbow], 1], [[elbow, { x: 44, y: 204 }], 1],
    ],
    joints: [shoulder, hip, ankle, elbow],
    main: hip,
  }
}

function pushup(t) {
  const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * t)
  const wrist = { x: 104, y: 168 }
  const shoulder = { x: 70 + u * 26, y: 112 + u * 36 }
  const hip = add(shoulder, { x: 46, y: 40 + u * 4 })
  const ankle = add(hip, { x: 46, y: 38 })
  const elbow = ik(shoulder, wrist, 30, 30, -1)
  const headC = add(shoulder, { x: -16, y: -14 })
  return {
    floor: 210, head: headC, bench: { x: 92, y: 168, w: 44, h: 42 },
    lines: [
      [[headC, shoulder], 0], [[shoulder, hip], 0], [[hip, ankle], 0], [[shoulder, elbow], 1], [[elbow, wrist], 1],
    ],
    joints: [shoulder, hip, ankle, elbow],
    main: elbow, shoulder,
  }
}

function row(t) {
  const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * t)
  const ankle = { x: 104, y: 204 }
  const hip = { x: 104, y: 204 - kneeDist(165) }
  const lean = deg(46)
  const shoulder = add(hip, dir(Math.PI - lean, 62))
  const headC = add(shoulder, { x: 12, y: -18 })
  const thetaU = deg(14)
  const thetaF = thetaU - deg((180 - 168) + u * 105)
  const elbow = add(shoulder, dir(thetaU, 28))
  const wrist = add(elbow, dir(thetaF, 26))
  const knee = ik(ankle, hip, 46, 46, 1)
  return {
    floor: 210, head: headC,
    lines: [
      [[headC, shoulder], 0], [[shoulder, hip], 0], [[hip, knee], 0], [[knee, ankle], 0],
      [[shoulder, elbow], 0], [[elbow, wrist], 0],
      [[add(shoulder, { x: -4, y: 0 }), add(add(shoulder, { x: -4, y: 0 }), dir(thetaU, 28))], 1],
      [[add(add(shoulder, { x: -4, y: 0 }), dir(thetaU, 28)), add(add(add(shoulder, { x: -4, y: 0 }), dir(thetaU, 28)), dir(thetaF, 26))], 1],
    ],
    joints: [shoulder, hip, elbow, wrist, knee],
    weight: [wrist, add(add(shoulder, { x: -4, y: 0 }), add(dir(thetaU, 28), dir(thetaF, 26)))],
    main: elbow, shoulder,
  }
}

function frontBody(uL, uR) {
  const shL = { x: 78, y: 104 }, shR = { x: 122, y: 104 }
  const hipL = { x: 86, y: 166 }, hipR = { x: 114, y: 166 }
  const kneeL = add(hipL, { x: -3, y: 40 - uL * 30 }), kneeR = add(hipR, { x: 3, y: 40 - uR * 30 })
  const ankL = add(kneeL, { x: -2, y: 38 - uL * 8 }), ankR = add(kneeR, { x: 2, y: 38 - uR * 8 })
  return { shL, shR, hipL, hipR, kneeL, kneeR, ankL, ankR, head: { x: 100, y: 82 } }
}

function curl(t) {
  const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * t)
  const b = frontBody(0, 0)
  const theta = deg(u * 158)
  const elbL = add(b.shL, { x: -1, y: 32 }), elbR = add(b.shR, { x: 1, y: 32 })
  const wrL = add(elbL, { x: -Math.sin(theta) * 30, y: Math.cos(theta) * 30 })
  const wrR = add(elbR, { x: Math.sin(theta) * 30, y: Math.cos(theta) * 30 })
  return {
    ...b, floor: 250, front: true, weights: [wrL, wrR], main: [elbL, elbR],
    arms: [[b.shL, elbL], [elbL, wrL], [b.shR, elbR], [elbR, wrR]],
  }
}

function press(t) {
  const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * t)
  const b = frontBody(0, 0)
  const elbL = add(b.shL, { x: -(30 - 5 * u), y: -30 * u }), elbR = add(b.shR, { x: 30 - 5 * u, y: -30 * u })
  const wrL = add(b.shL, { x: -(30 - 18 * u), y: -72 * u }), wrR = add(b.shR, { x: 30 - 18 * u, y: -72 * u })
  return {
    ...b, floor: 250, front: true, weights: [wrL, wrR], main: [elbL, elbR],
    arms: [[b.shL, elbL], [elbL, wrL], [b.shR, elbR], [elbR, wrR]],
  }
}

function march(t) {
  const uL = Math.max(0, Math.sin(2 * Math.PI * t))
  const uR = Math.max(0, Math.sin(2 * Math.PI * t + Math.PI))
  const b = frontBody(uL, uR)
  const elbL = add(b.shL, { x: -12, y: 28 }), elbR = add(b.shR, { x: 12, y: 28 })
  return {
    ...b, floor: 250, front: true,
    arms: [[b.shL, elbL], [elbL, add(elbL, { x: 10, y: -24 })], [b.shR, elbR], [elbR, add(elbR, { x: -10, y: -24 })]],
    main: [b.kneeL, b.kneeR],
  }
}

const ANIMS = { squat, lunge, hinge, bridge, plank, pushup, row, curl, press, march }

export default function ExerciseDemo({ anim = 'squat', className = '', speed = 1 }) {
  const { t: label } = useI18n()
  const [t, setT] = useState(0)
  useEffect(() => {
    let raf
    const start = performance.now()
    const tick = (now) => {
      setT(((now - start) / 2600) * speed)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [speed])

  const f = ANIMS[anim] || squat
  const s = f(t)
  const headR = s.front ? 13 : 11
  const joint = (p, r = 4.5, key) => <circle key={key} cx={p.x} cy={p.y} r={r} fill="#f3f6ee" />

  const segments = []
  if (s.lines) {
    s.lines.forEach(([[a, b], far], i) => segments.push(<line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={far ? 'rgba(198,244,50,0.45)' : '#c6f432'} strokeWidth={5} strokeLinecap="round" />))
  }
  if (s.front) {
    const b = s
    segments.push(<line key="sh" x1={b.shL.x} y1={b.shL.y} x2={b.shR.x} y2={b.shR.y} stroke="#c6f432" strokeWidth={5} strokeLinecap="round" />)
    segments.push(<line key="spine" x1={100} y1={104} x2={100} y2={166} stroke="#c6f432" strokeWidth={5} strokeLinecap="round" />)
    ;[[b.shL, b.hipL], [b.shR, b.hipR], [b.hipL, b.kneeL], [b.kneeL, b.ankL], [b.hipR, b.kneeR], [b.kneeR, b.ankR]].forEach(([a, c], i) => segments.push(<line key={`fl${i}`} x1={a.x} y1={a.y} x2={c.x} y2={c.y} stroke="#c6f432" strokeWidth={5} strokeLinecap="round" />))
    s.arms.forEach(([a, c], i) => segments.push(<line key={`a${i}`} x1={a.x} y1={a.y} x2={c.x} y2={c.y} stroke={i % 2 ? '#e0ff8a' : '#c6f432'} strokeWidth={5} strokeLinecap="round" />))
    segments.push(<line key="nk" x1={100} y1={95} x2={100} y2={104} stroke="#c6f432" strokeWidth={5} />)
  }

  return (
    <svg viewBox="0 0 200 258" className={className} role="img" aria-label={label('ui.illustration')}>
      <defs>
        <radialGradient id="demoGlow" cx="50%" cy="60%" r="55%">
          <stop offset="0%" stopColor="rgba(198,244,50,0.16)" />
          <stop offset="100%" stopColor="rgba(198,244,50,0)" />
        </radialGradient>
      </defs>
      <rect width="200" height="258" fill="url(#demoGlow)" />
      <line x1="16" y1={s.floor} x2="184" y2={s.floor} stroke="rgba(255,255,255,0.12)" strokeWidth="2" strokeDasharray="4 6" strokeLinecap="round" />
      {s.bench && <rect x={s.bench.x} y={s.bench.y} width={s.bench.w} height={s.bench.h} rx="4" fill="rgba(255,255,255,0.08)" />}
      {segments}
      {s.weight && s.weight.map((p, i) => <rect key={`w${i}`} x={p.x - 7} y={p.y - 4} width="14" height="8" rx="2" fill="#f3f6ee" />)}
      {s.weights && s.weights.map((p, i) => <rect key={`w${i}`} x={p.x - 7} y={p.y - 4} width="14" height="8" rx="2" fill="#f3f6ee" />)}
      <circle cx={s.head.x} cy={s.head.y} r={headR} fill="none" stroke="#f3f6ee" strokeWidth="4" />
      {s.joints && s.joints.map((p, i) => joint(p, 4.5, i))}
      {s.main && [s.main].flat().map((p, i) => joint(p, 6.5, `m${i}`))}
    </svg>
  )
}
