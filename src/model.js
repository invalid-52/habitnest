// A day is a local calendar date. Never parse a date-only string as a UTC timestamp.
export const KEY = 'habitnest.v2'
export const LEGACY = 'habits-tracker-data'
export const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const WEEK_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const DAILY = [1, 2, 3, 4, 5, 6, 0]
export const DEFAULT_ENCOURAGEMENTS = [
  'Small check-ins add up, {name}.',
  '{done} of {total} done — keep the pace gentle.',
  'Showing up for one minute still counts.',
  'Consistency grows from what feels repeatable.',
  'Pick the smallest step when energy is low.',
]
export const THEMES = ['Daylight', 'Meadow', 'Blossom', 'Midnight']
export const PRESETS = [
  'Exercise',
  'Read',
  'Meditate',
  'Drink Water',
  'Sleep Early',
  'Journal',
  'Code',
  'Learn',
  'Walk',
  'Eat Healthy',
  'Stretch',
  'Practice Music',
  'Create Art',
  'Clean',
  'Deep Focus',
  'Other',
]
export const MOODS = ['Drained', 'Low', 'Okay', 'Good', 'Great']
const pad = (v) => String(v).padStart(2, '0')
export function dateKey(d = new Date()) {
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
}
export function localClock(now = new Date()) {
  const hour = now.getHours()
  return {
    today: dateKey(now),
    greeting: hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening',
  }
}
export const asDate = (day) => new Date(day + 'T12:00:00')
export function plus(day, offset) {
  const d = asDate(day)
  d.setDate(d.getDate() + offset)
  return dateKey(d)
}
export const daysTo = (day, n) => Array.from({ length: n }, (_, i) => plus(day, i - n + 1))
export const fmt = (day, options = { month: 'short', day: 'numeric' }) =>
  asDate(day).toLocaleDateString('en-US', options)
export const uid = () =>
  globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)
export const fresh = () => ({
  version: 2,
  habits: [],
  entries: {},
  journal: {},
  settings: { name: '', mantra: '', theme: THEMES[0], motion: true },
})
export const plan = (from, changes = {}) => ({
  from,
  days: DAILY,
  goal: 1,
  unit: '',
  time: 'Anytime',
  ...changes,
})
export const at = (habit, day) => habit.plans.findLast((p) => p.from <= day)
export function due(habit, day) {
  return !!at(habit, day)?.days.includes(asDate(day).getDay())
}
export const value = (data, id, day) => data.entries[day]?.[id] || 0
export const done = (data, h, day) => due(h, day) && value(data, h.id, day) >= at(h, day).goal
export function stats(data, day, habits = data.habits) {
  const list = habits.filter((h) => due(h, day))
  const count = list.filter((h) => done(data, h, day)).length
  return {
    day,
    list,
    count,
    total: list.length,
    percent: list.length ? Math.round((100 * count) / list.length) : 0,
  }
}
export function updateValue(data, h, day, v) {
  if (!due(h, day)) return data
  const entries = { ...data.entries }
  const row = { ...entries[day] }
  const next = Math.min(at(h, day).goal, Math.max(0, Math.trunc(v)))
  if (next) row[h.id] = next
  else delete row[h.id]
  if (Object.keys(row).length) entries[day] = row
  else delete entries[day]
  return { ...data, entries }
}
// An unfinished current day remains open. Off-days and pauses do not break a run.
export function streaks(data, h, today) {
  let best = 0,
    current = 0
  const dates = Object.keys(data.entries)
    .filter((day) => day <= today && done(data, h, day))
    .sort()
  if (!dates.length) return { best, current }
  const set = new Set(dates)
  for (let d = dates[0]; d <= today; d = plus(d, 1)) {
    if (set.has(d)) current++
    else if (d !== today && due(h, d)) current = 0
    best = Math.max(best, current)
  }
  return { best, current }
}
export function reschedule(h, p) {
  return { ...h, plans: [...h.plans.filter((x) => x.from < p.from), p] }
}
export function remove(data, id) {
  const entries = {}
  for (const [day, row] of Object.entries(data.entries)) {
    const copy = { ...row }
    delete copy[id]
    if (Object.keys(copy).length) entries[day] = copy
  }
  let lightLogs = data.lightLogs
  if (lightLogs) {
    lightLogs = {}
    for (const [day, row] of Object.entries(data.lightLogs)) {
      const copy = { ...row }
      delete copy[id]
      if (Object.keys(copy).length) lightLogs[day] = copy
    }
  }
  const pinned = data.pinned?.id === id ? null : data.pinned
  return {
    ...data,
    habits: data.habits.filter((h) => h.id !== id),
    entries,
    ...(lightLogs ? { lightLogs } : {}),
    ...(pinned !== undefined ? { pinned } : {}),
  }
}
export function iconFor(text) {
  const patterns = [
    /exercise|gym|workout|run|lift/i,
    /read|book|page/i,
    /meditat|breathe|mindful/i,
    /drink|water|hydrat|glass/i,
    /sleep|bed/i,
    /journal|write|diary/i,
    /code|program|leetcode/i,
    /study|learn|revise|lesson/i,
    /walk|steps/i,
    /salad|eat|fruit|food/i,
    /stretch|yoga/i,
    /music|guitar|piano|sing/i,
    /art|paint|draw/i,
    /clean|tidy/i,
    /focus|deep work/i,
  ]
  const i = patterns.findIndex((p) => p.test(text))
  return i === -1 ? 15 : i
}
const DAY_INDEX = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 }
const CUE_RE =
  /\b(?:after\s+(?:dinner|breakfast|lunch|coffee|tea|class|classes|work|school|waking\s+up)|before\s+(?:bed|sleep|dinner|breakfast|lunch|work|class)|over\s+(?:coffee|tea|breakfast)|when\s+i\s+wake\s+up|at\s+(?:lunch|dinner|breakfast))\b/i
