import React from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  Moon,
  Sun,
  Check,
  Plus,
  CalendarCheck,
  BarChart3,
  TextCursorInput,
  Flame,
  ChevronDown,
} from 'lucide-react'
import { Brand, Footer, Themes, Heatmap, Ring, HabitRow, HabitIcon } from './ui'
import { stats, updateValue, streaks, at, value, done } from './model'
import { Rhythm } from './Visuals'
const questions = [
  [
    'Do I need an account?',
    'No. Open the tracker and add a habit. Your habits and journal stay in this browser on this device.',
  ],
  [
    'Can I take a day off?',
    'Choose the weekdays you want to track. Days off don’t break a streak. You can also pause a habit from its edit menu and resume it in Settings.',
  ],
  [
    'Can I change an earlier check-in?',
    'Yes. Open Today, use the week arrows and choose the date. Check or clear a habit to correct your record. Future days stay locked.',
  ],
  [
    'How do I keep a backup?',
    'In Settings, choose Export JSON. Keep the file private. You can restore it in another browser or on another device. Clearing browser data removes local records.',
  ],
]

function LiveCards({ sample, stat, today, setSample }) {
  const walk = stat.list[0],
    water =
      stat.list.find((h) => h.id === 'sample-2' && h !== walk) ||
      stat.list.find((h) => h !== walk && at(h, today).goal > 1)
  const checked = walk && done(sample, walk, today),
    count = water && value(sample, water.id, today),
    target = water && at(water, today).goal
  const current = walk && streaks(sample, walk, today).current
  const update = (h, v) => setSample(updateValue(sample, h, today, v))
  return (
    <div className="examples">
      {walk && (
        <button
          className="token sample-walk"
          aria-label={(checked ? 'Clear demo ' : 'Complete demo ') + walk.name}
          aria-pressed={checked}
          onClick={() => update(walk, checked ? 0 : at(walk, today).goal)}
        >
          <HabitIcon index={walk.icon} />
          <span>
            <b>{walk.name}</b>
            <small>
              {current ? (
                <>
                  <Flame size={14} fill="currentColor" />
                  {current}-day streak
                </>
              ) : (
                'Ready for today'
              )}
            </small>
          </span>
          <i className={checked ? 'checked' : ''}>{checked && <Check size={18} strokeWidth={3} />}</i>
        </button>
      )}
      <a className="token sample-today" href="#demo/today" aria-label="View today's demo progress">
        <Ring stat={stat} size={57} />
        <span>
          <small>Today’s progress</small>
          <b>
            {stat.count} of {stat.total} habits
          </b>
        </span>
        <ArrowUpRight size={17} />
      </a>
      {water && (
        <div className="token sample-water">
          <HabitIcon index={water.icon} />
          <span>
            <b>{water.name}</b>
            <small>
              {count} / {target} {at(water, today).unit}
            </small>
          </span>
          <button
            aria-label={count >= target ? 'Reset sample counter' : 'Increment sample counter'}
            onClick={() => update(water, count >= target ? 0 : count + 1)}
          >
            {count >= target ? <Check size={18} /> : <Plus size={18} />}
          </button>
        </div>
      )}
    </div>
  )
}
export default function Landing({ sample, setSample, today, theme, changeTheme, hasData }) {
  const stat = stats(sample, today)
  const go = (id) =>
    document.getElementById(id)?.scrollIntoView({
      behavior:
        matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.motion === 'no'
          ? 'instant'
          : 'smooth',
    })
  const start = hasData ? '#today' : '#new'
  return (
    <div className="site">
      <div className="intro">
        <header className="wrap header">
          <Brand />
          <nav aria-label="Landing">
            <button onClick={() => go('features')}>Features</button>
            <button onClick={() => go('themes')}>Themes</button>
            <button onClick={() => go('faq')}>FAQ</button>
          </nav>
          <div className="actions">
            <button
              className="icon"
              title="Switch light or dark"
              aria-label="Switch light or dark"
              onClick={() => changeTheme(theme === 'Midnight' ? 'Daylight' : 'Midnight')}
            >
              {theme === 'Midnight' ? <Sun /> : <Moon />}
            </button>
            <a className="btn dark" href="#today">
              Open tracker <ArrowUpRight />
            </a>
          </div>
        </header>
        <section className="headline">
          <p className="eyebrow">
            <span className="beat" aria-hidden="true">
              {[10, 17, 23, 13, 19, 10, 6].map((v, i) => (
                <i style={{ height: v + 'px', '--j': i }} key={i} />
              ))}
            </span>{' '}
            DAILY HABIT TRACKER
          </p>
          <h1>
            Find your <em>rhythm.</em>
          </h1>
          <p className="tagline">
            Build consistent habits, track your streaks, and see
            <br className="wide" /> your progress one day at a time.
          </p>
          <div className="cta">
            <a className="btn accent" href={start}>
              {hasData ? 'Back to today' : 'Start tracking'}
              <ArrowRight />
            </a>
            <a href="#demo/today" className="btn try">
              <Play size={16} fill="currentColor" />
              Try the demo
            </a>
          </div>
        </section>
        <section className="stage" aria-label="Interactive sample activity">
          <Rhythm data={sample} today={today} theme={theme} />
          <LiveCards {...{ sample, stat, today, setSample }} />
        </section>
        <div className="stage-note">
          <button onClick={() => go('features')}>
            <ChevronDown size={16} /> Explore the tracker
          </button>
        </div>
      </div>
      <main>
        <section id="features" className="wrap features">
          <div className="section-intro">
            <div>
              <p className="eyebrow">
                <i /> Interactive demo
              </p>
              <h2>
                Every check-in <em>counts.</em>
              </h2>
            </div>
            <p>
              Try a habit below. The progress ring and heatmap update together. Your personal tracker
              stays separate.
            </p>
          </div>
          <div className="peek">
            <div className="paper demo-card">
              <div className="between">
                <div>
                  <h3>Today’s habits</h3>
                  <p>
                    {stat.count} of {stat.total} complete
                  </p>
                </div>
                <Ring stat={stat} size={64} />
              </div>
              {stat.list.map((h) => (
                <HabitRow
                  key={h.id}
                  h={h}
                  day={today}
                  data={sample}
                  compact
                  update={(item, d, v) => setSample(updateValue(sample, item, d, v))}
                />
              ))}
              {!stat.total && (
                <a className="inline" href="#demo/today">
                  Plan a demo habit <ArrowUpRight />
                </a>
              )}
            </div>
            <div className="paper mini-stats">
              <div className="between">
                <h3>Activity</h3>
                <span className="soft-label">Last 77 days</span>
              </div>
              <Heatmap small data={sample} today={today} />
              <a className="inline" href="#demo/insights">
                Explore insights <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
          <div className="benefits">
            {[
              [
                TextCursorInput,
                'Type your goal',
                'Enter “Read 10 pages every night” and check the schedule before saving.',
              ],
              [
                CalendarCheck,
                'Choose your days',
                'Pick your weekdays or take a break. Planned rest days keep your streak intact.',
              ],
              [
                BarChart3,
                'See your patterns',
                'Compare check-ins over time. Record your mood and what worked in your journal.',
              ],
            ].map(([Icon, name, info]) => (
              <article key={name}>
                <Icon />
                <h3>{name}</h3>
                <p>{info}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="themes" className="colour-section">
          <div className="wrap theme-grid">
            <div>
              <p className="eyebrow">
                <i /> Appearance
              </p>
              <h2>
                Make it <em>yours.</em>
              </h2>
              <p>
                Choose a colour for your tracker. In Settings, add your name and a line you want to see
                each morning.
              </p>
            </div>
            <Themes current={theme} change={changeTheme} />
          </div>
        </section>
        <section className="wrap faq" id="faq">
          <div>
            <p className="eyebrow">
              <i /> FAQ
            </p>
            <h2>Good to know.</h2>
          </div>
          <div>
            {questions.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="wrap last">
          <h2>Ready for day one?</h2>
          <a className="btn dark" href={start}>
            {hasData ? 'Open tracker' : 'Start tracking'}
            <ArrowRight />
          </a>
        </section>
      </main>
      <Footer />
    </div>
  )
}
