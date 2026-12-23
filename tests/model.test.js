import test from 'node:test'
import assert from 'node:assert/strict'
import {
  KEY,
  LEGACY,
  DAILY,
  fresh,
  dateKey,
  localClock,
  plus,
  asDate,
  daysTo,
  stats,
  streaks,
  updateValue,
  makeHabit,
  parseWords,
  plan,
  reschedule,
  decode,
  readLocal,
  validate,
  remove,
  due,
  at,
  done,
  csv,
  demoData,
  updateLightLog,
  renderPersonalText,
  pickEncouragement,
  weeklyReview,
} from '../src/model.js'
const today = '2026-12-23'
test('The greeting and day use the same local instant, including noon and midnight', () => {
  const before = process.env.TZ
  try {
    const instant = new Date('2026-12-23T06:30:00Z')
    for (const [zone, day, greeting] of [
      ['America/Los_Angeles', '2026-12-22', 'Good evening'],
      ['Europe/London', today, 'Good morning'],
      ['Asia/Kolkata', today, 'Good afternoon'],
      ['Pacific/Auckland', today, 'Good evening'],
    ]) {
      process.env.TZ = zone
      assert.deepEqual(localClock(instant), { today: day, greeting })
    }
    assert.equal(localClock(new Date(2026, 11, 23, 16, 59)).greeting, 'Good afternoon')
    assert.equal(localClock(new Date(2026, 11, 23, 17, 0)).greeting, 'Good evening')
    assert.deepEqual(localClock(new Date(2026, 11, 24)), { today: '2026-12-24', greeting: 'Good morning' })
  } finally {
    if (before === undefined) delete process.env.TZ
    else process.env.TZ = before
  }
})

test('Calendar dates round trip in local time across leap days, DST and year boundaries', () => {
  for (const tz of ['Asia/Kolkata', 'America/Los_Angeles', 'Australia/Sydney', 'Pacific/Auckland']) {
    process.env.TZ = tz
    assert.equal(dateKey(asDate(today)), today)
    assert.equal(dateKey(new Date(2026, 11, 23, 0, 2)), today)
    assert.equal(plus('2024-02-28', 1), '2024-02-29')
    assert.equal(plus('2026-03-08', 1), '2026-03-09')
    assert.equal(plus('2026-11-01', 1), '2026-11-02')
    assert.equal(plus('2026-12-31', 1), '2027-01-01')
    assert.equal(new Set(daysTo(today, 77)).size, 77)
  }
})
test('Legacy import preserves IDs, local check-in dates and names, deduplicates check-ins and leaves the source key untouched', () => {
  process.env.TZ = 'Asia/Kolkata'
  const raw = JSON.stringify({
    habits: [{ id: 'r1', createdAt: '2026-12-21T20:00:00Z', name: 'Read', icon: '📚' }],
    completions: { '2026-12-22': ['r1', 'r1'], [today]: ['r1'] },
  })
  const storage = new Map([[LEGACY, raw]])
  const read = () => readLocal({ getItem: (key) => storage.get(key) })
  const data = read(),
    h = data.habits[0]
  assert.equal(h.name, 'Read')
  assert.equal(h.id, 'r1')
  assert.equal(h.icon, 1)
  assert.equal(h.plans[0].from, '2026-12-22')
  assert.equal(stats(data, today).count, 1)
  assert.deepEqual(streaks(data, h, today), { current: 2, best: 2 })
  storage.set(KEY, JSON.stringify(fresh()))
  assert.deepEqual(read(), fresh())
  assert.equal(storage.get(LEGACY), raw)
})
test('An unfinished today does not break a streak, but a missed scheduled day does', () => {
  const h = makeHabit('Run', '2026-12-16')
  let d = { ...fresh(), habits: [h] }
  for (const n of [-6, -5, -4, -2, -1]) d = updateValue(d, h, plus(today, n), 1)
  assert.deepEqual(streaks(d, h, today), { current: 2, best: 3 })
  assert.deepEqual(streaks(d, h, plus(today, 1)), { current: 0, best: 3 })
  assert.deepEqual(streaks(updateValue(d, h, today, 1), h, today), { current: 3, best: 3 })
})
test('Goals, days and time blocks can be parsed and reviewed', () => {
  assert.deepEqual(parseWords('Read 10 pages every night'), {
    name: 'Read',
    icon: 1,
    time: 'Evening',
    goal: 10,
    unit: 'pages',
    days: DAILY,
  })
  assert.deepEqual(parseWords('Walk 20 min on Mon Wed Fri').days, [1, 3, 5])
  assert.equal(parseWords('Drink 8 glasses of water daily').name, 'Drink water')
  assert.equal(parseWords('Meditate for 10 minutes in the morning').unit, 'min')
  assert.equal(parseWords('Study 45 minutes weekdays').days.length, 5)
  assert.deepEqual(parseWords('Walk on weekends').days, [6, 0])
  assert.equal(parseWords('Sketch my garden').name, 'Sketch my garden')
})
test('Off days do not count against streaks or historical percentages', () => {
  const h = makeHabit('Walk 20 min on Mon Wed Fri', '2026-12-18')
  let d = { ...fresh(), habits: [h] }
  for (const day of ['2026-12-18', '2026-12-21', today]) d = updateValue(d, h, day, 20)
  assert.deepEqual(streaks(d, h, today), { current: 3, best: 3 })
  assert.equal(stats(d, '2026-12-20').total, 0)
  assert.equal(stats(d, '2026-12-17').total, 0)
  assert.equal(stats(d, today).percent, 100)
  assert.equal(updateValue(d, h, '2026-12-20', 5), d)
})
test('Partial logs, clipping, revised goals and pauses retain past days', () => {
  let h = makeHabit('Read 5 pages', plus(today, -1))
  let d = updateValue({ ...fresh(), habits: [h] }, h, plus(today, -1), 5)
  h = reschedule(h, plan(today, { goal: 10 }))
  assert.ok(done(d, h, plus(today, -1)))
  assert.equal(at(h, today).goal, 10)
  d = updateValue(d, h, today, 4)
  assert.ok(!done(d, h, today))
  d = updateValue(d, h, today, 40)
  assert.equal(d.entries[today][h.id], 10)
  assert.ok(done(d, h, today))
  const paused = reschedule(h, plan(today, { days: [] }))
  assert.ok(!due(paused, today))
  assert.ok(done(d, paused, plus(today, -1)))
  assert.equal(updateValue(d, h, today, -1).entries[today], undefined)
})
test('Malformed and unrelated files fail validation', () => {
  for (const value of [
    null,
    {},
    '{bad',
    { ...fresh(), journal: { [today]: { mood: 'No', text: 55 } } },
    { ...fresh(), entries: { [today]: { missing: 1 } } },
    { habits: [], completions: { '2025-02-29': [] } },
    { ...fresh(), habits: [{ name: 'Hi', id: '__proto__', icon: 1, plans: [plan(today)] }] },
  ])
    assert.throws(() => decode(JSON.stringify(value)))
})
test('Demo and personal data stay distinct and JSON round-trips', () => {
  const d = demoData(today)
  assert.equal(stats(d, today).percent, 60)
  assert.deepEqual(decode(JSON.stringify(d)), d)
  assert.deepEqual(fresh().habits, [])
  const h = d.habits[0],
    next = remove(d, h.id)
  assert.equal(next.habits.length, 4)
  assert.ok(Object.values(next.entries).every((row) => !(h.id in row)))
  assert.equal(d.habits.length, 5)
  assert.ok(validate(next))
})
test('CSV escapes quotes, avoids spreadsheet formulas and omits private notes', () => {
  const d = demoData(today)
  d.habits[0].name = '=test"123'
  assert.ok(csv(d).includes('\'=test""123'))
  assert.ok(!csv(d).includes('breakfast table'))
})

