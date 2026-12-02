// Test mode menu (/test/): jump straight to any screen of SPMS on sample data, as the PM or a member.
// Not linked from the app. Everything runs in this tab (see lib/demoFlag.ts and data/demo.ts) and never reaches a real instance.

import { render } from 'preact'
import { useState } from 'preact/hooks'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '../styles/app.css'
import { DEMO, demoDb, demoId, demoLogInPm, resetDemo, saveDemoDb } from '../data/demo'
import { DEMO_URL, isDemo, setDemo } from '../lib/demoFlag'
import { personalHash, save } from '../lib/util'
import { patchSession, saveSession } from '../member/memory'
import { Logo } from '../ui/Logo'
import { VersionFooter } from '../ui/ui'

type Go = () => void

/** Signs this tab in as a member of a sample project and returns their personal-link hash. */
function asMember(projectId: string, name: string, setupDone: boolean): string {
  const db = demoDb()
  const member = db.collections.members.find((m) => m.project === projectId && m.name === name)!
  let mk = db.collections.member_keys.find((k) => k.member === member.id)
  if (!mk) {
    const t = new Date().toISOString().replace('T', ' ')
    mk = { id: demoId(), created: t, updated: t, member: member.id, key: demoId(40) }
    db.collections.member_keys.push(mk)
    db.pins[member.id] = '1234'
    saveDemoDb(db)
  }
  const ai = String(db.collections.project_keys.find((k) => k.project === projectId)?.ai_key ?? '')
  const project = db.collections.projects.find((p) => p.id === projectId)!
  saveSession({ projectId, memberId: member.id, personalKey: String(mk.key), ai, pbUrl: DEMO_URL, name: String(project.name), setupDone })
  return personalHash(projectId, member.id, String(mk.key), ai, DEMO_URL)
}

/** Logs this tab in as the PM (Pat) with a sample project open. */
function asPm(projectId: string | null): void {
  demoLogInPm()
  save('epms:pm:instance', DEMO_URL)
  if (projectId) {
    save('gh:pm:project', projectId)
    const pat = demoDb().collections.members.find((m) => m.project === projectId && m.name === 'Pat')
    if (pat) save(`gh:pm:author:${projectId}`, pat.id)
  }
}

function groupHash(projectId: string): string {
  const key = String(demoDb().collections.project_keys.find((k) => k.project === projectId)?.member_key ?? '')
  return `p=${projectId}&key=${encodeURIComponent(key)}&pb=${encodeURIComponent(DEMO_URL)}`
}

const go = (href: string) => () => { location.href = href }

