import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Video, VideoOff, Volume2, VolumeX, RotateCcw, Save, Camera, AlertTriangle, Keyboard, MessageSquareText } from 'lucide-react'
import { getLandmarker, CONNECTIONS, TRACK_DEFS } from '../lib/pose.js'
import { measure, RepCounter, coachingFor } from '../lib/repCounter.js'
import { useStore, todayId } from '../lib/store.jsx'
import ExerciseDemo from '../components/ExerciseDemo.jsx'
import { EXERCISES } from '../lib/data.js'
import FeedbackModal from '../components/FeedbackModal.jsx'
import { useI18n, VOICE_LANGS } from '../lib/i18n.jsx'

function drawFrame(canvas, video, lms, m) {
  const ctx = canvas.getContext('2d')
  const w = canvas.width
  const h = canvas.height
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  ctx.translate(w, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(video, 0, 0, w, h)
  ctx.restore()
  ctx.fillStyle = 'rgba(10,12,9,0.18)'
  ctx.fillRect(0, 0, w, h)
  if (!lms) return
  const pts = lms.map((l) => ({ x: (1 - l.x) * w, y: l.y * h }))
  const line = Math.max(3, w / 260)
  ctx.lineWidth = line
  ctx.lineCap = 'round'
  ctx.strokeStyle = 'rgba(198,244,50,0.95)'
  ctx.shadowColor = 'rgba(198,244,50,0.8)'
  ctx.shadowBlur = 14
  for (const [a, b] of CONNECTIONS) {
    ctx.beginPath()
    ctx.moveTo(pts[a].x, pts[a].y)
    ctx.lineTo(pts[b].x, pts[b].y)
    ctx.stroke()
  }
  ctx.shadowBlur = 0
  ctx.fillStyle = '#f3f6ee'
  for (const p of pts) {
    ctx.beginPath()
    ctx.arc(p.x, p.y, line * 0.9, 0, Math.PI * 2)
    ctx.fill()
  }
  if (m?.points) {
    ctx.strokeStyle = '#c6f432'
    ctx.lineWidth = line * 0.8
    for (const l of m.points) {
      ctx.beginPath()
      ctx.arc((1 - l.x) * w, l.y * h, line * 2.6, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
}

export default function LiveCoach({ target }) {
  const { state, setProgress, addHistory } = useStore()
  const { t, tr, lang } = useI18n()
  const [trackId, setTrackIdState] = useState(target?.track || 'squat')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const [manual, setManual] = useState(false)
  const [muted, setMuted] = useState(false)
  const [saved, setSaved] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [ui, setUi] = useState({ reps: 0, phase: '—', angle: null, confidence: 0, tracking: false, message: t('live.idle'), fps: 0 })

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const lmRef = useRef(null)
  const rafRef = useRef(0)
  const streamRef = useRef(null)
  const lastTime = useRef(-1)
  const counterRef = useRef(new RepCounter(trackId))
  const trackRef = useRef(trackId)
  trackRef.current = trackId
  const mutedRef = useRef(muted)
  mutedRef.current = muted
  const langRef = useRef(lang)
  langRef.current = lang
  const trRef = useRef(tr)
  trRef.current = tr
  const speakRef = useRef({ last: 0, msg: '' })
  const fpsRef = useRef({ n: 0, t: 0 })
  const def = TRACK_DEFS[trackId]
  const lib = EXERCISES.find((e) => e.track === trackId)

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach((tk) => tk.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    lastTime.current = -1
    setStatus((s) => (s === 'live' || s === 'loading' || s === 'requesting' ? 'idle' : s))
    setUi((u) => ({ ...u, tracking: false, angle: null, confidence: 0, phase: '—', message: t('live.stopped') }))
  }, [t])

  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach((tk) => tk.stop())
  }, [])

  useEffect(() => {
    if (status === 'live') return
    setUi((u) => ({ ...u, message: manual ? t('live.manualMsg') : t(status === 'idle' ? 'live.idle' : 'live.stopped') }))
  }, [lang, status, manual, t])

  const speak = (msg) => {
    if (mutedRef.current || !('speechSynthesis' in window)) return
    const now = performance.now()
    if (msg === speakRef.current.msg || now - speakRef.current.last < 4000) return
    speakRef.current = { last: now, msg }
    const u = new SpeechSynthesisUtterance(msg)
    u.lang = VOICE_LANGS[langRef.current]
    const voices = speechSynthesis.getVoices()
    const match = voices.find((v) => v.lang === u.lang) || voices.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(u.lang.slice(0, 2)))
    if (match) u.voice = match
    u.rate = langRef.current === 'zh' ? 1 : 1.05
    u.pitch = 1
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  }

  const loop = () => {
    rafRef.current = requestAnimationFrame(loop)
    const video = videoRef.current
    const canvas = canvasRef.current
    const lm = lmRef.current
    if (!video || !canvas || !lm || video.readyState < 2 || video.currentTime === lastTime.current) return
    lastTime.current = video.currentTime
    const w = video.videoWidth
    const h = video.videoHeight
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    let lms = null
    try {
      lms = lm.detectForVideo(video, performance.now()).landmarks?.[0] || null
    } catch {
      return
    }
    const id = trackRef.current
    const m = measure(lms, id)
    const counter = counterRef.current
    const event = m.tracking ? counter.update(m.angle) : null
    drawFrame(canvas, video, lms, m)
    const translate = trRef.current.any
    const msg = translate(coachingFor(id, counter, event, m.tracking))
    speak(msg)
    const f = fpsRef.current
    const now = performance.now()
    f.n += 1
    if (now - f.t > 1000) {
      f.fps = Math.round((f.n * 1000) / (now - f.t))
      f.n = 0
      f.t = now
    }
    setUi({ reps: counter.reps, phase: m.tracking ? translate(def.phases[counter.phase] || counter.phase) : '—', angle: m.angle, confidence: m.confidence, tracking: m.tracking, message: msg, fps: f.fps })
  }

  const explain = (err) => {
    if (err?.name === 'NotAllowedError') return t('live.errDenied')
    if (err?.name === 'NotFoundError') return t('live.errNotFound')
    if (err?.name === 'NotReadableError') return t('live.errBusy')
    return t('live.errGeneric', { msg: err?.message || t('live.unknown') })
  }

  const start = async () => {
    setError(null)
    setSaved(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(t('live.errUnsupported'))
      setStatus('error')
      return
    }
    setStatus('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false })
      streamRef.current = stream
      videoRef.current.srcObject = stream
      await videoRef.current.play()
      setStatus('loading')
      if (!lmRef.current) lmRef.current = await getLandmarker()
      setManual(false)
      counterRef.current.reset()
      setStatus('live')
      rafRef.current = requestAnimationFrame(loop)
    } catch (err) {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      setError(explain(err))
      setStatus('error')
    }
  }

  const switchExercise = (id) => {
    stop()
    speechSynthesis?.cancel()
    setTrackIdState(id)
    counterRef.current = new RepCounter(id)
    setUi({ reps: 0, phase: '—', angle: null, confidence: 0, tracking: false, message: t('live.idle'), fps: 0 })
    setSaved(null)
  }

  const reset = () => {
    counterRef.current.reset()
    speechSynthesis?.cancel()
    setUi((u) => ({ ...u, reps: 0 }))
  }

  const buildRecord = () => ({
    date: new Date().toISOString(),
    title: `${def.label} — Live Coach session`,
    exercises: [{ uid: `live-${trackId}`, libId: trackId, name: def.label, sets: 1, targetReps: '—', reps: ui.reps ? [ui.reps] : [], tracked: manual ? 'manual' : 'vision', completed: ui.reps > 0 }],
  })

  const save = () => {
    if (!ui.reps) return
    const tid = todayId()
    const day = state.plan?.workout.days.find((d) => (target?.dayId ? d.id === target.dayId : d.id === tid))
    const ex = day?.exercises.find((e) => (target?.uid ? e.uid === target.uid : e.track === trackId))
    if (day && ex) {
      setProgress(day.id, ex.uid, { sets: [ui.reps], complete: true, tracked: manual ? 'manual' : 'vision' })
      setSaved(t('live.savedEx', { n: ui.reps, name: tr.exName(ex), title: tr.any(day.title) }))
    } else {
      addHistory({ ...buildRecord(), feedback: null, savedAt: new Date().toISOString() })
      setSaved(t('live.savedHist', { n: ui.reps }))
    }
  }

  const conf = ui.confidence
  const live = status === 'live'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mist-400">{t('live.kicker')}</p>
          <h1 className="h-display mt-1 text-5xl sm:text-6xl">{t('live.title')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-mist-400">{t('live.sub')}</p>
        </div>
        <div className="flex gap-2">
          {Object.keys(TRACK_DEFS).map((id) => (
            <button key={id} type="button" onClick={() => switchExercise(id)} className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${trackId === id ? 'bg-volt-400 text-ink-950' : 'border border-white/10 bg-white/[0.03] text-mist-200 hover:border-white/25'} cursor-pointer`}>{tr.exName(id)}</button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-danger-400/30 bg-danger-400/10 p-4 text-sm text-danger-400">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" /><div>{error}</div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
            <h3 className="font-display text-xl font-bold uppercase text-mist-200">{t('live.demo')}</h3>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-mist-500">{t('live.illustration')}</span>
          </div>
          <div className="flex justify-center bg-ink-950/40 p-4"><ExerciseDemo anim={lib?.anim || trackId} className="h-64 sm:h-72" /></div>
          <div className="p-5">
            <h4 className="font-display text-2xl font-bold">{tr.exName(trackId)}</h4>
            <p className="text-xs font-semibold uppercase tracking-wider text-volt-300">{tr.muscle(lib)}</p>
            <ol className="mt-4 space-y-2 text-sm text-mist-200">{tr.instructions(lib).map((s, i) => <li key={i} className="flex gap-3"><span className="font-display text-volt-400">{i + 1}</span>{s}</li>)}</ol>
            <div className="mt-4 flex flex-wrap gap-2">{tr.cues(lib).map((c) => <span key={c} className="rounded-full bg-volt-400/10 px-3 py-1 text-xs text-volt-300">{c}</span>)}</div>
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
            <h3 className="font-display text-xl font-bold uppercase text-mist-200">{t('live.camera')}</h3>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${live ? 'bg-volt-400 text-ink-950' : 'bg-white/5 text-mist-400'}`}>{t(live ? 'live.live' : status === 'error' ? 'live.offline' : 'live.off')}</span>
            </div>
          </div>
          <div className="relative aspect-video bg-ink-950">
            <video ref={videoRef} playsInline muted className="absolute h-px w-px opacity-0" />
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full object-cover" />
            {!live && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]"><Camera size={28} className="text-mist-400" /></span>
                <p className="text-sm text-mist-400">{t(manual ? 'live.manualOff' : 'live.cameraOff')}</p>
                {!manual && <button type="button" onClick={start} disabled={status === 'requesting' || status === 'loading'} className="btn-primary"><Video size={16} /> {t(status === 'requesting' ? 'live.waiting' : status === 'loading' ? 'live.loading' : 'live.start')}</button>}
              </div>
            )}
            {live && (
              <>
                <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full bg-ink-950/70 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                  <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-volt-400 opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-volt-400" /></span>
                  {t('live.live')} · {ui.fps} fps
                </div>
                <div className={`pointer-events-none absolute right-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur ${ui.tracking ? 'bg-volt-400 text-ink-950' : 'bg-warn-400 text-ink-950'}`}>{t(ui.tracking ? 'live.tracking' : 'live.lowConf')}</div>
                <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-xl bg-ink-950/75 px-4 py-3 text-sm text-mist-50 backdrop-blur">{ui.message}</div>
              </>
            )}
          </div>
          <div className="grid grid-cols-2 gap-px bg-white/[0.06] sm:grid-cols-4">
            <div className="bg-ink-900 p-4"><div className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">{t('live.reps')}</div><div className="font-display text-5xl font-extrabold tabular text-volt-300">{ui.reps}</div></div>
            <div className="bg-ink-900 p-4"><div className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">{t('live.phaseLabel')}</div><div className="mt-1 text-sm font-semibold text-mist-50">{ui.phase}</div></div>
            <div className="bg-ink-900 p-4"><div className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">{t('live.angle', { joint: t(`live.joint.${def.joint}`) })}</div><div className="mt-0.5 font-display text-3xl font-extrabold tabular">{ui.angle == null ? '—' : `${Math.round(ui.angle)}°`}</div></div>
            <div className="bg-ink-900 p-4">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">{t('live.confidence')}</div>
              <div className="mt-1 text-sm font-semibold tabular">{Math.round(conf * 100)}%</div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full transition-all duration-300 ${conf >= 0.7 ? 'bg-volt-400' : 'bg-warn-400'}`} style={{ width: `${conf * 100}%` }} /></div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-white/[0.06] p-4">
            {live ? (
              <button type="button" onClick={stop} className="btn-danger"><VideoOff size={16} /> {t('live.stop')}</button>
            ) : (
              <button type="button" onClick={start} className="btn-primary" disabled={status === 'requesting' || status === 'loading'}><Video size={16} /> {t('live.start')}</button>
            )}
            <button type="button" onClick={() => setMuted(!muted)} className="btn-ghost">{muted ? <VolumeX size={16} /> : <Volume2 size={16} />} {t(muted ? 'live.voiceOff' : 'live.voiceOn')}</button>
            <button type="button" onClick={reset} className="btn-ghost"><RotateCcw size={16} /> {t('live.reset')}</button>
            <button type="button" onClick={() => { stop(); setManual(!manual); if (!manual) setUi((u) => ({ ...u, message: t('live.manualMsg') })) }} className={`btn ${manual ? 'border border-volt-400/60 bg-volt-400/15 text-volt-300' : 'btn-ghost'}`}><Keyboard size={16} /> {t('live.manual')}</button>
            <button type="button" onClick={save} disabled={!ui.reps} className="btn-primary ml-auto"><Save size={16} /> {t('live.save')}</button>
          </div>
          {manual && (
            <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] bg-ink-950/50 px-4 py-3">
              <p className="text-xs text-mist-400">{t('live.manualHint')}</p>
              <button type="button" onClick={() => setUi((u) => ({ ...u, reps: u.reps + 1 }))} className="btn-primary px-6 py-2 text-lg">{t('live.plus')}</button>
            </div>
          )}
          {saved && <p className="border-t border-white/[0.06] px-4 py-3 text-sm text-volt-300">{saved}</p>}
        </section>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="max-w-2xl text-xs text-mist-500">{t('live.disclaimer')}</p>
        <button type="button" onClick={() => setFeedback(buildRecord())} disabled={!ui.reps} className="btn-ghost"><MessageSquareText size={16} /> {t('live.report')}</button>
      </div>

      <FeedbackModal open={!!feedback} record={feedback} onClose={() => setFeedback(null)} />
    </div>
  )
}
