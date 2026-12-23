# Changelog

## Unreleased

- Moved the [website](https://habitnestt.vercel.app/) and [interactive demo](https://habitnestt.vercel.app/#demo/today) to the new production address. Transfer records between addresses using a JSON backup.
- Added [privacy](PRIVACY.md), [security](SECURITY.md) and [license](LICENSE) information to the repository and website. The MIT terms apply to original RHLIVERSE contributions.
- Restricted browser permissions and resource loading, blocked embedding and added dependency auditing to CI.

## [1.0.0](https://github.com/invalid-52/habitnest/releases/tag/v1.0.0) · 2026-12-23

**Find your rhythm.** The first stable release of habitnest by RHLIVERSE.

### A routine that fits your day

- Personalize the dashboard with an optional name, a welcome line and daily encouragement. Choose Cobalt, Mint, Violet or Midnight and adjust motion.
- Start from a morning, study or evening routine. Turn a short sentence into an editable goal, then choose days, units, a cue and a smaller step.
- Check off a habit, enter an amount, pin a priority or reorder your list. Lighter day entries keep their own notes without changing full-goal streaks.
- Run a focus session, pause or reset it and choose when to record progress. A session that spans midnight offers the eligible local dates.

### Review and reflect

- Explore a 77-day wave in the demo. Review your own history in a heatmap or list and correct earlier check-ins.
- Filter by habit, compare current and best streaks, and review the last seven completed days against the preceding seven.
- Download a weekly PNG with the display name hidden by default. Habit titles and journal text stay out of the image.
- Record moods and reflections by date. Take a weekly prompt into Journal and choose what happens to drafts when switching tabs.

### Privacy and continuity

- Personal data stays in browser storage. The interactive demo uses separate in-memory records.
- Export JSON for a full backup or CSV for check-in analysis. Restore a validated backup after reviewing its contents.
- The release keeps the `habitnest.v2` schema and reads legacy `habits-tracker-data` without changing that key.
- The dashboard follows the device clock at noon, 5 p.m. and midnight. Saved dates stay on their original calendar days.
- The web app caches its files for offline use. The release also includes a self-contained HTML edition with bundled fonts and notices.
