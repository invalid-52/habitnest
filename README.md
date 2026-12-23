<p align="center">
  <a href="https://habitnestt.vercel.app/"><img src="public/art/mark.svg" width="68" alt="habitnest three-bar logo"></a>
</p>
<h1 align="center">habitnest</h1>
<p align="center">
  <strong>Find your rhythm.</strong><br>
  Plan a routine, see what sticks and keep a private journal in your browser.
</p>
<p align="center">
  <a href="https://habitnestt.vercel.app/"><img alt="Open habitnest" src="https://img.shields.io/badge/Open_habitnest-3d48ff?style=for-the-badge"></a>
  <a href="https://habitnestt.vercel.app/#demo/today"><img alt="Try the demo" src="https://img.shields.io/badge/Try_the_demo-00755f?style=for-the-badge"></a>
</p>
<p align="center">
  <a href="https://github.com/invalid-52/habitnest/releases/tag/v1.0.0"><img alt="Release v1.0.0" src="https://img.shields.io/badge/release-v1.0.0-3d48ff"></a>
  <img alt="React 18" src="https://img.shields.io/badge/React-18-20232a?logo=react">
  <img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-6741d9?logo=vite&amp;logoColor=white">
  <img alt="JavaScript ES modules" src="https://img.shields.io/badge/JavaScript-ES_modules-20232a?logo=javascript">
  <a href="LICENSE"><img alt="MIT for original RHLIVERSE contributions" src="https://img.shields.io/badge/License-MIT-00755f"></a>
</p>
<p align="center">
  <a href="https://github.com/invalid-52/habitnest/releases/latest">Latest release</a> ·
  <a href="#make-it-yours">Customization</a> ·
  <a href="#run-locally">Setup</a> ·
  <a href="PRIVACY.md">Privacy</a> ·
  <a href="SECURITY.md">Security</a> ·
  <a href="#license-and-credits">Licenses</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

## Your first day

A walk on weekdays, ten pages after dinner, a moment to write before bed. Each habit has its own schedule, so a planned day off keeps your streak intact. There’s no account to create.

