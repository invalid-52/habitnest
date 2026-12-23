# Security policy

[Hosted app](https://habitnestt.vercel.app/) · [Public security page](https://habitnestt.vercel.app/#security) · [Privacy](PRIVACY.md)

## Reporting an issue privately

Open the [maintainer’s portfolio](https://rohithanumansai.me/), choose **Get in touch** and email the listed contact with the subject **habitnest security report**. If you have repository access, use this same private channel for sensitive reports.

Please include

- The affected page, the browser and operating system, and whether you used the website or a downloaded HTML file.
- The version or approximate date of the problem, its impact and a short reproduction using invented data.
- A way to contact you for clarification.

Keep details out of public issues and comments. Never attach your tracker backup, journal, cookies, secrets or someone else’s information. Use only your own test data.

## Supported versions

Security fixes target the current production website and the latest maintained source on `main`. A downloaded HTML file is a snapshot. It cannot receive automatic updates. Check the [release notes](https://github.com/invalid-52/habitnest/releases) for the contents of a specific download.

## What the hosted app protects

- The production site uses HTTPS. Its [response headers](vercel.json) restrict scripts, connections, fonts and service workers to the same origin, block framing and disable camera, microphone and geolocation access.
- The [service worker](public/sw.js) caches a list of static application files. Personal records stay in the browser’s local storage.
- [Backup validation](src/model.js) checks the record format before replacement. The restore screen shows the number of habits and journal entries for review.
- [CI](.github/workflows/ci.yml) uses a read-only repository token, installs the lockfile, checks npm advisories, runs tests and builds both editions. GitHub Dependabot alerts are enabled.

## Limits

Anyone with access to the same browser profile may be able to read its data. Habitnest provides no app-level encryption or password lock. JSON and CSV exports contain readable personal information. Store them privately and restore only trusted backups.

The standalone file runs locally without Vercel’s HTTP headers. Use a trusted copy and compare its SHA-256 digest with the published asset before opening it if you received it indirectly.