test('Expanded phrase parser handles weekday ranges, cues, punctuation and uncertain phrasing', () => {
  const solve = parseWords('Solve 2 problems weekdays')
  assert.equal(solve.name, 'Solve problems')
  assert.equal(solve.goal, 2)
  assert.equal(solve.unit, 'problems')
  assert.deepEqual(solve.days, [1, 2, 3, 4, 5])

  const write = parseWords('Write 300 words Mon–Thu after dinner')
  assert.equal(write.name, 'Write')
  assert.equal(write.goal, 300)
  assert.equal(write.unit, 'words')
  assert.deepEqual(write.days, [1, 2, 3, 4])
  assert.equal(write.time, 'Evening')
  assert.equal(write.cue, 'after dinner')

  const call = parseWords('Call Amma every Sunday!')
  assert.equal(call.name, 'Call Amma')
  assert.equal(call.goal, 1)
  assert.equal(call.unit, '')
  assert.deepEqual(call.days, [0])

  const study = parseWords('Study a little more')
  assert.equal(study.name, 'Study a little more')
  assert.equal(study.goal, 1)
})

test('Smaller version logs, pinned habit, cue and smallest round-trip without inflating streaks', () => {
  const h = {
    ...makeHabit('Read 10 pages', plus(today, -3)),
    cue: 'after dinner',
    smallest: 'Open the book',
  }
  let d = { ...fresh(), habits: [h], pinned: { day: today, id: h.id } }
  d = updateLightLog(d, h, today, { done: true, note: 'Opened to chapter 2' })
  assert.equal(stats(d, today).count, 0)
  assert.deepEqual(streaks(d, h, today), { current: 0, best: 0 })
  assert.deepEqual(decode(JSON.stringify(d)), d)
})

test('Personal welcome line and deterministic daily encouragement handle missing names and toggle off', () => {
  assert.equal(
    renderPersonalText('Keep going, {name} — {done}/{total} done.', { name: '', done: 2, total: 5 }),
    'Keep going — 2/5 done.',
  )
  assert.equal(
    renderPersonalText('Keep going, {name} — {done}/{total} done.', { name: 'Asha', done: 2, total: 5 }),
    'Keep going, Asha — 2/5 done.',
  )
  const s = { encouragementEnabled: true, encouragements: ['Line A for {name}', 'Line B'] }
  const first = pickEncouragement(s, today, { name: 'Asha', done: 1, total: 2 })
  assert.equal(first, pickEncouragement(s, today, { name: 'Asha', done: 1, total: 2 }))
  assert.equal(
    pickEncouragement({ ...s, encouragementEnabled: false }, today, { name: 'Asha', done: 1, total: 2 }),
    '',
  )
})

test('Weekly review computes completed vs scheduled, delta, ties and short history', () => {
  const h = makeHabit('Read', plus(today, -20))
  let d = { ...fresh(), habits: [h] }
  for (let i = 1; i <= 7; i++) d = updateValue(d, h, plus(today, -i), 1)
  for (let i = 8; i <= 14; i += 2) d = updateValue(d, h, plus(today, -i), 1)
  const r = weeklyReview(d, today)
  assert.equal(r.current.complete, 7)
  assert.equal(r.current.total, 7)
  assert.equal(r.current.percent, 100)
  assert.equal(r.hasPreviousHistory, true)
  assert.equal(r.deltaPp, 100 - r.previous.percent)
  assert.ok(r.bestWeekdays.length >= 1)

  const recentOnly = { ...fresh(), habits: [makeHabit('Walk', plus(today, -2))] }
  assert.equal(weeklyReview(recentOnly, today).hasPreviousHistory, false)
})
