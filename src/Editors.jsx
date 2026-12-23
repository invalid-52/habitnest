import { Countdown } from './Visuals'
import React, { useState, useEffect, useRef } from 'react'
import {
  Trash2,
  Pause,
  Play,
  Download,
  Upload,
  RotateCcw,
  Wand2,
  ChevronRight,
  Sparkles,
  X,
} from 'lucide-react'
import { Modal, Themes, Presets, HabitIcon } from './ui'
import {
  decode,
  validate,
  csv,
  DAILY,
  WEEK,
  at,
  uid,
  parseWords,
  plan,
  reschedule,
  PRESETS,
  remove,
  due,
  value,
  stats,
  fmt,
  renderPersonalText,
  pickEncouragement,
  DEFAULT_ENCOURAGEMENTS,
  ROUTINES,
} from './model'
export function Welcome({ finish }) {
  const [name, setName] = useState('')
  const skip = () => finish('')
  return (
    <Modal title="Welcome to habitnest" close={skip}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          finish(name.trim())
        }}
      >
        <label>
          What should we call you?
          <input
            data-first=""
            maxLength={60}
            autoComplete="nickname"
            placeholder="Your first name or nickname"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <p>
          Your name personalizes your greeting and stays in this browser. You can change it in Settings.
        </p>
        <div className="actions wrap-actions">
          <button type="submit" className="btn dark">
            Continue
          </button>
          <button type="button" className="inline" onClick={skip}>
            Skip for now
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function Editor({ h, data, today, commit, close }) {
  const current = h ? at(h, today) : null
  const [name, setName] = useState(h?.name || ''),
    [icon, setIcon] = useState(h?.icon ?? 15)
  const [days, setDays] = useState(current?.days.length ? current.days : h?.resumeDays || DAILY)
  const [goal, setGoal] = useState(current?.goal || 1),
    [unit, setUnit] = useState(current?.unit || ''),
    [time, setTime] = useState(current?.time || 'Anytime')
  const [cue, setCue] = useState(h?.cue || ''),
    [smallest, setSmallest] = useState(h?.smallest || '')
  const [words, setWords] = useState(''),
    [parsedHint, setParsedHint] = useState(''),
    [deleting, setDeleting] = useState(false)
  function parse() {
    if (!words.trim()) return
    const result = parseWords(words)
    setName(result.name)
    setIcon(result.icon)
    setGoal(result.goal)
    setUnit(result.unit)
    setTime(result.time)
    setDays(result.days)
    if (result.cue) setCue(result.cue)
    setParsedHint(
      result.goal === 1 && !result.unit
        ? 'Kept as a simple check-in. Add an optional goal below if you want to count something.'
        : 'Preview filled below — edit any field before saving.',
    )
  }
  function save(e) {
    e.preventDefault()
    if (!name.trim() || !days.length || !Number.isInteger(+goal) || goal < 1 || goal > 99999) return
    const cleanCue = cue.trim()
    const cleanSmallest = smallest.trim()
    const base = {
      id: h?.id || uid(),
      name: name.trim(),
      icon,
      ...(cleanCue ? { cue: cleanCue } : {}),
      ...(cleanSmallest ? { smallest: cleanSmallest } : {}),
      plans: h?.plans || [],
    }
    const habit = reschedule(base, plan(today, { days, goal: +goal, unit: unit.trim(), time }))
    const list = h
      ? data.habits.map((item) => (item.id === h.id ? habit : item))
      : [...data.habits, habit]
    commit({ ...data, habits: list }, h ? 'Habit updated' : 'Habit created')
    close()
  }
  function pause() {
    const paused = reschedule({ ...h, resumeDays: current.days }, { ...current, from: today, days: [] })
    commit(
      { ...data, habits: data.habits.map((x) => (x.id === h.id ? paused : x)) },
      'Habit paused. Resume it in Settings.',
    )
    close()
  }
  return (
    <Modal title={deleting ? 'Delete this habit?' : h ? 'Edit habit' : 'New habit'} close={close}>
      {deleting ? (
        <>
          <p>
            Deleting “{h.name}” removes its check-ins from every day. Pause it instead to keep your
            history.
          </p>
          <div className="actions">
            <button className="btn outline" onClick={() => setDeleting(false)}>
              Cancel
            </button>
            <button
              className="btn danger"
              onClick={() => {
                commit(remove(data, h.id), 'Habit deleted')
                close()
              }}
            >
              Delete habit
            </button>
          </div>
        </>
      ) : (
        <>
          {!h && (
            <div className="quick">
              <label htmlFor="phrase">
                <Wand2 size={16} /> In your own words
              </label>
              <div className="actions">
                <input
                  data-first=""
                  id="phrase"
                  value={words}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') parse()
                  }}
                  maxLength={120}
                  placeholder="Read 10 pages every night"
                  onChange={(e) => setWords(e.target.value)}
                />
                <button className="btn dark" type="button" onClick={parse} disabled={!words.trim()}>
                  Fill in
                </button>
              </div>
              <small>
                {parsedHint ||
                  'Try “Write 300 words Mon–Thu after dinner” or “Walk 20 min on Mon Wed Fri”.'}
              </small>
            </div>
          )}
          <form onSubmit={save}>
            <label htmlFor="habitname">Habit name</label>
            <div className="actions">
              <HabitIcon index={icon} />
              <input
                data-first=""
                id="habitname"
                required
                placeholder="e.g. Read before bed"
                value={name}
                maxLength={Math.max(100, h?.name.length || 0)}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <details className="preset-box">
              <summary>
                Choose from 16 {h ? 'icons' : 'presets'} <ChevronRight />
              </summary>
              <Presets
                icon={icon}
                choose={(i) => {
                  setIcon(i)
                  if (!h) setName(i === 15 ? '' : PRESETS[i])
                }}
              />
            </details>
            <fieldset>
              <legend>Repeat on</legend>
              <div className="day-picks">
                {DAILY.map((i) => (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={days.includes(i)}
                    onClick={() =>
                      setDays(days.includes(i) ? days.filter((d) => d !== i) : [...days, i])
                    }
                  >
                    {WEEK[i]}
                  </button>
                ))}
              </div>
              <div className="linkrow">
                <button type="button" onClick={() => setDays(DAILY)}>
                  Every day
                </button>
                <button type="button" onClick={() => setDays([1, 2, 3, 4, 5])}>
                  Weekdays
                </button>
                <button type="button" onClick={() => setDays([6, 0])}>
                  Weekends
                </button>
              </div>
            </fieldset>
            <div className="form-cols">
              <label>
                Goal
                <input
                  required
                  type="number"
                  min="1"
                  max="99999"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                />
              </label>
              <label>
                Unit
                <input
                  placeholder="pages"
                  value={unit}
                  maxLength={30}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </label>
              <label>
                Time
                <select value={time} onChange={(e) => setTime(e.target.value)}>
                  {['Anytime', 'Morning', 'Afternoon', 'Evening'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-cols two">
              <label>
                Cue (optional)
                <input
                  placeholder="after dinner"
                  value={cue}
                  maxLength={120}
                  onChange={(e) => setCue(e.target.value)}
                />
              </label>
              <label>
                Smallest version (optional)
                <input
                  placeholder="Open the book"
                  value={smallest}
                  maxLength={120}
                  onChange={(e) => setSmallest(e.target.value)}
                />
              </label>
            </div>
            <div className="save-preview" aria-live="polite">
              <span>Will save:</span> <strong>{name.trim() || 'Untitled'}</strong>
              {' · '}
              {+goal > 1 ? `${goal} ${unit.trim() || 'units'}` : 'simple check-in'}
              {' · '}
              {days.length === 7 ? 'daily' : days.map((d) => WEEK[d]).join(', ') || 'no days'}
              {time !== 'Anytime' ? ` · ${time}` : ''}
              {cue.trim() ? ` · cue “${cue.trim()}”` : ''}
            </div>
            <small>
              {!days.length
                ? 'Choose at least one day.'
                : h
                  ? 'Changes to the schedule and goal start today.'
                  : 'Set a goal of 1 for a simple check-in.'}
            </small>
            <button className="btn dark full" disabled={!name.trim() || !days.length}>
              {h ? 'Save changes' : 'Create habit'}
            </button>
          </form>
          {h && (
            <div className="between">
              {current?.days.length > 0 && (
                <button onClick={pause} className="inline">
                  <Pause /> Pause habit
                </button>
              )}
              <button className="inline red" onClick={() => setDeleting(true)}>
                <Trash2 /> Delete
              </button>
            </div>
          )}
        </>
      )}
    </Modal>
  )
}
function download(body, type, filename) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
export function Settings({ data, commit, close, today, demo }) {
  const [settings, set] = useState(data.settings)
  const [pending, preview] = useState(null),
    [error, fail] = useState('')
  const habits = data.habits.filter((h) => at(h, today)?.days.length === 0)
  const [resume, toggle] = useState([])
  const todayStat = stats(data, today)
  const encouragementText = (
    settings.encouragements?.length ? settings.encouragements : DEFAULT_ENCOURAGEMENTS
  ).join('\n')
  const previewWelcome = renderPersonalText(settings.mantra || 'One small step at a time.', {
    name: settings.name,
    done: todayStat.count,
    total: todayStat.total,
  })
  const previewEncouragement = pickEncouragement(settings, today, {
    name: settings.name,
    done: todayStat.count,
    total: todayStat.total,
  })
  function save() {
    const cleanEncouragements = (settings.encouragements || [])
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 30)
    const nextSettings = {
      ...settings,
      encouragementEnabled: settings.encouragementEnabled !== false,
      encouragements: cleanEncouragements,
    }
    const list = data.habits.map((h) =>
      resume.includes(h.id)
        ? reschedule(h, { ...at(h, today), from: today, days: h.resumeDays || DAILY })
        : h,
    )
    commit({ ...data, habits: list, settings: nextSettings }, 'Preferences saved')
    close()
  }
  async function upload(event) {
    const file = event.target.files?.[0]
    if (!file) return
    event.target.value = ''
    fail('')
    preview(null)
    try {
      if (file.size > 10000000) throw Error('File too large')
      preview(decode(await file.text()))
    } catch {
      fail('Choose a valid habitnest JSON backup under 10 MB. No changes were made.')
    }
  }
  return (
    <Modal title={pending ? 'Restore backup?' : 'Make it yours'} close={close}>
      {pending ? (
        <>
          <p>
            This replaces the current tracker with {pending.habits.length} habits and{' '}
            {Object.keys(pending.journal).length} journal entries. Export your current data before
            continuing.
          </p>
          <button
            className="inline"
            onClick={() =>
              download(JSON.stringify(data), 'application/json', 'habitnest-before-restore.json')
            }
          >
            <Download /> Back up current data
          </button>
          <div className="actions">
            <button className="btn outline" onClick={() => preview(null)}>
              Cancel
            </button>
            <button
              className="btn dark"
              onClick={() => {
                commit(validate(pending), 'Backup restored')
                close()
              }}
            >
              Replace data
            </button>
          </div>
        </>
      ) : (
        <>
          <label>
            Display name
            <input
              maxLength={60}
              value={settings.name}
              placeholder="Your first name"
              onChange={(e) => set({ ...settings, name: e.target.value })}
            />
          </label>
          <label>
            Welcome line
            <input
              maxLength={160}
              value={settings.mantra}
              placeholder="A little each day, {name}. ({done}/{total} done)"
              onChange={(e) => set({ ...settings, mantra: e.target.value })}
            />
          </label>
          <small>
            Supports {'{name}'}, {'{done}'} and {'{total}'}. Preview: <strong>{previewWelcome}</strong>
          </small>
          <label className="checkline">
            <input
              type="checkbox"
              checked={settings.encouragementEnabled !== false}
              onChange={(e) => set({ ...settings, encouragementEnabled: e.target.checked })}
            />{' '}
            Show daily encouragement phrase
          </label>
          {settings.encouragementEnabled !== false && (
            <>
              <label>
                Encouragement phrases (one per line, rotates daily)
                <textarea
                  rows={3}
                  value={encouragementText}
                  onChange={(e) =>
                    set({
                      ...settings,
                      encouragements: e.target.value
                        .split('\n')
                        .slice(0, 30)
                        .map((line) => line.slice(0, 160)),
                    })
                  }
                />
              </label>
              <small>
                Today’s preview: <strong>{previewEncouragement || 'None'}</strong>
              </small>
            </>
          )}
          <strong>Colour theme</strong>
          <Themes current={settings.theme} change={(theme) => set({ ...settings, theme })} />
          <label className="checkline">
            <input
              type="checkbox"
              checked={settings.motion}
              onChange={(e) => set({ ...settings, motion: e.target.checked })}
            />{' '}
            Play subtle animations
          </label>
          {habits.length > 0 && (
            <>
              <strong>Resume paused habits</strong>
              {habits.map((h) => (
                <label key={h.id} className="checkline">
                  <input
                    type="checkbox"
                    checked={resume.includes(h.id)}
                    onChange={(e) =>
                      toggle(e.target.checked ? [...resume, h.id] : resume.filter((id) => id !== h.id))
                    }
                  />
                  {h.name}
                </label>
              ))}
            </>
          )}
          <button className="btn dark full" onClick={save}>
            Save preferences
          </button>
          {demo ? (
            <small>
              Demo settings and habits are temporary. Open your tracker to manage personal backups.
            </small>
          ) : (
            <>
              <hr />
              <strong>Backups &amp; data</strong>
              <p>
                Saved only in this browser. JSON includes private notes and settings. CSV contains logged
                amounts. Exports use your last saved preferences.
              </p>
              <div className="linkrow files">
                <button
                  onClick={() =>
                    download(
                      JSON.stringify(data, null, 2),
                      'application/json',
                      'habitnest-' + today + '.json',
                    )
                  }
                >
                  <Download /> Export JSON
                </button>
                <button onClick={() => download(csv(data), 'text/csv', 'check-ins-' + today + '.csv')}>
                  <Download /> CSV
                </button>
                <label className="file">
                  <Upload /> Restore JSON
                  <input type="file" accept=".json,application/json" onChange={upload} />
                </label>
              </div>
              {error && (
                <p role="alert" className="red">
                  {error}
                </p>
              )}
            </>
          )}
        </>
      )}
    </Modal>
  )
}
export function Focus({ h, data, today, close, finish }) {
  const [startDay] = useState(today)
  const p = at(h, startDay),
    startMinutes = p.unit === 'min' ? Math.min(120, p.goal) : 25
  const [minutes, pick] = useState(startMinutes),
    [end, run] = useState(null),
    [left, set] = useState(minutes * 60),
    [accumulatedSeconds, setAccumulated] = useState(0),
    [loggedSeconds, setLoggedSeconds] = useState(0),
    [targetDay, setTargetDay] = useState(today),
    [logNote, setLogNote] = useState('')
  const runStartRef = useRef(null)

  useEffect(() => {
    if (!end) return
    const tick = () => {
      const next = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      set(next)
      if (!next) {
        const ran = runStartRef.current ? Math.round((end - runStartRef.current) / 1000) : 0
        runStartRef.current = null
        setAccumulated((prev) => prev + ran)
        run(null)
      }
    }
    tick()
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [end])

  function toggleRun() {
    if (end) {
      const ran = runStartRef.current
        ? Math.max(0, Math.round((Date.now() - runStartRef.current) / 1000))
        : 0
      runStartRef.current = null
      setAccumulated((prev) => prev + ran)
      run(null)
    } else {
      runStartRef.current = Date.now()
      run(Date.now() + left * 1000)
    }
  }

  function reset(m) {
    if (runStartRef.current) {
      const ran = Math.max(0, Math.round((Date.now() - runStartRef.current) / 1000))
      runStartRef.current = null
      setAccumulated((prev) => prev + ran)
    }
    pick(m)
    run(null)
    set(m * 60)
  }

  const liveSeconds =
    accumulatedSeconds +
    (end && runStartRef.current ? Math.max(0, Math.floor((Date.now() - runStartRef.current) / 1000)) : 0)
  const unloggedMinutes = Math.max(0, Math.floor((liveSeconds - loggedSeconds) / 60))
  const dayChanged = today !== startDay
  const eligibleDays = [startDay, today].filter((d, i, arr) => arr.indexOf(d) === i && due(h, d))
  const chosenDay = eligibleDays.includes(targetDay) ? targetDay : eligibleDays[0] || today
  const isMinuteHabit = p.unit === 'min'

  function logElapsed() {
    if (unloggedMinutes < 1 || !due(h, chosenDay)) return
    const dayPlan = at(h, chosenDay)
    const currentVal = value(data, h.id, chosenDay)
    const nextVal = Math.min(dayPlan.goal, currentVal + unloggedMinutes)
    finish(h, chosenDay, nextVal)
    setLoggedSeconds((prev) => prev + unloggedMinutes * 60)
    setLogNote(`Logged ${unloggedMinutes} min to ${fmt(chosenDay)} (${nextVal}/${dayPlan.goal} min).`)
  }

  return (
    <Modal title={h.name} close={close}>
      <div className="focus">
        <p>{left ? 'Focus timer' : 'Time’s up. Check in when you’re ready.'}</p>
        <div className="timer-dial">
          <Countdown left={left} minutes={minutes} />
          <div className="digits" role="timer">
            {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
          </div>
        </div>
        <div className="linkrow">
          {[...new Set([5, 15, 25, startMinutes])].map((m) => (
            <button key={m} aria-pressed={minutes === m} onClick={() => reset(m)}>
              {m} min
            </button>
          ))}
        </div>
        <div className="actions">
          <button className="icon" aria-label="Reset timer" onClick={() => reset(minutes)}>
            <RotateCcw />
          </button>
          <button className="btn dark" disabled={!left} onClick={toggleRun}>
            {end ? <Pause /> : <Play />}
            {end ? 'Pause' : left < minutes * 60 ? 'Resume' : 'Start'}
          </button>
        </div>
        {dayChanged && eligibleDays.length > 0 && (
          <div className="day-choice">
            <small>The local day changed. Choose a date for this check-in.</small>
            <div className="linkrow">
              {eligibleDays.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={'btn-chip ' + (chosenDay === d ? 'active' : '')}
                  aria-pressed={chosenDay === d}
                  onClick={() => setTargetDay(d)}
                >
                  {fmt(d)}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="focus-actions">
          {isMinuteHabit && (
            <button
              type="button"
              className="btn outline"
              disabled={unloggedMinutes < 1 || !eligibleDays.length}
              onClick={logElapsed}
            >
              Log {unloggedMinutes > 0 ? unloggedMinutes : 0} elapsed min
            </button>
          )}
          <button
            type="button"
            className="inline"
            onClick={() => {
              finish(h, chosenDay, at(h, chosenDay).goal)
              close()
            }}
          >
            Mark habit complete
          </button>
        </div>
        {logNote && <small role="status">{logNote}</small>}
        <small>
          Closing this window stops the timer. Running the timer does not mark a habit complete.
        </small>
      </div>
    </Modal>
  )
}

export function RoutineBuilder({ data, today, commit, close }) {
  const [selectedId, setSelectedId] = useState(ROUTINES[0].id)
  const [drafts, setDrafts] = useState(() => ROUTINES[0].items.map((item) => ({ ...item, id: uid() })))

  const chooseTemplate = (id) => {
    const found = ROUTINES.find((r) => r.id === id) || ROUTINES[0]
    setSelectedId(found.id)
    setDrafts(found.items.map((item) => ({ ...item, id: uid() })))
  }

  const existingNames = new Set(data.habits.map((h) => h.name.trim().toLowerCase()))
  const duplicates = drafts.filter((d) => existingNames.has(d.name.trim().toLowerCase()))

  function addRoutine() {
    if (!drafts.length) return
    const created = drafts.map((d) => ({
      id: uid(),
      name: d.name.trim() || 'Habit',
      icon: d.icon,
      ...(d.cue ? { cue: d.cue } : {}),
      ...(d.smallest ? { smallest: d.smallest } : {}),
      plans: [
        plan(today, {
          goal: Math.max(1, Number(d.goal) || 1),
          unit: d.unit || '',
          days: d.days,
          time: d.time,
        }),
      ],
    }))
    commit({ ...data, habits: [...data.habits, ...created] }, 'Routine added')
    close()
  }

  return (
    <Modal title="Build a routine" close={close}>
      <div className="routine-builder">
        <p>
          Pick a starting point, adjust or remove items, then add them together in one undoable step.
        </p>
        <div className="routine-tabs">
          {ROUTINES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={'btn-chip ' + (selectedId === r.id ? 'active' : '')}
              aria-pressed={selectedId === r.id}
              onClick={() => chooseTemplate(r.id)}
            >
              <Sparkles size={14} /> {r.title}
            </button>
          ))}
        </div>
        {duplicates.length > 0 && (
          <p className="dup-warning" role="status">
            Possible duplicate{duplicates.length > 1 ? 's' : ''}:{' '}
            {duplicates.map((d) => d.name).join(', ')}. You can remove or rename them below.
          </p>
        )}
        <div className="routine-list">
          {drafts.map((item, idx) => {
            const isDup = existingNames.has(item.name.trim().toLowerCase())
            return (
              <div key={item.id} className={'routine-item ' + (isDup ? 'dup' : '')}>
                <HabitIcon index={item.icon} />
                <div className="routine-fields">
                  <input
                    aria-label="Habit name"
                    value={item.name}
                    maxLength={100}
                    onChange={(e) =>
                      setDrafts(drafts.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                    }
                  />
                  <small>
                    {item.goal > 1 ? `${item.goal} ${item.unit}` : 'Simple check-in'} ·{' '}
                    {item.days.length === 7 ? 'Daily' : item.days.map((d) => WEEK[d]).join(', ')} ·{' '}
                    {item.time}
                    {isDup ? ' · Already in your list' : ''}
                  </small>
                </div>
                <button
                  type="button"
                  className="icon small"
                  aria-label={'Remove ' + item.name + ' from routine'}
                  onClick={() => setDrafts(drafts.filter((_, i) => i !== idx))}
                >
                  <X size={16} />
                </button>
              </div>
            )
          })}
          {!drafts.length && <p>No items left in this routine. Choose a template above.</p>}
        </div>
        <div className="actions">
          <button type="button" className="btn outline" onClick={close}>
            Cancel
          </button>
          <button type="button" className="btn dark" disabled={!drafts.length} onClick={addRoutine}>
            Add {drafts.length} habit{drafts.length === 1 ? '' : 's'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
