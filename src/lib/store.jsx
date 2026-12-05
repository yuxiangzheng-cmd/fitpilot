import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { runAgent, MODE_LABEL } from '../agent/tools.js'

const KEY = 'fitpilot-v1'
const initial = { profile: null, plan: null, history: [], log: [], progress: {}, busy: false, error: null }

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { ...initial, ...saved, busy: false, error: null }
  } catch {
    return initial
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'PROFILE_SET':
      return { ...state, profile: action.profile }
    case 'PLAN_SET':
      return { ...state, plan: action.plan, error: null }
    case 'LOG_ADD':
      return { ...state, log: [...state.log, action.entry] }
    case 'LOG_DONE':
      return { ...state, log: state.log.map((l) => (l.id === action.id ? { ...l, status: 'done', summary: action.summary } : l)) }
    case 'LOG_ERROR':
      return { ...state, log: state.log.map((l) => (l.id === action.id ? { ...l, status: 'error', summary: action.summary } : l)) }
    case 'BUSY':
      return { ...state, busy: action.busy }
    case 'ERROR':
      return { ...state, error: action.error }
    case 'PROGRESS_SET':
      return { ...state, progress: { ...state.progress, [action.dayId]: { ...(state.progress[action.dayId] || {}), [action.exUid]: action.value } } }
    case 'HISTORY_ADD':
      return { ...state, history: [action.record, ...state.history].slice(0, 60) }
    case 'RESET':
      return { ...initial }
    default:
      return state
  }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    const { busy, error, ...persist } = state
    localStorage.setItem(KEY, JSON.stringify(persist))
  }, [state])

  const api = useMemo(() => {
    const run = async (goal, payload = {}, pace = 350) => {
      dispatch({ type: 'BUSY', busy: true })
      dispatch({ type: 'ERROR', error: null })
      let lastId = null
      const emit = (e) => {
        if (e.type === 'add') {
          lastId = e.entry.id
          dispatch({ type: 'LOG_ADD', entry: e.entry })
        } else dispatch({ type: 'LOG_DONE', id: e.id, summary: e.summary })
      }
      try {
        const result = await runAgent(goal, { ...stateRef.current, profile: payload.profile || stateRef.current.profile }, payload, emit, pace)
        if (result.plan) dispatch({ type: 'PLAN_SET', plan: result.plan })
        return result
      } catch (err) {
        if (lastId) dispatch({ type: 'LOG_ERROR', id: lastId, summary: `Failed: ${err.message}` })
        dispatch({ type: 'ERROR', error: err.message })
        return { error: err.message }
      } finally {
        dispatch({ type: 'BUSY', busy: false })
      }
    }
    return {
      run,
      setProfile: (profile) => dispatch({ type: 'PROFILE_SET', profile }),
      setProgress: (dayId, exUid, value) => dispatch({ type: 'PROGRESS_SET', dayId, exUid, value }),
      addHistory: (record) => dispatch({ type: 'HISTORY_ADD', record }),
      reset: () => dispatch({ type: 'RESET' }),
      clearError: () => dispatch({ type: 'ERROR', error: null }),
      modeLabel: MODE_LABEL,
    }
  }, [])

  return <StoreContext.Provider value={{ state, ...api }}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)

export const todayDow = () => (new Date().getDay() + 6) % 7
export const todayId = () => `day-${todayDow()}`
