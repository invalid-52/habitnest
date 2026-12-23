import React, { useEffect, useRef, useState } from 'react'
import {
  Dumbbell,
  BookOpen,
  Flower2,
  Droplets,
  Moon,
  PenLine,
  Code2,
  GraduationCap,
  Footprints,
  Salad,
  Sunrise,
  Music2,
  Palette,
  Sparkles,
  Target,
  Star,
  X,
  Check,
  Flame,
  Minus,
  Plus,
  MoreHorizontal,
  Timer,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Pin,
  List,
  LayoutGrid,
} from 'lucide-react'
import {
  PRESETS,
  THEMES,
  at,
  value,
  done,
  stats,
  fmt,
  daysTo,
  asDate,
  WEEK,
  plus,
  streaks,
} from './model'
const icons = [
  Dumbbell,
  BookOpen,
  Flower2,
  Droplets,
  Moon,
  PenLine,
  Code2,
  GraduationCap,
  Footprints,
  Salad,
  Sunrise,
  Music2,
  Palette,
  Sparkles,
  Target,
  Star,
]
export function HabitIcon({ index }) {
  const Icon = icons[index] || Star
  return (
    <span className={'habit-icon tone' + ([1, 0, 3, 2, 3, 4, 2, 1, 1, 0, 4, 3, 4, 2, 3, 0][index] ?? 0)}>
      <Icon size={21} aria-hidden="true" />
    </span>
  )
}
export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="habitnest home" onClick={() => window.scrollTo(0, 0)}>
      <img alt="" src="./art/mark.svg" />
      habitnest
    </a>
  )
}
export function Footer() {
  const keepDraft = location.hash.endsWith('journal')
  return (
    <footer className="wrap foot">
      <Brand />
      <nav className="policies" aria-label="Site information">
        {['Privacy', 'Security', 'Licenses'].map((label) => (
          <a
            key={label}
            href={'#' + label.toLowerCase()}
            target={keepDraft ? '_blank' : undefined}
            rel="noopener noreferrer"
          >
            {label}
          </a>
        ))}
      </nav>
      <span>
        Made by <b>RHLIVERSE</b>
      </span>
    </footer>
  )
}
export function Modal({ title, close, children }) {
  const ref = useRef()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('[data-first]')?.focus({ preventScroll: true })
    document.body.classList.add('modal-open')
    return () => {
      dialog.close()
      document.body.classList.remove('modal-open')
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-content">
        <div className="between top">
          <h2 id="modal-title">{title}</h2>
          <button aria-label="Close" className="icon small" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Themes({ current, change }) {
  return (
    <div className="themes">
      {THEMES.map((t) => (
        <button key={t} aria-pressed={t === current} onClick={() => change(t)}>
          <span data-palette={t}>
            <i />
            <i />
            <i />
            {t === current && <Check size={18} />}
          </span>
          {{ Daylight: 'Cobalt', Meadow: 'Mint', Blossom: 'Violet', Midnight: 'Midnight' }[t]}
        </button>
      ))}
    </div>
  )
}
export function Ring({ stat, size = 102 }) {
  return (
    <div className="ring" aria-live="polite" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="43" />
        <circle cx="50" cy="50" r="43" pathLength="100" strokeDasharray={stat.percent + ' 100'} />
      </svg>
      <strong>{stat.total ? stat.percent + '%' : '—'}</strong>
    </div>
  )
}
export function HabitRow({
  data,
  h,
  day,
  update,
  edit,
  focus,
  compact = false,
  lightMode = false,
  onLightLog,
  isPinned = false,
  onPin,
  reorderMode = false,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
}) {
  const p = at(h, day),
    n = value(data, h.id, day),
    hit = done(data, h, day),
    s = streaks(data, h, day)
  const [amountOpen, setAmountOpen] = useState(false)
  const [draftAmount, setDraftAmount] = useState(String(n))
  const lightLog = data.lightLogs?.[day]?.[h.id]
  const [noteOpen, setNoteOpen] = useState(false)
  const [draftNote, setDraftNote] = useState(lightLog?.note || '')

  useEffect(() => {
    setDraftAmount(String(n))
  }, [n, day])

  useEffect(() => {
    setDraftNote(lightLog?.note || '')
  }, [lightLog?.note, day])

  const commitAmount = (e) => {
    e.preventDefault()
    const parsed = Number(draftAmount)
    if (!Number.isFinite(parsed)) return
    update(h, day, Math.max(0, Math.min(p.goal, Math.trunc(parsed))))
    setAmountOpen(false)
  }

  return (
    <div className={'habit-row-wrap ' + (isPinned ? 'pinned' : '')}>
      <div className={'habit-row ' + (hit ? 'hit' : '')}>
        <HabitIcon index={h.icon} />
        <div className="row-name">
          <strong>
            {h.name}
            {isPinned && <span className="pin-badge">Pinned</span>}
          </strong>
          <small>
            {p.goal > 1 ? (
              !compact ? (
                <button
                  type="button"
                  className="amount-trigger"
                  aria-label={
                    'Set amount for ' + h.name + ', currently ' + n + ' of ' + p.goal + ' ' + p.unit
                  }
                  onClick={() => {
                    setDraftAmount(String(n))
                    setAmountOpen((v) => !v)
                  }}
                >
                  {n.toLocaleString()} / {p.goal.toLocaleString()} {p.unit}
                </button>
              ) : (
                n + ' / ' + p.goal + ' ' + p.unit
              )
            ) : (
              p.time
            )}
            {h.cue && <span className="cue-tag"> · {h.cue}</span>}
            {s.current > 0 && (
              <span className="run">
                <Flame size={13} fill="currentColor" />
                {s.current}
              </span>
            )}
          </small>
        </div>
        {reorderMode && !compact ? (
          <div className="stepper">
            <button
              type="button"
              className="icon"
              aria-label={'Move ' + h.name + ' up'}
              disabled={!canMoveUp}
              onClick={onMoveUp}
            >
              <ChevronUp />
            </button>
            <button
              type="button"
              className="icon"
              aria-label={'Move ' + h.name + ' down'}
              disabled={!canMoveDown}
              onClick={onMoveDown}
            >
              <ChevronDown />
            </button>
          </div>
        ) : (
          <>
            {p.goal > 1 && !compact && (
              <div className="stepper">
                <button
                  type="button"
                  className="icon"
                  aria-label={'Subtract one from ' + h.name}
                  disabled={!n}
                  onClick={() => update(h, day, n - 1)}
                >
                  <Minus />
                </button>
                <button
                  type="button"
                  className="icon"
                  aria-label={'Add one to ' + h.name}
                  disabled={hit}
                  onClick={() => update(h, day, n + 1)}
                >
                  <Plus />
                </button>
              </div>
            )}
            {focus && !hit && (
              <button
                type="button"
                className="icon focusBtn"
                aria-label={'Focus on ' + h.name}
                title="Focus timer"
                onClick={() => focus(h)}
              >
                <Timer />
              </button>
            )}
            <button
              type="button"
              className="tick"
              aria-pressed={hit}
              title={hit ? 'Clear check-in' : 'Mark complete'}
              aria-label={(hit ? 'Clear ' : 'Complete ') + h.name}
              onClick={() => update(h, day, hit ? 0 : p.goal)}
            >
              <span>
                {hit && (
                  <>
                    <Check size={18} strokeWidth={3} />
                    <i className="spark" />
                  </>
                )}
              </span>
            </button>
            {onPin && !compact && (
              <button
                type="button"
                className={'icon pinBtn ' + (isPinned ? 'active' : '')}
                aria-pressed={isPinned}
                aria-label={(isPinned ? 'Unpin ' : 'Pin ') + h.name + ' for today'}
                title={isPinned ? 'Unpin for today' : 'Pin for today'}
                onClick={() => onPin(h)}
              >
                <Pin size={16} />
              </button>
            )}
            {edit && (
              <button
                type="button"
                className="icon more"
                aria-label={'Edit ' + h.name}
                onClick={() => edit(h)}
              >
                <MoreHorizontal />
              </button>
            )}
          </>
        )}
      </div>
      {amountOpen && !compact && (
        <form className="direct-amount" onSubmit={commitAmount}>
          <label>
            <span>
              Log amount (max {p.goal.toLocaleString()} {p.unit || 'units'})
            </span>
            <input
              type="number"
              min="0"
              max={p.goal}
              step="1"
              value={draftAmount}
              onChange={(e) => setDraftAmount(e.target.value)}
              aria-label={'Direct amount for ' + h.name}
            />
          </label>
          <button type="submit" className="btn dark small-btn">
            Save
          </button>
          <button type="button" className="btn outline small-btn" onClick={() => setAmountOpen(false)}>
            Cancel
          </button>
        </form>
      )}
      {lightMode && !compact && h.smallest && (
        <div className="smallest-bar">
          <div className="smallest-info">
            <span className="smallest-label">Smallest version:</span> {h.smallest}
          </div>
          <div className="smallest-actions">
            <button
              type="button"
              className={'btn-chip ' + (lightLog?.done ? 'active' : '')}
              aria-pressed={!!lightLog?.done}
              onClick={() => onLightLog?.(h, day, { done: !lightLog?.done })}
            >
              {lightLog?.done ? 'Did smaller step' : 'Log smaller step'}
            </button>
            <button type="button" className="btn-chip" onClick={() => setNoteOpen((v) => !v)}>
              {lightLog?.note ? 'Edit note' : 'Add note'}
            </button>
          </div>
          {noteOpen && (
            <form
              className="smallest-note"
              onSubmit={(e) => {
                e.preventDefault()
                onLightLog?.(h, day, { note: draftNote })
                setNoteOpen(false)
              }}
            >
              <input
                type="text"
                maxLength={200}
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="Note for this smaller step"
                aria-label={'Smaller step note for ' + h.name}
              />
              <button type="submit" className="btn dark small-btn">
                Save note
              </button>
            </form>
          )}
          {!noteOpen && lightLog?.note && <p className="smallest-saved-note">Note: {lightLog.note}</p>}
        </div>
      )}
    </div>
  )
}
export function Heatmap({ data, today, filter = data.habits, open, small = false }) {
  const [point, setPoint] = useState(today)
  const [listMode, setListMode] = useState(false)
  const days = daysTo(today, 77).map((d) => stats(data, d, filter))
  const blanks = (asDate(days[0].day).getDay() + 6) % 7
  const selected = days.find((s) => s.day === point) || days.at(-1)
  const label = (s) =>
    fmt(s.day, { weekday: 'short', month: 'short', day: 'numeric' }) +
    ' · ' +
    (s.total ? s.count + ' of ' + s.total + ' complete' : 'No habits scheduled')
  return (
    <div className={'heat ' + (small ? 'compact' : '')}>
      {!small && (
        <div className="heat-mode">
          <button
            type="button"
            className="btn-chip"
            aria-pressed={listMode}
            onClick={() => setListMode((v) => !v)}
          >
            {listMode ? <LayoutGrid size={14} /> : <List size={14} />}
            {listMode ? 'Grid view' : 'List view'}
          </button>
        </div>
      )}
      {listMode && !small ? (
        <div className="heat-list" role="region" aria-label="77-day activity list">
          {[...days].reverse().map((s) => (
            <button
              type="button"
              key={s.day}
              className={'heat-list-row ' + (s.day === today ? 'now' : '')}
              onClick={() => open?.(s.day)}
            >
              <span>{fmt(s.day, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
              <strong>
                {s.total ? s.count + ' / ' + s.total + ' (' + s.percent + '%)' : 'Rest day'}
              </strong>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="heat-body">
            <div className="weekday" aria-hidden="true">
              {'MTWTFSS'.split('').map((c, i) => (
                <span key={i}>{i % 2 === 0 ? c : ''}</span>
              ))}
            </div>
            <div className="cells" style={{ '--cols': Math.ceil((blanks + 77) / 7) }}>
              {Array.from({ length: blanks }, (_, i) => (
                <span key={i} />
              ))}
              {days.map((s) => (
                <button
                  type="button"
                  key={s.day}
                  className={
                    'tile level' +
                    (!s.total ? 'Rest' : Math.ceil(s.percent / 25)) +
                    (s.day === today ? ' now' : '')
                  }
                  title={label(s)}
                  aria-label={label(s)}
                  onMouseEnter={() => setPoint(s.day)}
                  onFocus={() => setPoint(s.day)}
                  onClick={() => {
                    setPoint(s.day)
                    open?.(s.day)
                  }}
                />
              ))}
            </div>
          </div>
          <div className="between legend">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} className={'tile level' + i} />
            ))}
            <span>More</span>
          </div>
          <p className="heat-label" aria-live="polite">
            {label(selected)}
          </p>
        </>
      )}
    </div>
  )
}
export function Calendar({ today, day, choose }) {
  const monday = plus(day, -((asDate(day).getDay() + 6) % 7))
  return (
    <div className="calendar">
      <button
        className="icon"
        aria-label="Previous week"
        disabled={day < '1900-01-08'}
        onClick={() => choose(plus(day, -7))}
      >
        <ChevronLeft />
      </button>
      {daysTo(plus(monday, 6), 7).map((d, i) => (
        <button
          key={d}
          aria-label={fmt(d, { dateStyle: 'full' })}
          aria-pressed={day === d}
          className={d === today ? 'current' : ''}
          disabled={d > today}
          onClick={() => choose(d)}
        >
          <small>{WEEK[(i + 1) % 7]}</small>
          <b>{asDate(d).getDate()}</b>
        </button>
      ))}
      <button
        className="icon"
        aria-label="Next week"
        disabled={plus(monday, 7) > today}
        onClick={() => choose(plus(day, 7) > today ? today : plus(day, 7))}
      >
        <ChevronRight />
      </button>
    </div>
  )
}
export function Presets({ choose, icon }) {
  return (
    <div className="presets">
      {PRESETS.map((name, i) => (
        <button type="button" key={name} aria-pressed={icon === i} onClick={() => choose(i)}>
          <HabitIcon index={i} />
          <span>{name}</span>
        </button>
      ))}
    </div>
  )
}