1. **[Open your tracker](https://habitnestt.vercel.app/#today).** On a fresh dashboard, habitnest asks **“What should we call you?”** Enter a first name or nickname, or choose **Skip for now**. You can change or remove the name later in **Settings**.
2. **Choose a starting point.** Pick **Build a routine** for a ready-made set, or **New habit** for one goal. Try typing `Write 300 words Mon–Thu after dinner` and choose **Fill in**. Check the suggested days, target and cue before saving.
3. **Log what you did.** Tap the checkmark for a full goal. For a counter, use **+** or **−**, or tap the amount to enter a number directly. **Undo** reverses the latest change.
4. **Look back.** Open [Insights](https://habitnestt.vercel.app/#insights) to pick a day on the chart, correct a past check-in or take a weekly reflection prompt into [Journal](https://habitnestt.vercel.app/#journal).

> **[Try the demo with Maya’s routine](https://habitnestt.vercel.app/#demo/today)**<br>
> Finish *Drink water* and *Evening journal* to fill the ring. Explore [demo insights](https://habitnestt.vercel.app/#demo/insights), then choose **Reset** to start over. Sample check-ins and notes stay in memory and never enter your personal tracker.

## Make it yours

| Control | What you can change |
| --- | --- |
| **Greeting** | Set a display name and a welcome line. Try `Ready, {name}? {done}/{total} today.` The counts update as you check things off. |
| **Daily encouragement** | Write up to 30 short phrases, one per line, or turn the feature off. Preview the day’s phrase in Settings. The same three placeholders work here. |
| **Look and motion** | Choose Cobalt, Mint, Violet or Midnight. Switch between light and dark from the home page, or disable subtle animations. The interface respects reduced-motion preferences. |
| **Starter routines** | Choose **Morning reset**, **Study block** or **Evening wind-down**. Rename or remove suggestions, check duplicate warnings and add the set in one undoable step. |
| **Habit details** | Choose a preset or custom name, one of 16 icons, specific days, a goal and a unit. Set a time of day, a cue like *after dinner* and a smallest version like *open the book*. |
| **Today’s list** | Pin one priority for the day, reorder habits, or filter by **All**, **To do** and **Done**. **Lighter day** lets you record smaller steps and notes separately from full completions. |

Use **Save preferences** to keep changes made in Settings. To take a break, choose **Pause habit** in the editor. Resume it in Settings. Schedule and goal edits take effect from today. Deletion removes that habit’s entire history.

### Your local clock

The greeting changes at **noon**, **5 p.m.** and **midnight** in the device’s time zone. The dashboard rechecks the clock as each minute starts and when you return to the tab. No location permission is needed. When you travel, the current day follows your device and existing check-ins keep their saved dates.

### Focus, progress and reflection

| View | What to look for |
| --- | --- |
| **Home** | Explore 77 days of sample activity in the interactive wave. One slice represents one date. The check-in controls update the sample progress ring and heatmap. |
| **Today** | Browse weeks, revisit earlier dates and see daily completion, your longest active streak and your best streak. Future dates are locked. An unfinished day stays open until local midnight. |
| **Focus** | Start, pause, resume or reset the countdown. For goals in minutes, log whole elapsed minutes. If a session crosses midnight, choose an eligible date. Closing the dialog stops the timer. Completion is always manual. |
| **Insights** | Filter by habit, explore the seven-day chart and switch the 77-day history between grid and list. Check each habit’s current and best streaks. Pauses and unscheduled dates are skipped. |
| **Weekly review** | Compare the last seven **completed** days with the previous seven and see your strongest weekdays over four weeks. Export a 1080 × 1350 PNG. Including your name is optional. Habit titles and journal entries are excluded. |
| **Journal** | Pick one of five moods, write up to 4,000 characters per day and save the reflection. Browse the seven-day mood chart or reopen older entries. When changing dates or tracker tabs, save, discard or return to the draft. |

## Storage and privacy

[Privacy notice](PRIVACY.md) · [Read it on the website](https://habitnestt.vercel.app/#privacy)

Habitnest saves personal records in this browser’s `localStorage` under `habitnest.v2`. Open tabs on the same origin receive updates. A separate `habitnest.welcomeSkipped` flag remembers a skipped introduction. The app has no account server, cloud sync or remote backup.

- **Moving browsers or domains?** In **Settings → Backups & data**, choose **Export JSON** on the original site. On the destination, choose **Restore JSON**, review the habit and journal counts, then confirm **Replace data**. Keep the backup private. It includes journal text, settings and notes.
- **Want a spreadsheet?** Choose **CSV** for logged amounts, targets and completion status. CSV omits journal entries and cannot restore a tracker.
- **Upgrading from the original tracker?** When the new key is absent, habitnest reads `habits-tracker-data` on the same origin. It preserves that key, converts completion IDs to check-ins and assumes daily schedules. Legacy JSON can also be imported.
- **Working offline?** After a successful online load, the service worker caches the app and local fonts. You can also open the [standalone HTML download](https://github.com/invalid-52/habitnest/releases/download/v1.0.0/habitnest-Preview.html) without a server.

Clearing site data can erase records. Other people with access to the same browser profile can read them. Domains, ports and browser profiles have separate storage, and local file storage varies by browser. If a storage warning appears, export a backup before leaving.

## Security

The [hosted app](https://habitnestt.vercel.app/) restricts scripts and connections to its own origin, blocks framing, and disables camera, microphone and location access. Local records and exported backups have no app-level encryption. Keep backups private, especially on shared devices.

To report a problem, follow the [private reporting instructions](SECURITY.md) or open the [public security page](https://habitnestt.vercel.app/#security). Use sample data when describing a problem.

## Run locally

Use **Node.js 26** and npm. You’ll need access to the private repository. The application requires no API keys or environment files.

```sh
git clone https://github.com/invalid-52/habitnest.git
cd habitnest
npm ci
npm run dev
```

Open the address printed by Vite.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server with hot updates |
| `npm test` | Test local dates, schedules, streaks, parsing, migration, backups and weekly reviews |
| `npm run build` | Build the static site in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run standalone` | Build the site and generate `habitnest-Preview.html` with embedded assets and notices |

<details>
<summary><strong>Run the Chromium checks</strong></summary>

Run `npm run standalone`, then leave `npm run preview` running. In another terminal with Python and an activated virtual environment, run

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser_smoke.py
python tests/release_checks.py
```

Both scripts accept `--url` if the preview address differs from `http://127.0.0.1:4173/`. They use fresh browser profiles and synthetic records. The smoke suite covers 11 widths from 320 to 1440 pixels. Release checks exercise local time, mobile controls, offline reload and the standalone file.

</details>

## Architecture and stack

React 18 renders a single-page app built with Vite 7 and JavaScript modules. Hash routes allow direct links and refreshes on a static host. The app keeps personal and demo state separate. Both use the same calendar and statistics functions. CSS custom properties define the themes, Lucide supplies icons, SVG draws the charts and Canvas renders the weekly PNG.

```text
habitnest/
├── .github/workflows/ci.yml    Install, test and build on GitHub
├── handoff/artwork/            Editable wave vectors for all four themes
├── public/                     Logo, app icons, fonts, notices, manifest and service worker
├── scripts/                    Standalone packaging and artwork export
├── src/
│   ├── main.jsx, App.jsx       Startup, routes, persistence and undo
│   ├── Landing.jsx             Home page and interactive sample
│   ├── Policies.jsx            Privacy, security and software licenses
│   ├── Tracker.jsx             Today, Insights and Journal
│   ├── Editors.jsx             Welcome, habits, routines, focus and settings
│   ├── ui.jsx, Visuals.jsx     Shared controls, activity charts, wave and countdown
│   ├── model.js                Local dates, plans, statistics and backup validation
│   ├── summaryPng.js           Weekly image export
│   └── *.css                   Typography, themes, layouts and motion
├── tests/                      Node tests and Playwright browser checks
├── LICENSE, PRIVACY.md, SECURITY.md
├── index.html                  Application entry
├── package.json, package-lock.json
└── vite.config.js, vercel.json Build and deployment configuration
```

## Deployment and releases

[GitHub Actions](https://github.com/invalid-52/habitnest/actions/workflows/ci.yml) installs from the lockfile, runs the model tests and builds both editions. Vercel’s Git integration deploys `main` to [habitnestt.vercel.app](https://habitnestt.vercel.app/) and provides previews for pull requests.

| Vercel setting | Value |
| --- | --- |
| Preset and project root | Vite · repository root |
| Node.js | 26.x |
| Install and build | `npm ci` → `npm run build` |
| Output | `dist` |

To deploy another copy, import the repository into Vercel and use these settings. The project’s `vercel.json` supplies the build commands and enables Git deployments.

**[v1.0.0 · Find your rhythm](https://github.com/invalid-52/habitnest/releases/tag/v1.0.0)** · [Changelog](CHANGELOG.md) · [All releases](https://github.com/invalid-52/habitnest/releases)

## License and credits

**Made by RHLIVERSE** · Original RHLIVERSE contributions are distributed under the [MIT License](LICENSE). The earlier habit tracker credited **berkindev** and included no top-level license. The MIT grant covers only work owned by RHLIVERSE. Rights to earlier material remain with its author.

Space Grotesk, Inter and DM Mono are served locally with their [SIL Open Font License notices](public/fonts/). [Third-party notices](public/licenses/) cover React, React DOM, Scheduler and Lucide. Read [all licenses in the app](https://habitnestt.vercel.app/#licenses).
