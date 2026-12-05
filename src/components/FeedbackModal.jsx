import React, { useState } from 'react'
import { AlertTriangle, ArrowRight } from 'lucide-react'
import { useStore } from '../lib/store.jsx'
import { ChipGroup, Modal } from './ui.jsx'
import { buildFeedback } from '../agent/tools.js'
import { useI18n } from '../lib/i18n.jsx'

// Values are language-independent IDs; labels are translated at render time.
const DIFFICULTY = ['easy', 'just right', 'hard', 'very hard']
const FATIGUE = ['low', 'moderate', 'high', 'very high']
const DISCOMFORT = ['none', 'mild', 'pain']

export default function FeedbackModal({ open, record, onClose }) {
  const { state, run, addHistory } = useStore()
  const { t } = useI18n()
  const [difficulty, setDifficulty] = useState('just right')
  const [fatigue, setFatigue] = useState('moderate')
  const [discomfort, setDiscomfort] = useState('none')
  const [timeNext, setTimeNext] = useState(state.profile?.duration || 30)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const options = (group, values) => values.map((v) => ({ value: v, label: t(`${group}.${v}`) }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const feedback = buildFeedback({ record, difficulty, fatigue, discomfort, timeNext, note })
    addHistory({ ...record, feedback, savedAt: new Date().toISOString() })
    await run('feedback', { feedback }, 250)
    setSaving(false)
    onClose()
  }

  return (
    <Modal open={open} onClose={() => !saving && onClose()} title={t('fb.title')} width="max-w-xl">
      <form onSubmit={submit} className="space-y-5">
        <p className="text-sm text-mist-400">{t('fb.sub')}</p>
        <div><span className="label">{t('fb.difficulty')}</span><ChipGroup options={options('diff', DIFFICULTY)} value={difficulty} onChange={setDifficulty} /></div>
        <div><span className="label">{t('fb.fatigue')}</span><ChipGroup options={options('fatigue', FATIGUE)} value={fatigue} onChange={setFatigue} /></div>
        <div>
          <span className="label">{t('fb.discomfort')}</span>
          <ChipGroup options={options('discomfort', DISCOMFORT)} value={discomfort} onChange={setDiscomfort} />
        </div>
        {discomfort === 'pain' && (
          <div className="flex gap-3 rounded-xl border border-warn-400/30 bg-warn-400/10 p-4 text-sm text-warn-400">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <span>{t('fb.pain')}</span>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">{t('fb.time')}</span>
            <input type="number" min={10} max={120} step={5} className="field" value={timeNext} onChange={(e) => setTimeNext(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">{t('fb.note')}</span>
            <input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('fb.notePh')} />
          </label>
        </div>
        <div className="flex justify-end gap-3 border-t border-white/[0.07] pt-4">
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>{t('fb.cancel')}</button>
          <button type="submit" className="btn-primary" disabled={saving}>{t(saving ? 'fb.saving' : 'fb.save')} {!saving && <ArrowRight size={16} />}</button>
        </div>
      </form>
    </Modal>
  )
}
