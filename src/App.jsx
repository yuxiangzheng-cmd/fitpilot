import React, { useState } from 'react'
import { Activity, LayoutDashboard, Dumbbell, Video, UtensilsCrossed, UserRound } from 'lucide-react'
import { StoreProvider, useStore } from './lib/store.jsx'
import { LangProvider, LangSwitch, useI18n } from './lib/i18n.jsx'
import Onboarding from './pages/Onboarding.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Workout from './pages/Workout.jsx'
import LiveCoach from './pages/LiveCoach.jsx'
import Nutrition from './pages/Nutrition.jsx'
import Profile from './pages/Profile.jsx'

const NAV = [
  { id: 'overview', icon: LayoutDashboard },
  { id: 'workout', icon: Dumbbell },
  { id: 'live', icon: Video },
  { id: 'nutrition', icon: UtensilsCrossed },
  { id: 'profile', icon: UserRound },
]

function Shell() {
  const { state } = useStore()
  const { t } = useI18n()
  const [page, setPage] = useState('overview')
  const [liveTarget, setLiveTarget] = useState(null)
  const [editing, setEditing] = useState(false)

  const go = (p, payload) => {
    if (p === 'live') setLiveTarget(payload || null)
    setPage(p)
  }

  if (!state.profile || editing) {
    return <Onboarding key={editing ? 'edit' : 'new'} editing={editing} onDone={() => { setEditing(false); setPage('overview') }} />
  }

  const current = NAV.find((n) => n.id === page)
  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <button type="button" onClick={() => go('overview')} className="flex items-center gap-2.5 cursor-pointer">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-volt-400 text-ink-950 shadow-[0_0_24px_rgba(198,244,50,0.45)]"><Activity size={20} strokeWidth={3} /></span>
            <span className="font-display text-2xl font-extrabold uppercase tracking-tight">FitPilot <span className="text-volt-400">AI</span></span>
          </button>
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <button
                key={n.id} type="button" onClick={() => go(n.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${page === n.id ? 'bg-volt-400/15 text-volt-300' : 'text-mist-400 hover:bg-white/5 hover:text-mist-50'} cursor-pointer`}
              >
                <n.icon size={17} /> {t(`nav.${n.id}`)}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <LangSwitch />
            <button type="button" onClick={() => go('live')} className="btn-primary hidden sm:inline-flex"><Video size={16} /> <span className="xl:hidden">{t('nav.live')}</span><span className="hidden xl:inline">{t('nav.startLive')}</span></button>
          </div>
        </div>
      </header>

      <main key={page} className="mx-auto max-w-7xl animate-fade px-4 py-6 sm:px-6 sm:py-8">
        {page === 'overview' && <Dashboard go={go} />}
        {page === 'workout' && <Workout go={go} />}
        {page === 'live' && <LiveCoach key={JSON.stringify(liveTarget)} target={liveTarget} go={go} />}
        {page === 'nutrition' && <Nutrition />}
        {page === 'profile' && <Profile onEdit={() => setEditing(true)} />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-ink-950/95 backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-5">
          {NAV.map((n) => (
            <button key={n.id} type="button" onClick={() => go(n.id)} className={`flex flex-col items-center gap-1 py-3 text-[11px] font-semibold transition ${page === n.id ? 'text-volt-300' : 'text-mist-500'} cursor-pointer`}>
              <n.icon size={20} /> {t(`nav.${n.id}`)}
            </button>
          ))}
        </div>
      </nav>
      <div className="sr-only" aria-live="polite">{t(`nav.${current?.id || 'overview'}`)}</div>
    </div>
  )
}

export default function App() {
  return (
    <LangProvider>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </LangProvider>
  )
}
