# Privacy notice

**habitnest · RHLIVERSE**

[Website](https://habitnestt.vercel.app/) · [Public privacy page](https://habitnestt.vercel.app/#privacy) · [Security policy](SECURITY.md)

## What stays on your device

Habitnest works without an account. You may skip the name prompt. The tracker saves changes in your browser so they are available when you return.

| Where | What it holds |
| --- | --- |
| `habitnest.v2` | Your optional name, phrases, preferences, schedules, goals, progress, smaller steps, pinned habit, moods and journal |
| `habitnest.welcomeSkipped` | Whether you skipped the initial name prompt |
| `habits-tracker-data` | Earlier tracker data, read for migration only if a current record is absent |
| Service worker cache | Website code, fonts, icons and other application files |
| Temporary demo | Sample records in memory, separate from your tracker |

The browser supplies the local date, time and time zone. Habitnest uses them for greetings, schedules and day boundaries. It does not request your physical location. Open tabs on the same site can receive saved changes.

## What goes over the network

The app has no advertising, analytics SDK, remote database or cloud sync. It does not upload habit entries, journal text or imported backups. Fonts and icons load from the site itself.

[Vercel](https://vercel.com/legal/privacy-policy) hosts the site and may process technical request data such as an IP address when delivering files. Following an external link opens a separate service under its own privacy terms. Information you choose to send in a support email is shared with its recipient.

## Your choices

- **Edit** your display name, phrases, appearance and motion in Settings. You can remove a journal entry by clearing its mood and text and saving.
- **Transfer** records through **Settings → Export JSON** on the original site, then **Restore JSON** on the destination. Confirm the counts before replacing existing records. Browser profiles, domains and ports have separate storage.
- **Keep exports private.** JSON includes your journal and settings. CSV contains habit titles and amounts. The weekly PNG excludes titles and journal text, with an optional display name.
- **Remove everything** by closing habitnest tabs and clearing this site’s data in the browser. Clear each origin separately. Remove downloaded copies from your device or backup service separately.

Data can persist between visits until you or your browser remove it. Private browsing, storage restrictions and local-file handling may affect persistence. There is no server copy for recovery or deletion. Browser data and downloaded backups have no additional encryption from habitnest.

## Contact

For a privacy question, use **Get in touch** on the [maintainer’s portfolio](https://rohithanumansai.me/). Mention habitnest and leave private records out of your message.