const SECTIONS: { title: string; note: string; items: { label: string; what: string; run: Go; fresh?: { setupMissing?: boolean } }[] }[] = [
  {
    title: 'Public pages',
    note: 'What anyone sees before they have a group.',
    items: [
      { label: 'Landing page', what: 'The home page.', run: go('../') },
      { label: 'Set up guide', what: 'How a PM gets their own instance (#start).', run: go('../#start') },
    ],
  },
  {
    title: 'Member',
    note: 'Marketing report, Marketing 101. Ala leads a task in review and one behind schedule; Jimmy has a blocked task and an urgent one.',
    items: [
      { label: 'Join with the group link', what: 'Pick a name, choose a PIN, the tour and the AI setup.', run: () => go(`../#${groupHash(DEMO.running)}`)() },
      { label: 'First visit: tour and AI setup', what: 'Ala, signed in but not set up yet. The AI step has Claude, ChatGPT, Gemini, Copilot and Perplexity.', run: () => go(`../#${asMember(DEMO.running, 'Ala', false)}`)() },
      { label: 'My tasks as Ala', what: 'Review, behind schedule, subtasks, quick to-dos, Group tab.', run: () => go(`../#${asMember(DEMO.running, 'Ala', true)}`)() },
      { label: 'My tasks as Jimmy', what: 'A task blocked by Ala\'s, and an urgent one.', run: () => go(`../#${asMember(DEMO.running, 'Jimmy', true)}`)() },
    ],
  },
  {
    title: 'Member, after the project',
    note: 'Startup pitch is in its retrospective; Lab report is archived with results.',
    items: [
      { label: 'Retrospective form as Ala', what: 'Review yourself, then Pat and Jimmy: commend tasks, comment.', run: () => go(`../#${asMember(DEMO.retro, 'Ala', true)}`)() },
      { label: 'Archive and results as Ala', what: 'Averages next to the self-review, commends, comments, work division.', run: () => go(`../#${asMember(DEMO.archived, 'Ala', true)}`)() },
      {
        label: 'Archived projects page as Ala',
        what: 'Archived projects, out of the project menu; open one for its results.',
        run: () => {
          asMember(DEMO.running, 'Ala', true)
          asMember(DEMO.archived, 'Ala', true)
          const lab = demoDb().collections.projects.find((p) => p.id === DEMO.archived)
          patchSession(DEMO.archived, { archived: true, archivedAt: String(lab?.archived_at ?? '') })
          // Most recent first, so the menu opens on the running project.
          asMember(DEMO.running, 'Ala', true)
          go('../#archived')()
        },
      },
    ],
  },
  {
    title: 'Project manager',
    note: 'You are Pat. Use the header to switch between Board, Task view, Group and Settings, and the project menu for Wrap up.',
    items: [
      { label: 'Log in screen', what: 'Logged out, any email and password works here.', fresh: {}, run: () => { save('epms:pm:instance', DEMO_URL); go('../pm.html')() } },
      { label: 'Finish setup screen', what: 'An instance missing its collections; Install collections fixes it.', fresh: { setupMissing: true }, run: () => { asPm(DEMO.running); go('../pm.html')() } },
      { label: 'Board', what: 'Review to approve, behind and blocked tasks, chat update.', run: () => { asPm(DEMO.running); go('../pm.html')() } },
      { label: 'Retrospective in progress', what: 'Startup pitch, waiting on reviews.', run: () => { asPm(DEMO.retro); go('../pm.html')() } },
      { label: 'Archive and PM results', what: 'Lab report, with Pat\'s own feedback.', run: () => { asPm(DEMO.archived); go('../pm.html')() } },
      { label: 'Archived projects page', what: 'Archived projects, out of the project menu.', run: () => { asPm(DEMO.running); go('../pm.html#archived')() } },
    ],
  },
]

function Menu() {
  const [fresh, setFresh] = useState(true)
  const [resetDone, setResetDone] = useState(false)
  const launch = (item: { run: Go; fresh?: { setupMissing?: boolean } }) => {
    setDemo(true)
    if (fresh || item.fresh) resetDemo(item.fresh ?? {})
    item.run()
  }
  return (
    <div class="app">
      <header class="header"><div class="header-side"><Logo href="../#home" /><span class="tag-pm">Test mode</span></div></header>
      <main class="main-narrow" style={{ maxWidth: '760px' }}>
        <div class="stack-sm">
          <span class="muted small">For trying SPMS out</span>
          <h1 class="h1-xl">Jump to any screen</h1>
          <p class="muted" style={{ margin: 0 }}>
            Everything here runs on sample data in this browser tab. Nothing is sent to a real instance, and your real groups and sign-ins are untouched.
            A bar at the bottom of every page brings you back here.
          </p>
        </div>
        <div class="row-between" style={{ gap: '12px' }}>
          <label class="row" style={{ gap: '8px' }}>
            <input type="checkbox" checked={fresh} onChange={(e) => setFresh(e.currentTarget.checked)} />
            <span class="small soft">Start each screen from fresh sample data</span>
          </label>
          <button type="button" class="btn btn-soft btn-sm" onClick={() => { setDemo(true); resetDemo(); setResetDone(true) }}>{resetDone ? 'Sample data reset' : 'Reset sample data'}</button>
        </div>
        {SECTIONS.map((s) => (
          <section key={s.title} class="panel">
            <div class="stack-sm" style={{ gap: '4px' }}>
              <h2 class="eyebrow">{s.title}</h2>
              <span class="muted small">{s.note}</span>
            </div>
            <ul class="test-list">
              {s.items.map((item) => (
                <li key={item.label}>
                  <button type="button" class="test-jump" onClick={() => launch(item)}>
                    <strong>{item.label}</strong>
                    <span class="muted small">{item.what}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {isDemo() && (
          <div>
            <button type="button" class="btn btn-soft btn-md" onClick={() => { setDemo(false); location.reload() }}>Leave test mode</button>
          </div>
        )}
      </main>
      <VersionFooter />
    </div>
  )
}

render(<Menu />, document.getElementById('app')!)