const DAY_TOKEN =
  '(?:mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)'
const RANGE_RE = new RegExp(
  `\\b(?:on\\s+|every\\s+|from\\s+)?(${DAY_TOKEN})\\s*(?:[-–—]|to|through|thru)\\s*(${DAY_TOKEN})\\b`,
  'i',
)
const WEEK_RE = new RegExp(`\\b${DAY_TOKEN}s?\\b`, 'gi')

export function parseWords(input) {
  let name = input.trim().replace(/[.,!]+$/, '')
  let time = 'Anytime',
    goal = 1,
    unit = '',
    days = DAILY,
    cue = ''

  const cueMatch = name.match(CUE_RE)
  if (cueMatch) {
    cue = cueMatch[0].toLowerCase()
    if (/dinner|bed|sleep/i.test(cue)) time = 'Evening'
    else if (/breakfast|coffee|tea|wake\s+up/i.test(cue)) time = 'Morning'
    else if (/lunch/i.test(cue)) time = 'Afternoon'
    name = name.replace(cueMatch[0], ' ')
  }

  const when = name.match(/\b(morning|afternoon|evening|night)s?\b/i)
  if (when) {
    time = /morning/i.test(when[1]) ? 'Morning' : /afternoon/i.test(when[1]) ? 'Afternoon' : 'Evening'
    name = name.replace(
      /(?:\b(?:every|each|in the|at|this)\s+)?\b(?:morning|afternoon|evening|night)s?\b/i,
      ' ',
    )
  }

  const rangeMatch = name.match(RANGE_RE)
  if (rangeMatch) {
    const start = DAY_INDEX[rangeMatch[1].slice(0, 3).toLowerCase()]
    const end = DAY_INDEX[rangeMatch[2].slice(0, 3).toLowerCase()]
    const list = []
    let cur = start
    for (let k = 0; k < 7; k++) {
      list.push(cur)
      if (cur === end) break
      cur = (cur + 1) % 7
    }
    days = list
    name = name.replace(rangeMatch[0], ' ')
  } else {
    const week = name.match(WEEK_RE)
    if (week) {
      days = [...new Set(week.map((t) => DAY_INDEX[t.slice(0, 3).toLowerCase()]))]
      name = name.replace(
        /\b(?:on |every )?(?:mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)s?\b(?:,?\s*(?:and\s+)?)?/gi,
        ' ',
      )
    } else if (/\bweekdays?\b/i.test(name)) days = [1, 2, 3, 4, 5]
    else if (/\bweekends?\b/i.test(name)) days = [6, 0]
  }
  name = name.replace(/\b(?:(?:on |every )?week(?:days?|ends?)|every day|daily|a day|per day)\b/gi, ' ')
  const qty = name.match(
    /\b(\d{1,5})\s*(pages?|min(?:ute)?s?|km|steps?|glasses|cups?|times?|ml|sets?|reps?|hours?|words?|problems?|sessions?)\b/i,
  )
  if (qty && Number(qty[1]) > 0) {
    goal = Number(qty[1])
    unit = /^min/i.test(qty[2]) ? 'min' : qty[2].toLowerCase()
    const keepUnitNoun = /^problems?$/i.test(qty[2])
    name = name
      .replace(qty[0], keepUnitNoun ? ' ' + qty[2].toLowerCase() : ' ')
      .replace(/\b(?:for|of)\b/g, ' ')
  }
  name = name
    .replace(/\s*,\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[,.\-–— ]+|[,.\-–— ]+$/g, '')
  if (!name) name = input.trim()
  return { name, icon: iconFor(input), time, goal, unit, days, ...(cue ? { cue } : {}) }
}
export function makeHabit(words, day, id = uid()) {
  const { name, icon, cue, ...schedule } = parseWords(words)
  return { id, name, icon, ...(cue ? { cue } : {}), plans: [plan(day, schedule)] }
}

