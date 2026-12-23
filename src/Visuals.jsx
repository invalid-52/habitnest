import React, { useId, useMemo, useState } from 'react'
import { daysTo, stats, fmt, asDate, WEEK } from './model'
import { Check } from 'lucide-react'

const round = (x) => Math.round(x * 10) / 10
const hue = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const rgb = (cols) => 'rgb(' + cols.join(',') + ')'
const palettes = {
  Daylight: [
    [33, 84, 255],
    [79, 211, 255],
    [56, 38, 253],
    [150, 119, 254],
    [42, 99, 252],
  ],
  Midnight: [
    [115, 70, 255],
    [21, 218, 255],
    [94, 113, 255],
    [187, 108, 255],
    [69, 117, 255],
  ],
  Meadow: [
    [0, 154, 126],
    [80, 228, 184],
    [19, 113, 145],
    [21, 190, 155],
    [55, 112, 211],
  ],
  Blossom: [
    [147, 50, 247],
    [250, 142, 231],
    [130, 62, 240],
    [251, 112, 154],
    [131, 69, 230],
  ],
}
// A day owns one fin. Geometry defines the rhythm and the filled marks encode the real rate.
function fin(index, colors, ratio) {
  const t = index / 76,
    a = t * Math.PI * 2
  const x = round(20 + t * 1400)
  const y = round(252 - 80 * Math.cos(1.44 * a - 0.37) + 58 * Math.sin(1.67 * a - 1.1))
  const twist = 1.29 * a + 0.51
  const h = round(60 + 111 * Math.abs(Math.cos(twist)) ** 1.4)
  const w = round(13 + 29 * (0.5 + 0.5 * Math.sin(twist * 1.8)))
  const tilt = round(-30 * Math.cos(1.14 * a - 0.6) + 15 * Math.sin(2.3 * a))
  const m = Math.min(t * 4, 3.99999),
    j = Math.floor(m)
  const base = hue(colors[j], colors[j + 1], m - j)
  const shade = hue(base, [18, 12, 158], 0.47 - ratio * 0.19)
  const glint = hue(base, [252, 254, 255], 0.75)
  return { x, y, h, w, tilt, base: rgb(base), shade: rgb(shade), glint: rgb(glint) }
}
export function Rhythm({ data, today, theme }) {
  const key = useId().replaceAll(':', '')
  const days = useMemo(() => daysTo(today, 77).map((d) => stats(data, d)), [data, today])
  const [selected, select] = useState(null)
  const item = days[selected]
  const label = (d) =>
    fmt(d.day, { month: 'short', day: 'numeric' }) +
    ' · ' +
    (d.total ? d.count + ' of ' + d.total + ' complete' : 'Rest day')
  const fins = useMemo(
    () => days.map((d, i) => fin(i, palettes[theme] || palettes.Daylight, d.percent / 100)),
    [days, theme],
  )
  return (
    <div className="rhythm" onPointerLeave={() => select(null)}>
      <svg
        className="sculpture"
        role="img"
        aria-label="77 days of sample activity. Each slice represents one day. The marks on each slice show how much was completed."
        viewBox="0 0 1440 510"
        preserveAspectRatio="none"
      >
        <defs>
          {fins.map(({ base, shade, glint }, i) => (
            <linearGradient id={key + 's' + i} x1=".03" x2=".96" y1=".1" y2=".86" key={i}>
              <stop offset="0" stopColor="white" />
              <stop offset=".07" stopColor={glint} />
              <stop offset=".27" stopColor={base} />
              <stop offset=".66" stopColor={shade} />
              <stop offset=".89" stopColor={base} />
              <stop offset="1" stopColor={glint} />
            </linearGradient>
          ))}
          <linearGradient id={key + 'edge'} x1="0" y1="0" x2=".07" y2="1">
            <stop stopColor="white" stopOpacity=".95" />
            <stop offset=".15" stopColor="white" stopOpacity=".34" />
            <stop offset=".56" stopColor="white" stopOpacity=".04" />
            <stop offset="1" stopColor="white" stopOpacity=".65" />
          </linearGradient>
        </defs>
        {fins.map(({ x, y, h, w, tilt, base, glint, shade }, i) => {
          const d = days[i],
            id = key + 's' + i
          return (
            <g
              key={i}
              transform={'translate(' + x + ' ' + y + ') rotate(' + tilt + ')'}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') select(i)
              }}
              onClick={() => select(i)}
            >
              <g className={'fin ' + (selected === i ? 'lit' : '')} style={{ '--i': i }}>
                <rect
                  x={-w * 0.5 + 3}
                  y={-h + 4}
                  height={h * 2}
                  width={w}
                  rx={w / 2}
                  fill={shade}
                  opacity=".86"
                />
                <rect
                  x={-w * 0.5}
                  y={-h}
                  height={h * 2}
                  width={w}
                  rx={w / 2}
                  fill={'url(#' + id + ')'}
                  stroke={'url(#' + key + 'edge)'}
                  strokeWidth="1.4"
                />
                <path
                  d={'M' + round(-w * 0.32) + ' ' + round(-h + w * 0.45) + 'v' + round(h * 1.49)}
                  stroke={'url(#' + key + 'edge)'}
                  fill="none"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                />
                <rect
                  x={-w * 0.21}
                  y={round(-h + w * 0.27)}
                  width={round(w * 0.45)}
                  height={Math.max(1.1, w * 0.075)}
                  fill="#fff"
                  rx="1.5"
                  opacity=".83"
                />
                {d.total > 0 && (
                  <rect
                    x={-w * 0.15}
                    y={h - 14 - (34 * d.percent) / 100}
                    width="2.4"
                    height={(34 * d.percent) / 100}
                    rx="1.2"
                    fill="white"
                    fillOpacity=".65"
                  />
                )}
              </g>
            </g>
          )
        })}
      </svg>
      {item && (
        <output
          className="daytip"
          style={{
            left: Math.min(89, Math.max(11, (selected / 76) * 100)) + '%',
            top: Math.max(3, Math.min(80, (fins[selected].y - fins[selected].h) / 5.1 - 7)) + '%',
          }}
        >
          {label(item)}
        </output>
      )}
    </div>
  )
}

export function WeekSignal({ data, day, onSelect, finished }) {
  const days = daysTo(day, 7).map((d) => stats(data, d))
  if (finished)
    return (
      <section className="complete-state" role="status">
        <i>
          <Check size={22} strokeWidth={3} />
        </i>
        <div>
          <b>Day complete</b>
          <span>Every goal reached</span>
        </div>
      </section>
    )
  return (
    <section className="week-signal" aria-label="Last seven days">
      <span>Last 7 days</span>
      <div>
        {days.map((s) => (
          <button
            type="button"
            key={s.day}
            onClick={() => onSelect(s.day)}
            title={fmt(s.day) + ' · ' + s.count + ' of ' + s.total}
            aria-label={'View ' + s.day + ', ' + s.count + ' of ' + s.total + ' done'}
          >
            <span>
              <i style={{ height: s.percent + '%' }} />
            </span>
            {WEEK[asDate(s.day).getDay()][0]}
          </button>
        ))}
      </div>
    </section>
  )
}

export function Countdown({ left, minutes }) {
  return (
    <div className="countdown" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => (
        <i
          key={i}
          className={i < left / minutes ? 'filled' : ''}
          style={{ transform: 'rotate(' + i * 6 + 'deg)' }}
        />
      ))}
    </div>
  )
}
