import React from 'react'
import { Brand, Footer } from './ui'
import license from '../LICENSE?raw'

const notices = import.meta.glob('../public/{fonts,licenses}/*.txt', {
  eager: true,
  query: '?raw',
  import: 'default',
})

function Contact() {
  return (
    <p>
      For a private reply, open the{' '}
      <a href="https://rohithanumansai.me/" target="_blank" rel="noopener noreferrer">
        maintainer’s portfolio
      </a>
      , choose <strong>Get in touch</strong> and use the listed email. Include “habitnest” in your
      subject. Leave out personal records, backups and credentials.
    </p>
  )
}

function Privacy() {
  return (
    <>
      <p>
        There’s no sign-in. Your habits, journal and preferences stay in the browser profile where you
        save them.
      </p>
      <h2>What this browser remembers</h2>
      <p>
        Your optional name, goals, check-ins, smaller steps, notes, moods, themes and encouragements are
        saved in local storage. Skipping the welcome prompt saves a separate preference. Other tabs on
        the same site can see changes. The demo uses temporary sample records.
      </p>
      <p>
        The app uses your device’s clock for dates and greetings. It doesn’t request GPS access. The
        offline cache holds application files, including fonts and icons.
      </p>
      <h2>What goes online</h2>
      <p>
        The tracker has no analytics scripts, ad trackers or cloud sync. Vercel serves the website and
        may process technical request data such as your IP address. Read the{' '}
        <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">
          Vercel privacy notice
        </a>
        . The app doesn’t send your journal or check-ins to Vercel.
      </p>
      <h2>Back up, move or delete</h2>
      <p>
        In Settings, Export JSON saves a full, unencrypted copy, including your notes. Restore JSON
        replaces the destination tracker after confirmation. For a new address, export at the original
        address first. CSV includes habit names and amounts. The weekly PNG omits habit titles and
        journal text, and includes your display name only if you select it.
      </p>
      <p>
        To remove all records, close the tracker tabs and clear this site’s data in your browser. Delete
        downloaded files separately. There’s no remote recovery. Anyone using this browser profile can
        read saved data, so use a private profile on shared devices.
      </p>
      <h2>Privacy questions</h2>
      <Contact />
    </>
  )
}

function Security() {
  return (
    <>
      <p>
        Use the current hosted version for the latest protections. Older downloaded copies do not update
        themselves.
      </p>
      <h2>How the website is protected</h2>
      <p>
        The site uses HTTPS, serves scripts and fonts from its own origin and blocks embedding in frames.
        The browser policy disables camera, microphone and location access. Backup files are checked
        locally before you can replace your tracker.
      </p>
      <h2>Protect your records</h2>
      <p>
        Browser storage and exports have no app-level encryption. Keep your device locked and store
        backups somewhere private. Restore only files you trust. A valid file can still replace your
        data.
      </p>
      <h2>Report a security issue</h2>
      <p>
        Describe what happened, your browser version and whether you used the website or offline edition.
        Use a made-up habit to explain the steps and avoid posting sensitive details publicly.
      </p>
      <Contact />
    </>
  )
}

function Licenses() {
  return (
    <>
      <p>
        The MIT License below covers original work owned by RHLIVERSE. The earlier tracker credited
        berkindev and came without a project license. Rights to that earlier work remain with its author.
      </p>
      <h2>Original habitnest work</h2>
      <pre>{license}</pre>
      <h2>Third-party notices</h2>
      <p>
        React, React DOM, Scheduler, Lucide, Inter, DM Mono and Space Grotesk retain their own terms.
      </p>
      {Object.entries(notices).map(([file, text]) => (
        <details key={file}>
          <summary>{file.split('/').pop()}</summary>
          <pre>{text}</pre>
        </details>
      ))}
    </>
  )
}

export default function Policies({ route }) {
  const Page = { privacy: Privacy, security: Security, licenses: Licenses }[route]
  return (
    <>
      <header className="wrap header">
        <Brand />
        <a className="inline" href="#home">
          Home
        </a>
      </header>
      <main className="wrap policy">
        <p className="kicker">habitnest · RHLIVERSE</p>
        <h1>
          {route[0].toUpperCase() + route.slice(1)}
          <em>.</em>
        </h1>
        <Page />
      </main>
      <Footer />
    </>
  )
}