const validDate = (d) =>
  typeof d === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  d >= '1900-01-01' &&
  d < '2200' &&
  dateKey(asDate(d)) === d
const object = (v) => v && typeof v === 'object' && !Array.isArray(v)
const validId = (v) => typeof v === 'string' && /^[\w-]{1,120}$/.test(v) && !(v in Object.prototype)
const str = (v, len = 140) => typeof v === 'string' && v.length <= len
const validValue = (v) => Number.isInteger(v) && v > 0 && v <= 99999
function check(ok) {
  if (!ok) throw new Error('This file is not a valid habitnest backup. Your current data is unchanged.')
}
export function validate(data) {
  check(
    object(data) &&
      data.version === 2 &&
      Array.isArray(data.habits) &&
      object(data.entries) &&
      object(data.journal) &&
      object(data.settings),
  )
  const s = data.settings
  check(
    str(s.name, 60) &&
      str(s.mantra, 160) &&
      THEMES.includes(s.theme) &&
      typeof s.motion === 'boolean' &&
      (s.encouragementEnabled === undefined || typeof s.encouragementEnabled === 'boolean') &&
      (s.encouragements === undefined ||
        (Array.isArray(s.encouragements) &&
          s.encouragements.length <= 30 &&
          s.encouragements.every((line) => str(line, 160)))),
  )
  const ids = new Set()
  for (const h of data.habits) {
    check(
      object(h) &&
        validId(h.id) &&
        !ids.has(h.id) &&
        str(h.name, 500) &&
        h.name.trim() &&
        (h.cue === undefined || str(h.cue, 120)) &&
        (h.smallest === undefined || str(h.smallest, 120)) &&
        Number.isInteger(h.icon) &&
        h.icon >= 0 &&
        h.icon < 16 &&
        Array.isArray(h.plans) &&
        h.plans.length,
    )
    ids.add(h.id)
    let last = ''
    for (const p of h.plans) {
      check(
        object(p) &&
          validDate(p.from) &&
          p.from > last &&
          Array.isArray(p.days) &&
          p.days.every((n) => DAILY.includes(n)) &&
          new Set(p.days).size === p.days.length &&
          validValue(p.goal) &&
          str(p.unit, 30) &&
          ['Anytime', 'Morning', 'Afternoon', 'Evening'].includes(p.time),
      )
      last = p.from
    }
    check(
      h.resumeDays === undefined ||
        (Array.isArray(h.resumeDays) &&
          h.resumeDays.length &&
          h.resumeDays.every((n) => DAILY.includes(n)) &&
          new Set(h.resumeDays).size === h.resumeDays.length),
    )
  }
  for (const [day, row] of Object.entries(data.entries)) {
    check(validDate(day) && object(row))
    for (const [id, n] of Object.entries(row)) check(ids.has(id) && validValue(n))
  }
  for (const [day, entry] of Object.entries(data.journal)) {
    check(
      validDate(day) &&
        object(entry) &&
        str(entry.text, 4000) &&
        (!entry.mood || MOODS.includes(entry.mood)) &&
        typeof entry.mood === 'string',
    )
  }
  if (data.lightLogs !== undefined) {
    check(object(data.lightLogs))
    for (const [day, row] of Object.entries(data.lightLogs)) {
      check(validDate(day) && object(row))
      for (const [id, item] of Object.entries(row)) {
        check(
          ids.has(id) &&
            object(item) &&
            (item.done === undefined || typeof item.done === 'boolean') &&
            (item.note === undefined || str(item.note, 200)),
        )
      }
    }
  }
  if (data.pinned !== undefined && data.pinned !== null) {
    check(object(data.pinned) && validDate(data.pinned.day) && ids.has(data.pinned.id))
  }
  return data
}
export function decode(text, today = dateKey()) {
  const raw = JSON.parse(text)
  if (raw?.version === 2) return validate(raw)
  check(object(raw) && Array.isArray(raw.habits) && object(raw.completions) && raw.version === undefined)
  const data = fresh()
  const first = new Map()
  for (const [day, ids] of Object.entries(raw.completions)) {
    check(validDate(day) && Array.isArray(ids))
    for (const id of ids) {
      check(validId(id))
      if (!first.has(id) || first.get(id) > day) first.set(id, day)
      ;(data.entries[day] ??= {})[id] = 1
    }
  }
  for (const h of raw.habits) {
    check(object(h) && validId(h.id) && str(h.name, 500) && h.name.trim())
    const created = h.createdAt ? dateKey(new Date(h.createdAt)) : today
    const from = [first.get(h.id), validDate(created) ? created : today, today].filter(Boolean).sort()[0]
    const icon = [
      '🏃',
      '📚',
      '🧘',
      '💧',
      '😴',
      '✍️',
      '💻',
      '🎓',
      '🚶',
      '🥗',
      '🤸',
      '🎵',
      '🎨',
      '🧹',
      '🎯',
      '⭐',
    ].indexOf(h.icon)
    data.habits.push({
      id: h.id,
      name: h.name,
      icon: icon < 0 ? iconFor(h.name) : icon,
      plans: [plan(from)],
    })
  }
  return validate(data)
}
export function readLocal(storage) {
  const saved = storage.getItem(KEY) ?? storage.getItem(LEGACY)
  return saved === null ? fresh() : decode(saved)
}
export function demoData(today) {
  const data = fresh()
  data.settings.name = 'Maya'
  data.settings.mantra = 'Make a little room for what matters.'
  data.habits = [
    'Morning walk',
    'Read 10 pages',
    'Drink 8 glasses of water',
    'Deep focus 25 min',
    'Evening journal',
  ].map((word, i) => makeHabit(word, plus(today, -86), 'sample-' + i))
  data.habits[0].name = 'Morning walk'
  data.habits[2].name = 'Drink water'
  data.habits[4].name = 'Evening journal'
  for (let i = 86; i >= 0; i--) {
    const day = plus(today, -i)
    data.entries[day] = {}
    data.habits.forEach((h, k) => {
      if (
        i === 0
          ? k < 2 || k === 3
          : i <= [8, 5, 2, 3, 4][k] ||
            (((Math.sin(11 * i + 35 * k) * 6000) % 1) + 1) % 1 > [0.29, 0.43, 0.35, 0.48, 0.45][k]
      )
        data.entries[day][h.id] = at(h, day).goal
    })
  }
  data.entries[today]['sample-2'] = 5
  data.journal[plus(today, -1)] = {
    mood: 'Good',
    text: 'I left my book on the breakfast table. Ten pages felt easy over coffee.',
  }
  return data
}
export function csv(data) {
  const esc = (v) =>
    '"' +
    String(v)
      .replace(/^[\s]*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"'
  const rows = [['Date', 'Habit', 'Amount', 'Target', 'Unit', 'On schedule', 'Complete']]
  const byId = new Map(data.habits.map((h) => [h.id, h]))
  for (const day of Object.keys(data.entries).sort()) {
    for (const [id, n] of Object.entries(data.entries[day])) {
      const h = byId.get(id),
        p = at(h, day)
      rows.push([day, h.name, n, p?.goal ?? '', p?.unit ?? '', due(h, day), done(data, h, day)])
    }
  }
  return rows.map((row) => row.map(esc).join(',')).join('\r\n')
}

export function updateLightLog(data, h, day, patch) {
  const lightLogs = { ...(data.lightLogs || {}) }
  const row = { ...(lightLogs[day] || {}) }
  const prev = row[h.id] || {}
  const next = {
    done: patch.done !== undefined ? !!patch.done : !!prev.done,
    note: patch.note !== undefined ? String(patch.note).slice(0, 200) : prev.note || '',
  }
  if (!next.done && !next.note.trim()) delete row[h.id]
  else row[h.id] = next
  if (Object.keys(row).length) lightLogs[day] = row
  else delete lightLogs[day]
  return { ...data, lightLogs }
}

export function renderPersonalText(template, { name = '', done = 0, total = 0 } = {}) {
  const cleanName = String(name || '').trim()
  let out = String(template || '')
  if (cleanName) {
    out = out.replaceAll('{name}', cleanName)
  } else {
    out = out
      .replace(/,\s*\{name\}/g, '')
      .replace(/\{name\}\s*,\s*/g, '')
      .replace(/\s*\{name\}/g, '')
      .replace(/\{name\}/g, '')
  }
  return out
    .replaceAll('{done}', String(done))
    .replaceAll('{total}', String(total))
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export function pickEncouragement(settings, today, vars) {
  if (settings?.encouragementEnabled === false) return ''
  const custom = Array.isArray(settings?.encouragements)
    ? settings.encouragements.map((s) => s.trim()).filter(Boolean)
    : []
  const pool = custom.length ? custom : DEFAULT_ENCOURAGEMENTS
  let hash = 0
  for (let i = 0; i < today.length; i++) hash = (hash * 31 + today.charCodeAt(i)) >>> 0
  return renderPersonalText(pool[hash % pool.length], vars)
}

export function weeklyReview(data, today, filter = data.habits) {
  const currentDays = daysTo(plus(today, -1), 7)
  const previousDays = daysTo(plus(today, -8), 7)
  const sum = (days) => {
    const list = days.map((d) => stats(data, d, filter))
    const total = list.reduce((n, s) => n + s.total, 0)
    const complete = list.reduce((n, s) => n + s.count, 0)
    return {
      days,
      list,
      total,
      complete,
      percent: total ? Math.round((100 * complete) / total) : null,
    }
  }
  const current = sum(currentDays)
  const previous = sum(previousDays)
  const deltaPp =
    current.percent !== null && previous.percent !== null ? current.percent - previous.percent : null

  const fourWeeks = daysTo(plus(today, -1), 28)
  const byWeekday = Array.from({ length: 7 }, (_, wd) => ({
    weekday: wd,
    name: WEEK_FULL[wd],
    complete: 0,
    total: 0,
    percent: null,
  }))
  for (const d of fourWeeks) {
    const s = stats(data, d, filter)
    const wd = asDate(d).getDay()
    byWeekday[wd].total += s.total
    byWeekday[wd].complete += s.count
  }
  let bestRate = -1
  let bestWeekdays = []
  for (const item of byWeekday) {
    if (item.total > 0) {
      item.percent = Math.round((100 * item.complete) / item.total)
      if (item.percent > bestRate) {
        bestRate = item.percent
        bestWeekdays = [item.weekday]
      } else if (item.percent === bestRate) {
        bestWeekdays.push(item.weekday)
      }
    }
  }
  const earliest = filter.reduce((min, h) => {
    const first = h.plans[0]?.from
    return first && (!min || first < min) ? first : min
  }, null)
  const hasPreviousHistory = !!earliest && earliest <= previousDays[6] && previous.total > 0
  const prompt =
    bestWeekdays.length === 1
      ? 'What helped on ' + WEEK_FULL[bestWeekdays[0]] + '?'
      : bestWeekdays.length > 1 && bestWeekdays.length < 7
        ? 'What helped on ' + bestWeekdays.map((w) => WEEK_FULL[w]).join(' and ') + '?'
        : 'What made a habit feel easier this week?'

  return {
    current,
    previous,
    deltaPp,
    byWeekday,
    bestWeekdays,
    bestRate: bestRate >= 0 ? bestRate : null,
    hasPreviousHistory,
    prompt,
  }
}

export const ROUTINES = [
  {
    id: 'morning-reset',
    title: 'Morning reset',
    summary: 'Hydrate, move gently and set one clear intention before checking feeds.',
    items: [
      {
        name: 'Drink water',
        icon: 3,
        goal: 2,
        unit: 'glasses',
        days: DAILY,
        time: 'Morning',
        cue: 'after waking up',
        smallest: 'Drink half a glass',
      },
      {
        name: 'Stretch',
        icon: 10,
        goal: 5,
        unit: 'min',
        days: DAILY,
        time: 'Morning',
        cue: 'after water',
        smallest: 'Reach arms overhead for 30 seconds',
      },
      {
        name: 'Morning walk',
        icon: 8,
        goal: 15,
        unit: 'min',
        days: [1, 2, 3, 4, 5],
        time: 'Morning',
        cue: 'before checking messages',
        smallest: 'Step outside for 2 minutes',
      },
    ],
  },
  {
    id: 'study-block',
    title: 'Study block',
    summary: 'Focused practice with a clear start cue and a manageable problem target.',
    items: [
      {
        name: 'Deep focus',
        icon: 14,
        goal: 25,
        unit: 'min',
        days: [1, 2, 3, 4, 5],
        time: 'Afternoon',
        cue: 'at my desk',
        smallest: 'Open notes and set a 5-min timer',
      },
      {
        name: 'Solve problems',
        icon: 6,
        goal: 2,
        unit: 'problems',
        days: [1, 2, 3, 4, 5],
        time: 'Afternoon',
        cue: 'after class',
        smallest: 'Read one problem statement',
      },
      {
        name: 'Review notes',
        icon: 7,
        goal: 10,
        unit: 'min',
        days: DAILY,
        time: 'Evening',
        cue: 'after dinner',
        smallest: 'Skim today’s summary',
      },
    ],
  },
  {
    id: 'evening-wind-down',
    title: 'Evening wind-down',
    summary: 'Slow down screens, read a few pages and close the day calmly.',
    items: [
      {
        name: 'Read',
        icon: 1,
        goal: 10,
        unit: 'pages',
        days: DAILY,
        time: 'Evening',
        cue: 'after dinner',
        smallest: 'Open the book and read 1 page',
      },
      {
        name: 'Evening journal',
        icon: 5,
        goal: 1,
        unit: '',
        days: DAILY,
        time: 'Evening',
        cue: 'before bed',
        smallest: 'Write one sentence',
      },
      {
        name: 'Sleep early',
        icon: 4,
        goal: 1,
        unit: '',
        days: DAILY,
        time: 'Evening',
        cue: 'screens off at 10:30',
        smallest: 'Put phone on charger across the room',
      },
    ],
  },
]
