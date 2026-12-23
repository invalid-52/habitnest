import { fmt, asDate, WEEK } from './model'

const PALETTES = {
  Daylight: {
    bg: '#f6f8fc',
    paper: '#ffffff',
    ink: '#101222',
    muted: '#565e73',
    accent: '#3947f4',
    wash: '#e7ecff',
    line: '#dfe3f0',
    wave: ['#2154ff', '#4fd3ff', '#888aff'],
  },
  Meadow: {
    bg: '#f4fafa',
    paper: '#ffffff',
    ink: '#0c2133',
    muted: '#45616c',
    accent: '#00755f',
    wash: '#d3f3ea',
    line: '#c9e4de',
    wave: ['#009a7e', '#50e4b8', '#1cade4'],
  },
  Blossom: {
    bg: '#f9f7ff',
    paper: '#ffffff',
    ink: '#1d102f',
    muted: '#6a5c7f',
    accent: '#7836e0',
    wash: '#efe6ff',
    line: '#e5def2',
    wave: ['#9332f7', '#fa8ee7', '#f753b9'],
  },
  Midnight: {
    bg: '#0c0e18',
    paper: '#151929',
    ink: '#f7f8ff',
    muted: '#abb2c9',
    accent: '#a5afff',
    wash: '#282f55',
    line: '#2f344f',
    wave: ['#7346ff', '#15daff', '#bb6cff'],
  },
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

export async function renderWeeklySummaryPng({
  review,
  theme = 'Daylight',
  includeName = false,
  name = '',
}) {
  if (document.fonts?.ready) await document.fonts.ready
  const p = PALETTES[theme] || PALETTES.Daylight
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')

  // Background
  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, 1080, 1350)

  // Outer card
  ctx.fillStyle = p.paper
  ctx.strokeStyle = p.line
  ctx.lineWidth = 2
  roundRect(ctx, 64, 64, 952, 1222, 36)
  ctx.fill()
  ctx.stroke()

  // Three-bar mark (from mark.svg) + habitnest wordmark
  ctx.save()
  ctx.translate(120, 122)
  ctx.scale(1.15, 1.15)
  ctx.translate(11, 0)
  ctx.transform(1, 0, -Math.tan((15 * Math.PI) / 180), 1, 0, 0)
  ctx.fillStyle = p.accent
  for (const [x, y, w, h, r] of [
    [0, 14, 9.5, 26, 4.75],
    [12.2, 3, 9.5, 37, 4.75],
    [24.4, 9, 9.5, 31, 4.75],
  ]) {
    roundRect(ctx, x, y, w, h, r)
    ctx.fill()
  }
  ctx.restore()

  ctx.fillStyle = p.ink
  ctx.font = '700 40px Grotesk, Inter, sans-serif'
  ctx.fillText('habitnest', 184, 160)

  // Date range
  const firstDay = review.current.days[0]
  const lastDay = review.current.days[6]
  const rangeLabel = `${fmt(firstDay, { month: 'short', day: 'numeric' })} – ${fmt(lastDay, { month: 'short', day: 'numeric', year: 'numeric' })}`
  ctx.fillStyle = p.muted
  ctx.font = '400 22px Mono, monospace'
  ctx.fillText(rangeLabel.toUpperCase(), 120, 240)

  // Optional name (only if user opted in)
  const heading = includeName && name.trim() ? `${name.trim()}’s weekly rhythm` : 'Weekly rhythm'
  ctx.fillStyle = p.ink
  ctx.font = '700 64px Grotesk, Inter, sans-serif'
  ctx.fillText(heading, 120, 320, 840)

  // Restrained accent wave (21 slices)
  const grad = ctx.createLinearGradient(120, 0, 960, 0)
  grad.addColorStop(0, p.wave[0])
  grad.addColorStop(0.5, p.wave[1])
  grad.addColorStop(1, p.wave[2])
  ctx.save()
  for (let i = 0; i < 21; i++) {
    const t = i / 20
    const x = 132 + t * 816
    const y = 455 - 24 * Math.cos(t * Math.PI * 2)
    const h = 44 + 28 * Math.abs(Math.sin(t * Math.PI * 1.5 + 0.4))
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((-12 * Math.cos(t * Math.PI * 2) * Math.PI) / 180)
    ctx.fillStyle = grad
    ctx.globalAlpha = 0.22 + 0.58 * (review.current.list[i % 7]?.percent / 100 || 0.2)
    roundRect(ctx, -12, -h, 24, h * 2, 12)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()

  // Main metric
  const pctText = review.current.percent !== null ? `${review.current.percent}%` : '—'
  ctx.fillStyle = p.accent
  ctx.font = '700 112px Grotesk, Inter, sans-serif'
  ctx.fillText(pctText, 120, 690)

  ctx.fillStyle = p.ink
  ctx.font = '700 32px Inter, sans-serif'
  const countLine = review.current.total
    ? `${review.current.complete} of ${review.current.total} scheduled check-ins complete`
    : 'No scheduled check-ins in this window'
  ctx.fillText(countLine, 120, 750)

  if (review.deltaPp !== null) {
    const sign = review.deltaPp > 0 ? '+' : ''
    ctx.fillStyle = p.muted
    ctx.font = '400 24px Inter, sans-serif'
    ctx.fillText(`${sign}${review.deltaPp} percentage points vs previous 7 days`, 120, 795)
  }

  // 7-day bar chart
  ctx.fillStyle = p.bg
  ctx.strokeStyle = p.line
  ctx.lineWidth = 2
  roundRect(ctx, 120, 850, 840, 300, 24)
  ctx.fill()
  ctx.stroke()

  const days = review.current.list
  const barW = 64
  const gap = 44
  const startX = 120 + (840 - (days.length * barW + (days.length - 1) * gap)) / 2
  const baseY = 1085
  const maxBarH = 165

  days.forEach((s, i) => {
    const x = startX + i * (barW + gap)
    // Track
    ctx.fillStyle = p.wash
    roundRect(ctx, x, baseY - maxBarH, barW, maxBarH, 14)
    ctx.fill()
    // Fill
    if (s.total > 0 && s.percent > 0) {
      const h = Math.max(16, Math.round((maxBarH * s.percent) / 100))
      ctx.fillStyle = p.accent
      roundRect(ctx, x, baseY - h, barW, h, 14)
      ctx.fill()
    }
    // Count above
    ctx.fillStyle = p.muted
    ctx.font = '400 18px Mono, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(s.total ? `${s.count}/${s.total}` : '–', x + barW / 2, baseY - maxBarH - 12)
    // Weekday below
    ctx.fillStyle = p.ink
    ctx.font = '700 20px Inter, sans-serif'
    ctx.fillText(WEEK[asDate(s.day).getDay()], x + barW / 2, baseY + 34)
  })
  ctx.textAlign = 'left'

  // Footer
  ctx.strokeStyle = p.line
  ctx.beginPath()
  ctx.moveTo(120, 1205)
  ctx.lineTo(960, 1205)
  ctx.stroke()

  ctx.fillStyle = p.muted
  ctx.font = '400 22px Inter, sans-serif'
  ctx.fillText('Private habit summary', 120, 1248)

  ctx.fillStyle = p.ink
  ctx.font = '700 22px Grotesk, Inter, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('Made by RHLIVERSE', 960, 1248)
  ctx.textAlign = 'left'

  return canvas.toDataURL('image/png')
}
