import { WeekSignal } from './Visuals'
import React, { useMemo, useState, useEffect } from 'react'
import {
  ArrowRight,
  CalendarDays,
  BarChart3,
  BookOpen,
  Settings2,
  ListChecks,
  Plus,
  Flame,
  Trophy,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  PenLine,
  RotateCcw,
  Sparkles,
  ArrowUpDown,
  Download,
  Feather,
} from 'lucide-react'
import { Brand, Footer, HabitIcon, Ring, HabitRow, Calendar, Heatmap, Modal } from './ui'
import { Editor, Focus, Settings, RoutineBuilder } from './Editors'
import {
  fmt,
  stats,
  plus,
  at,
  streaks,
  daysTo,
  asDate,
  WEEK,
  MOODS,
  updateValue,
  updateLightLog,
  done,
  weeklyReview,
  renderPersonalText,
  pickEncouragement,
} from './model'
import { renderWeeklySummaryPng } from './summaryPng'

function Insights({ data, today, select, openJournalWithPrompt, theme }) {
  const [picked, setId] = useState('')
  const [pngPreview, setPngPreview] = useState(null)
  const [includeName, setIncludeName] = useState(false)
  const [renderingPng, setRenderingPng] = useState(false)
  const id = data.habits.some((h) => h.id === picked) ? picked : ''
  const filter = data.habits.filter((h) => !id || h.id === id)
  const week = daysTo(today, 7).map((d) => stats(data, d, filter))
  const total = week.reduce((sum, s) => sum + s.total, 0),
    complete = week.reduce((sum, s) => sum + s.count, 0)
  const result = filter.map((h) => ({ h, ...streaks(data, h, today) }))
  const review = useMemo(() => weeklyReview(data, today, filter), [data, today, filter])

  async function buildSummary(withName = includeName) {
    setRenderingPng(true)
    try {
      const url = await renderWeeklySummaryPng({
        review,
        theme,
        includeName: withName,
        name: data.settings.name,
      })
      setPngPreview(url)
    } finally {
      setRenderingPng(false)
    }
  }

  const curRange = `${fmt(review.current.days[0])} – ${fmt(review.current.days[6])}`
  const prevRange = `${fmt(review.previous.days[0])} – ${fmt(review.previous.days[6])}`

  return (
    <>
      <div className="page-title">
        <div>
          <p className="kicker">
            <BarChart3 /> Insights
          </p>
          <h1>
            Your <em>progress.</em>
          </h1>
        </div>
        <select
          className="filter"
          aria-label="Filter habits"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          <option value="">All habits</option>
          {data.habits.map((h) => (
            <option value={h.id} key={h.id}>
              {h.name}
            </option>
          ))}
        </select>
      </div>
      <div className="insights">
        <div className="paper chart">
          <div className="between">
            <h2>Last 7 days</h2>
            <strong>{total ? Math.round((complete / total) * 100) + '%' : '—'}</strong>
          </div>
          <p>
            {total
              ? complete + ' of ' + total + ' scheduled check-ins complete'
              : 'Nothing scheduled this week'}
          </p>
          <div className="bars">
            {week.map((s) => (
              <button
                key={s.day}
                aria-label={s.day + ' ' + s.count + ' of ' + s.total}
                onClick={() => select(s.day)}
              >
                <span>{s.total ? s.count + '/' + s.total : '–'}</span>
                <div>
                  <i style={{ height: s.percent + '%' }} />
                </div>
                {WEEK[asDate(s.day).getDay()]}
              </button>
            ))}
          </div>
        </div>
        <div className="paper chart activity">
          <div className="between">
            <h2>Activity</h2>
            <span className="soft-label">Last 77 days</span>
          </div>
          <Heatmap data={data} today={today} filter={filter} open={select} />
        </div>
        <div className="paper review-card">
          <div className="between">
            <div>
              <h2>Weekly review</h2>
              <p>
                {curRange} compared with {prevRange}
              </p>
            </div>
            <button
              type="button"
              className="btn outline small-btn"
              disabled={renderingPng}
              onClick={() => buildSummary(includeName)}
            >
              <Download size={15} /> {renderingPng ? 'Preparing…' : 'Summary PNG'}
            </button>
          </div>
          <div className="review-grid">
            <div className="review-stat">
              <small>Last 7 completed days ({curRange})</small>
              <strong>
                {review.current.total
                  ? `${review.current.complete} of ${review.current.total} (${review.current.percent}%)`
                  : 'No scheduled check-ins'}
              </strong>
            </div>
            <div className="review-stat">
              <small>Previous 7 days ({prevRange})</small>
              <strong>
                {review.hasPreviousHistory
                  ? `${review.previous.complete} of ${review.previous.total} (${review.previous.percent}%)`
                  : 'History too short'}
              </strong>
            </div>
            <div className="review-stat">
              <small>Week-over-week change</small>
              <strong>
                {review.hasPreviousHistory && review.deltaPp !== null
                  ? `${review.deltaPp > 0 ? '+' : ''}${review.deltaPp} percentage points`
                  : review.current.total
                    ? 'Comparison available after 14 days of scheduled history'
                    : 'Schedule a habit to begin'}
              </strong>
            </div>
            <div className="review-stat">
              <small>Most consistent (last 4 weeks)</small>
              <strong>
                {review.bestWeekdays.length === 0
                  ? 'No scheduled check-ins yet'
                  : review.bestWeekdays.length === 1
                    ? `${review.byWeekday[review.bestWeekdays[0]].name} (${review.bestRate}%)`
                    : `Tied: ${review.bestWeekdays.map((w) => review.byWeekday[w].name).join(', ')} (${review.bestRate}%)`}
              </strong>
            </div>
          </div>
          <div className="review-prompt between">
            <span>{review.prompt}</span>
            <button
              type="button"
              className="inline"
              onClick={() => openJournalWithPrompt(review.prompt)}
            >
              Reflect in Journal <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
        <div className="paper records">
          <h2>Streaks</h2>
          <p>Only scheduled days count. Today stays open until midnight.</p>
          {!result.length ? (
            <p>Add a habit in Today to begin.</p>
          ) : (
            <>
              <div className="record head">
                <span>Habit</span>
                <span>Current</span>
                <span>Best</span>
              </div>
              {result.map(({ h, current, best }) => (
                <div className="record" key={h.id}>
                  <strong>
                    <HabitIcon index={h.icon} />
                    <span>{h.name}</span>
                  </strong>
                  <span>{current}</span>
                  <span>{best}</span>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
      {pngPreview && (
        <Modal title="Weekly summary image (1080 × 1350)" close={() => setPngPreview(null)}>
          <div className="png-preview-box">
            <label className="checkline">
              <input
                type="checkbox"
                checked={includeName}
                onChange={(e) => {
                  const next = e.target.checked
                  setIncludeName(next)
                  buildSummary(next)
                }}
              />{' '}
              Include my display name (habit titles &amp; journal notes stay private)
            </label>
            <img
              src={pngPreview}
              alt="Weekly summary 1080 by 1350 preview"
              className="png-preview-img"
            />
            <div className="actions">
              <button type="button" className="btn outline" onClick={() => setPngPreview(null)}>
                Close
              </button>
              <a className="btn dark" href={pngPreview} download={`habitnest-weekly-${today}.png`}>
                <Download size={16} /> Download PNG
              </a>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
function Journal({
  data,
  commit,
  day,
  choose,
  today,
  promptDraft,
  clearPromptDraft,
  onDirtyChange,
  pendingNav,
  clearPendingNav,
}) {
  const item = data.journal[day] || { mood: '', text: '' }
  const [mood, setMood] = useState(item.mood),
    [text, write] = useState(item.text || (promptDraft ? promptDraft + '\n' : ''))
  const [pendingDay, setPendingDay] = useState(null)

  useEffect(() => {
    setMood(item.mood)
    write(item.text || (promptDraft ? promptDraft + '\n' : ''))
    if (promptDraft) clearPromptDraft?.()
  }, [day, item.mood, item.text])

  const dirty = item.mood !== mood || item.text !== text
  useEffect(() => {
    onDirtyChange?.(dirty)
    return () => onDirtyChange?.(false)
  }, [dirty])

  const save = () => {
    const journal = { ...data.journal }
    if (!mood && !text.trim()) delete journal[day]
    else journal[day] = { text, mood }
    commit({ ...data, journal }, 'Reflection saved')
  }

  const requestDate = (nextDay) => {
    if (nextDay === day) return
    if (dirty) setPendingDay(nextDay)
    else choose(nextDay)
  }

  const other = Object.keys(data.journal)
    .filter((d) => d !== day)
    .sort()
    .reverse()
  return (
    <>
      <div className="page-title">
        <div>
          <p className="kicker">
            <PenLine /> Journal
          </p>
          <h1>
            Daily <em>reflection.</em>
          </h1>
        </div>
        {dirty && (
          <span className="unsaved-pill" role="status">
            Unsaved changes
          </span>
        )}
      </div>
      <div className="journal">
        <div className="paper">
          <div className="between date-nav">
            <button
              className="icon"
              disabled={day <= '1900-01-01'}
              aria-label="Previous day"
              onClick={() => requestDate(plus(day, -1))}
            >
              <ChevronLeft />
            </button>
            <h2>{fmt(day, { month: 'long', day: 'numeric', year: 'numeric' })}</h2>
            <button
              className="icon"
              disabled={day >= today}
              aria-label="Next day"
              onClick={() => requestDate(plus(day, 1))}
            >
              <ChevronRight />
            </button>
          </div>
          <h3>{day === today ? 'How did today feel?' : 'How did this day feel?'}</h3>
          <div className="moods">
            {MOODS.map((m, i) => (
              <button key={m} aria-pressed={mood === m} onClick={() => setMood(mood === m ? '' : m)}>
                <svg viewBox="0 0 40 40">
                  <circle
                    cx="20"
                    cy="20"
                    r="18"
                    fill={['#cac5ed', '#b7d7e2', '#ffe6ad', '#d4e49c', '#ffb390'][i]}
                  />
                  <circle cx="14" cy="16" r="1.8" />
                  <circle cx="26" cy="16" r="1.8" />
                  <path
                    d={'M13 25Q20 ' + (17 + i * 4) + ' 27 25'}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                {m}
              </button>
            ))}
          </div>
          <label>
            A note to yourself
            <textarea
              value={text}
              onChange={(e) => write(e.target.value)}
              maxLength="4000"
              placeholder="What made a habit feel easier today?"
            />
          </label>
          <div className="between">
            <small>
              {text.length} / 4000{dirty ? ' · Unsaved draft' : ''}
            </small>
            <button className="btn dark" onClick={save} disabled={!dirty}>
              Save reflection
            </button>
          </div>
        </div>
        <div className="paper history">
          <div className="history-graphic">
            <div className="between">
              <h2>Mood history</h2>
              <span className="soft-label">Last 7 days</span>
            </div>
            <div className="moodBars">
              {daysTo(today, 7).map((d) => {
                const m = data.journal[d]?.mood,
                  i = MOODS.indexOf(m)
                return (
                  <button
                    key={d}
                    onClick={() => requestDate(d)}
                    title={fmt(d) + ' · ' + (m || 'No entry')}
                    aria-label={fmt(d) + ' ' + (m || 'No entry')}
                  >
                    <span>
                      <i style={{ height: (i + 1) * 20 + '%' }} />
                    </span>
                    {WEEK[asDate(d).getDay()][0]}
                  </button>
                )
              })}
            </div>
          </div>
          <h2>Other entries</h2>
          {!other.length && <p>Past reflections will appear here.</p>}
          {other.map((d) => (
            <button key={d} onClick={() => requestDate(d)}>
              <strong>
                {fmt(d, { dateStyle: 'medium' })} · {data.journal[d].mood}
              </strong>
              <span>{data.journal[d].text}</span>
            </button>
          ))}
        </div>
      </div>
      {(pendingDay || pendingNav) && (
        <Modal
          title="Save your reflection?"
          close={() => {
            setPendingDay(null)
            clearPendingNav?.()
          }}
        >
          <p>You have unsaved changes in your journal for {fmt(day)}.</p>
          <div className="actions wrap-actions">
            <button
              type="button"
              className="btn outline"
              onClick={() => {
                setPendingDay(null)
                clearPendingNav?.()
              }}
            >
              Return to draft
            </button>
            <button
              type="button"
              className="btn outline"
              onClick={() => {
                const nextD = pendingDay
                const navAction = pendingNav
                setPendingDay(null)
                clearPendingNav?.()
                if (nextD) choose(nextD)
                else if (navAction) navAction()
              }}
            >
              Discard changes
            </button>
            <button
              type="button"
              className="btn dark"
              onClick={() => {
                save()
                const nextD = pendingDay
                const navAction = pendingNav
                setPendingDay(null)
                clearPendingNav?.()
                if (nextD) choose(nextD)
                else if (navAction) navAction()
              }}
            >
              Save &amp; continue
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
export default function Tracker({ data, commit, route, demo, today, greeting, resetDemo }) {
  const base = demo ? '#demo/' : '#'
  const tab = route === 'new' ? 'today' : route
  const [selected, choose] = useState(null)
  const [journalDirty, setJournalDirty] = useState(false)
  const day = selected && (selected <= today || journalDirty) ? selected : today
  const [modal, show] = useState(null)
  const [view, filter] = useState('All')
  const [lightMode, setLightMode] = useState(false)
  const [reorderMode, setReorderMode] = useState(false)
  const [promptDraft, setPromptDraft] = useState('')
  const [pendingNav, setPendingNav] = useState(null)

  useEffect(() => {
    show(route === 'new' ? { type: 'edit' } : null)
    filter('All')
    setReorderMode(false)
  }, [route])

  const close = () => {
    show(null)
    if (route === 'new') location.hash = base + 'today'
  }
  const select = (d) => {
    choose(d === today ? null : d)
    location.hash = base + 'today'
    filter('All')
  }
  const stat = stats(data, day)
  const update = (h, d, v) =>
    commit(
      updateValue(data, h, d, v),
      v >= at(h, d).goal ? 'Checked in!' : v === 0 ? 'Check-in cleared' : 'Progress updated',
    )
  const onLightLog = (h, d, patch) => {
    commit(updateLightLog(data, h, d, patch), patch.done ? 'Smaller step logged' : 'Note saved')
  }
  const togglePin = (h) => {
    const isSame = data.pinned?.day === day && data.pinned?.id === h.id
    commit(
      { ...data, pinned: isSame ? null : { day, id: h.id } },
      isSame ? 'Unpinned for today' : `Pinned ${h.name} for today`,
    )
  }
  const moveHabit = (h, delta) => {
    const idx = data.habits.findIndex((x) => x.id === h.id)
    const target = idx + delta
    if (idx < 0 || target < 0 || target >= data.habits.length) return
    const next = [...data.habits]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    commit({ ...data, habits: next }, 'Order updated')
  }
  const add = () => {
    choose(null)
    filter('All')
    show({ type: 'edit' })
  }
  const edit = (h) => show({ type: 'edit', h })
  const now = day === today
  const active = data.habits.filter((h) => at(h, today)?.days.length)
  const unscheduled = data.habits.filter((h) => !stat.list.includes(h) && at(h, today)?.days.length)
  const pinnedId = data.pinned?.day === day ? data.pinned.id : null
  const orderedDue = useMemo(() => {
    if (!pinnedId) return stat.list
    const pinIdx = stat.list.findIndex((h) => h.id === pinnedId)
    if (pinIdx <= 0) return stat.list
    return [stat.list[pinIdx], ...stat.list.slice(0, pinIdx), ...stat.list.slice(pinIdx + 1)]
  }, [stat.list, pinnedId])
  const list =
    view === 'All' ? orderedDue : orderedDue.filter((h) => done(data, h, day) === (view === 'Done'))
  const hasSmallest = orderedDue.some((h) => !!h.smallest)
  const runs = useMemo(() => data.habits.map((h) => streaks(data, h, day)), [data, day])
  const best = runs.reduce((n, s) => Math.max(n, s.best), 0)
  const streak = runs.reduce(
    (n, s, i) => (at(data.habits[i], day)?.days.length ? Math.max(n, s.current) : n),
    0,
  )
  const finished = stat.total > 0 && stat.count === stat.total
  const title = now ? greeting : fmt(day, { weekday: 'long' })
  const welcomeLine = renderPersonalText(data.settings.mantra || 'One small step at a time.', {
    name: data.settings.name,
    done: stat.count,
    total: stat.total,
  })
  const encouragementLine = pickEncouragement(data.settings, today, {
    name: data.settings.name,
    done: stat.count,
    total: stat.total,
  })
  return (
    <>
      {demo && (
        <div className="demo-bar">
          <span>Demo • Sample data</span>
          <button
            onClick={() => {
              choose(null)
              resetDemo()
            }}
          >
            <RotateCcw /> Reset
          </button>
          <a href="#today">
            My tracker <ArrowUpRight />
          </a>
        </div>
      )}
      <header className="wrap header app-head">
        <Brand />
        <nav aria-label="Tracker">
          {[
            ['today', 'Today', CalendarDays],
            ['insights', 'Insights', BarChart3],
            ['journal', 'Journal', BookOpen],
          ].map(([key, text, Icon]) => (
            <a
              key={key}
              href={base + key}
              aria-current={tab === key ? 'page' : undefined}
              onClick={(e) => {
                if (tab === 'journal' && key !== 'journal' && journalDirty) {
                  e.preventDefault()
                  setPendingNav(() => () => {
                    if (key === 'today') {
                      choose(null)
                      filter('All')
                    }
                    location.hash = base + key
                  })
                  return
                }
                if (key === 'today') {
                  choose(null)
                  filter('All')
                }
              }}
            >
              <Icon size={17} />
              {text}
            </a>
          ))}
        </nav>
        <div className="actions">
          <button className="icon" aria-label="Settings" onClick={() => show({ type: 'settings' })}>
            <Settings2 />
          </button>
          <button className="btn dark" onClick={add}>
            <Plus size={18} /> New habit
          </button>
        </div>
      </header>
      <main className="wrap workspace">
        {tab === 'today' ? (
          <>
            <div className="page-title">
              <div>
                <p className="kicker">
                  <CalendarDays />
                  {fmt(day, { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
                <h1>
                  {title}
                  {now && data.settings.name.trim() ? (
                    <>
                      , <em>{data.settings.name.trim()}.</em>
                    </>
                  ) : (
                    '.'
                  )}
                </h1>
                <p>
                  {now ? (
                    <>
                      {welcomeLine}
                      {encouragementLine && (
                        <span className="encourage-line"> · {encouragementLine}</span>
                      )}
                    </>
                  ) : (
                    <button className="inline" onClick={() => choose(null)}>
                      Back to today <ArrowRight />
                    </button>
                  )}
                </p>
              </div>
              {data.habits.length > 0 && <WeekSignal {...{ data, day, finished }} onSelect={select} />}
            </div>
            {data.habits.length === 0 ? (
              <section className="paper empty">
                <div className="ready-icon">
                  <ListChecks size={42} />
                </div>
                <h2>What would you like to do more often?</h2>
                <p>
                  Start with a small goal like “Read 10 pages every night”, or pick a starter routine.
                </p>
                <div className="actions empty-actions">
                  <button className="btn accent" onClick={add}>
                    Add my first habit <Plus />
                  </button>
                  <button className="btn outline" onClick={() => show({ type: 'routine' })}>
                    <Sparkles size={16} /> Build a routine
                  </button>
                </div>
              </section>
            ) : (
              <div className="board">
                <div className="paper list">
                  <Calendar
                    today={today}
                    day={day}
                    choose={(d) => {
                      filter('All')
                      choose(d === today ? null : d)
                    }}
                  />
                  <div className="compact-progress" role="status">
                    <b>
                      {finished
                        ? 'All done!'
                        : stat.total
                          ? stat.count + ' of ' + stat.total + ' complete'
                          : 'Rest day'}
                    </b>
                    <div>
                      <span style={{ width: stat.percent + '%' }} />
                    </div>
                  </div>
                  <div className="between list-title">
                    <h2>{now ? 'Today’s habits' : fmt(day)}</h2>
                    <div className="list-controls">
                      {now && hasSmallest && (
                        <button
                          type="button"
                          className={'btn-chip ' + (lightMode ? 'active' : '')}
                          aria-pressed={lightMode}
                          onClick={() => setLightMode((v) => !v)}
                        >
                          <Feather size={14} /> Lighter day
                        </button>
                      )}
                      {now && orderedDue.length > 1 && (
                        <button
                          type="button"
                          className={'btn-chip ' + (reorderMode ? 'active' : '')}
                          aria-pressed={reorderMode}
                          onClick={() => setReorderMode((v) => !v)}
                        >
                          <ArrowUpDown size={14} /> {reorderMode ? 'Done' : 'Reorder'}
                        </button>
                      )}
                      <div className="tabs">
                        {['All', 'To do', 'Done'].map((t) => (
                          <button key={t} onClick={() => filter(t)} aria-pressed={view === t}>
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  {list.map((h) => {
                    const idx = data.habits.findIndex((x) => x.id === h.id)
                    return (
                      <HabitRow
                        key={h.id}
                        h={h}
                        data={data}
                        day={day}
                        update={update}
                        edit={now ? edit : null}
                        focus={now ? (item) => show({ type: 'focus', h: item }) : null}
                        lightMode={now && lightMode}
                        onLightLog={onLightLog}
                        isPinned={pinnedId === h.id}
                        onPin={now ? togglePin : null}
                        reorderMode={now && reorderMode}
                        canMoveUp={idx > 0}
                        canMoveDown={idx >= 0 && idx < data.habits.length - 1}
                        onMoveUp={() => moveHabit(h, -1)}
                        onMoveDown={() => moveHabit(h, 1)}
                      />
                    )
                  })}
                  {!list.length && (
                    <p className="none">
                      {!stat.total
                        ? 'Nothing scheduled for this day.'
                        : view === 'To do'
                          ? 'Everything’s checked off.'
                          : 'Your check-ins will appear here.'}
                    </p>
                  )}
                  {now && (
                    <div className="actions add-row">
                      <button onClick={add} className="inline add">
                        <Plus size={18} /> Add a habit
                      </button>
                      <button onClick={() => show({ type: 'routine' })} className="inline add">
                        <Sparkles size={16} /> Build a routine
                      </button>
                    </div>
                  )}
                  {now && !!unscheduled.length && (
                    <details>
                      <summary>
                        Scheduled on other days ({unscheduled.length}) <Plus />
                      </summary>
                      {unscheduled.map((h) => (
                        <button key={h.id} className="between off" onClick={() => edit(h)}>
                          {h.name}
                          <PenLine size={18} />
                        </button>
                      ))}
                    </details>
                  )}
                  {now && !active.length && (
                    <button className="inline" onClick={() => show({ type: 'settings' })}>
                      Resume a paused habit <ArrowRight />
                    </button>
                  )}
                </div>
                <aside>
                  <div className="paper summary">
                    <div className="actions">
                      <Ring stat={stat} />
                      <div>
                        <p className="kicker">Daily progress</p>
                        <h2>{stat.total ? stat.count + ' of ' + stat.total : 'Rest day'}</h2>
                        <p>
                          {!stat.total
                            ? 'Enjoy the break.'
                            : stat.total === stat.count
                              ? 'You did it!'
                              : 'habits complete'}
                        </p>
                      </div>
                    </div>
                    <div className="runs">
                      <div>
                        <span>
                          <Flame /> Longest active
                        </span>
                        <strong>{streak}</strong>
                      </div>
                      <div>
                        <span>
                          <Trophy /> Best streak
                        </span>
                        <strong>{best}</strong>
                      </div>
                    </div>
                  </div>
                  <div className="paper history-card">
                    <div className="between">
                      <h2>Activity</h2>
                      <a className="inline" href={base + 'insights'}>
                        Insights <ArrowUpRight size={16} />
                      </a>
                    </div>
                    <Heatmap data={data} today={today} open={select} small />
                  </div>
                </aside>
              </div>
            )}
          </>
        ) : tab === 'insights' ? (
          <Insights
            data={data}
            today={today}
            select={select}
            theme={data.settings.theme}
            openJournalWithPrompt={(p) => {
              setPromptDraft(p)
              choose(null)
              location.hash = base + 'journal'
            }}
          />
        ) : (
          <Journal
            data={data}
            day={day}
            today={today}
            choose={choose}
            commit={commit}
            promptDraft={promptDraft}
            clearPromptDraft={() => setPromptDraft('')}
            onDirtyChange={(dirty) => {
              if (dirty) choose(day)
              setJournalDirty(dirty)
            }}
            pendingNav={pendingNav}
            clearPendingNav={() => setPendingNav(null)}
          />
        )}
      </main>
      <Footer />
      {modal?.type === 'edit' && (
        <Editor
          h={modal.h}
          {...{ data, today, close }}
          commit={(next, msg) => {
            commit(next, msg)
            if (!modal.h && tab !== 'today') location.hash = base + 'today'
          }}
        />
      )}
      {modal?.type === 'routine' && (
        <RoutineBuilder
          {...{ data, today, close }}
          commit={(next, msg) => {
            commit(next, msg)
            if (tab !== 'today') location.hash = base + 'today'
          }}
        />
      )}
      {modal?.type === 'settings' && <Settings {...{ data, commit, close, today, demo }} />}
      {modal?.type === 'focus' && (
        <Focus h={modal.h} data={data} {...{ today, close }} finish={update} />
      )}
    </>
  )
}
