import React, { useState, useEffect } from 'react'
import Landing from './Landing'
import Tracker from './Tracker'
import Policies from './Policies'
import { fresh, readLocal, KEY, validate, demoData, localClock } from './model'
import { Welcome } from './Editors'

const SKIPPED_WELCOME = 'habitnest.welcomeSkipped'

function load() {
  try {
    const data = readLocal(localStorage)
    return {
      data,
      blocked: false,
      welcome:
        !data.settings.name.trim() &&
        !data.habits.length &&
        !Object.keys(data.journal).length &&
        !localStorage.getItem(SKIPPED_WELCOME),
    }
  } catch {
    return { data: fresh(), blocked: true }
  }
}
function routeInfo() {
  if (['#privacy', '#security', '#licenses'].includes(location.hash)) {
    return { demo: false, route: location.hash.slice(1) }
  }
  const match = location.hash.match(/^#(demo\/)?(today|insights|journal|new)$/)
  return { demo: !!match?.[1], route: match?.[2] || 'home' }
}
export default function App() {
  const [initial] = useState(load)
  const [personal, set] = useState(initial.data)
  const [welcome, setWelcome] = useState(initial.welcome)
  const [{ today, greeting }, setClock] = useState(localClock)
  const [sample, setSample] = useState(() => {
    const example = demoData(today)
    example.settings.theme = initial.data.settings.theme
    example.settings.motion = initial.data.settings.motion
    return example
  })
  const [{ demo, route }, navigate] = useState(routeInfo)
  const [warning, warn] = useState(
    initial.blocked
      ? 'Storage unavailable or unreadable. Changes are temporary. Export a backup in Settings before leaving.'
      : '',
  )
  const [toast, announce] = useState(null)
  const [swWaiting, setSwWaiting] = useState(null)
  useEffect(() => {
    if (import.meta.env.DEV || location.protocol === 'file:' || !('serviceWorker' in navigator)) return
    // The first install can claim an open tab without interrupting a new user's input.
    let controlled = !!navigator.serviceWorker.controller
    let refreshing = false
    const onController = () => {
      if (!controlled) {
        controlled = true
        return
      }
      if (refreshing) return
      refreshing = true
      location.reload()
    }
    navigator.serviceWorker.addEventListener('controllerchange', onController)
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        if (reg.waiting) setSwWaiting(reg.waiting)
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing
          if (!worker) return
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              setSwWaiting(worker)
            }
          })
        })
      })
      .catch(() => {})
    return () => navigator.serviceWorker.removeEventListener('controllerchange', onController)
  }, [])
  useEffect(() => {
    // Re-read the device clock at minute boundaries and on return from sleep or travel.
    let timer
    const check = () => {
      clearTimeout(timer)
      const next = localClock()
      setClock((prev) => (prev.today === next.today && prev.greeting === next.greeting ? prev : next))
      timer = setTimeout(check, 60000 - (Date.now() % 60000))
    }
    check()
    const hash = () => {
      navigate(routeInfo())
      window.scrollTo(0, 0)
    }
    const sync = (e) => {
      if (e.key === KEY && e.newValue && !initial.blocked) {
        try {
          const incoming = validate(JSON.parse(e.newValue))
          set(incoming)
          if (incoming.settings.name || incoming.habits.length) setWelcome(false)
          announce(null)
        } catch {
          warn('Another tab saved unreadable data. Please back up this tab.')
        }
      }
    }
    window.addEventListener('hashchange', hash)
    window.addEventListener('storage', sync)
    window.addEventListener('focus', check)
    window.addEventListener('pageshow', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('hashchange', hash)
      window.removeEventListener('focus', check)
      window.removeEventListener('pageshow', check)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('storage', sync)
    }
  }, [])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => announce(null), 4600)
    return () => clearTimeout(id)
  }, [toast])
  const data = demo ? sample : personal
  const { theme, motion } = data.settings
  useEffect(() => {
    document.documentElement.dataset.palette = theme
    document.documentElement.dataset.motion = motion ? 'yes' : 'no'
    document.title =
      route === 'home'
        ? 'habitnest — Find your rhythm.'
        : (demo ? 'Demo · ' : '') +
          (route === 'new' ? 'Today' : route[0].toUpperCase() + route.slice(1)) +
          ' · habitnest'
  }, [theme, motion, route, demo])
  function commit(next, message, where = demo) {
    if (where) setSample(next)
    else {
      if (!initial.blocked) {
        try {
          localStorage.setItem(KEY, JSON.stringify(validate(next)))
          warn('')
        } catch {
          warn('Could not save to this browser. Export a backup in Settings before leaving.')
        }
      }
      set(next)
    }
    announce(message ? { message, previous: where ? sample : personal, demo: where } : null)
  }
  const changeTheme = (theme) => {
    commit({ ...personal, settings: { ...personal.settings, theme } })
    setSample({ ...sample, settings: { ...sample.settings, theme } })
  }
  function finishWelcome(name) {
    setWelcome(false)
    if (name) {
      commit({ ...personal, settings: { ...personal.settings, name } })
    } else {
      try {
        localStorage.setItem(SKIPPED_WELCOME, '1')
      } catch {
        // Skipping still works for this tab if browser storage is unavailable.
      }
    }
  }
  return (
    <>
      {warning && !demo && (
        <div className="warning" role="alert">
          {warning}
        </div>
      )}
      {route === 'home' ? (
        <Landing
          {...{ sample, setSample, today, theme, changeTheme }}
          hasData={personal.habits.length > 0}
        />
      ) : ['privacy', 'security', 'licenses'].includes(route) ? (
        <Policies route={route} />
      ) : welcome && !demo ? (
        <Welcome finish={finishWelcome} />
      ) : (
        <Tracker
          key={String(demo)}
          {...{ data, commit, route, demo, today, greeting }}
          resetDemo={() => {
            const example = demoData(today)
            example.settings.theme = personal.settings.theme
            example.settings.motion = personal.settings.motion
            setSample(example)
            announce(null)
          }}
        />
      )}
      {toast && toast.demo === demo && route !== 'home' && (
        <div className="toast" role="status">
          {toast.message}
          <button onClick={() => commit(toast.previous, null, toast.demo)}>Undo</button>
        </div>
      )}
      {swWaiting && (
        <div className="sw-banner" role="status">
          <span>A new version of habitnest is ready.</span>
          <button
            type="button"
            onClick={() => {
              swWaiting.postMessage({ type: 'SKIP_WAITING' })
            }}
          >
            Update
          </button>
        </div>
      )}
    </>
  )
}
