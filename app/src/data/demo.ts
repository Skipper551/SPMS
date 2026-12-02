// Testing mode backend: a pretend PocketBase client over sample data kept in this tab's sessionStorage.
// It answers only the calls store.ts makes (records, the snapshot expand, a few filters, and the SPMS hook routes),
// so every screen can be opened without an instance. Changes last until the tab closes or the test menu resets them.

import { ClientResponseError } from 'pocketbase'
import { HOOKS, SCHEMA } from '../lib/setup'

type Rec = Record<string, unknown> & { id: string; created: string; updated: string }
type Db = {
  collections: Record<string, Rec[]>
  /** Per project: who has submitted the retrospective, and each member's results once archived */
  retro: Record<string, { submitted: string[]; results: Record<string, unknown> }>
  /** PINs by member id */
  pins: Record<string, string>
  setupMissing: boolean
}

const DB_KEY = 'spms:demo:db'
const AUTH_KEY = 'spms:demo:auth'

// ---------- ids, dates ----------

const ALPHA = 'abcdefghijklmnopqrstuvwxyz0123456789'
export function demoId(n = 15): string {
  let s = ''
  for (let i = 0; i < n; i++) s += ALPHA[Math.floor(Math.random() * ALPHA.length)]
  return s
}
const pbNow = () => new Date().toISOString().replace('T', ' ')
const day = (offset: number) => {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() + offset)
  return `${d.toISOString().slice(0, 10)} 12:00:00.000Z`
}
let tick = 0
/** Distinct, increasing created times so sorting by created keeps the seed order. */
const stamp = () => new Date(Date.now() - 86_400_000 * 10 + (tick++) * 1000).toISOString().replace('T', ' ')

// ---------- storage ----------

function read(): Db {
  try {
    const raw = sessionStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw) as Db
  } catch {
    /* fall through to a fresh seed */
  }
  const db = seed()
  write(db)
  return db
}

function write(db: Db): void {
  try {
    sessionStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    /* too big or blocked: changes last until reload */
  }
}

export function resetDemo(opts: { setupMissing?: boolean } = {}): Db {
  tick = 0
  const db = seed()
  db.setupMissing = !!opts.setupMissing
  write(db)
  try {
    sessionStorage.removeItem(AUTH_KEY)
    // What the app remembers in testing mode (member sessions, last project, drafts) starts over too.
    for (const k of Object.keys(sessionStorage)) if (k.startsWith('spms:demo:ls:')) sessionStorage.removeItem(k)
  } catch {
    /* ignore */
  }
  return db
}

export function demoDb(): Db {
  return read()
}

export function saveDemoDb(db: Db): void {
  write(db)
}

// ---------- sample data ----------

export const DEMO = {
  running: 'demorunning0001',
  retro: 'demoretro000001',
  archived: 'demoarchived001',
}

function seed(): Db {
  const c: Record<string, Rec[]> = { projects: [], project_keys: [], members: [], tasks: [], notes: [], subtasks: [], member_keys: [], events: [] }
  const add = (col: string, body: Record<string, unknown>, id = demoId()): Rec => {
    const t = stamp()
    const r = { id, created: t, updated: t, ...body } as Rec
    c[col].push(r)
    return r
  }
  const keys = (project: string) =>
    add('project_keys', { project, member_key: `group-${project}-${demoId(30)}`, ai_key: `ai-${project}-${demoId(30)}`, claims_locked: false, chat_webhook: '', review_webhook: '', last_summary_at: '' })

  const guidelines =
    'We meet on Mondays at 18:00 on Teams.\nDone means: proofread, sources cited in APA, and uploaded to the shared folder.\nIf you are stuck for more than a day, press "I\'m blocked" so we can help.\nBe kind in comments.'

  // A running project with tasks in every state.
  const p1 = add('projects', { name: 'Marketing report', course: 'Marketing 101', final_deadline: day(18), guidelines, chat_url: 'https://teams.microsoft.com', phase: '', retro_due: '', wrapped_at: '', archived_at: '' }, DEMO.running)
  keys(p1.id)
  const m: Record<string, string> = {}
  for (const [name, role, is_pm] of [['Pat', 'Project manager', true], ['Ala', 'Research', false], ['Jimmy', 'Writing', false], ['Zoe', 'Design', false]] as const) {
    m[name] = add('members', { project: p1.id, name, role, is_pm }).id
  }
  const task = (b: Record<string, unknown>) =>
    add('tasks', { project: p1.id, helpers: [], everyone: false, start_date: '', priority: '', behind: false, behind_note: '', blocked_by_tasks: [], blocked_by_members: [], blocked_reason: '', links: [], mini: false, created_by: '', closed_from: '', ...b })
  const sources = task({ title: 'Find 5 academic sources', owner: m.Ala, due_date: day(1), status: 'review', priority: 'high' })
  const survey = task({ title: 'Run the customer survey', owner: m.Ala, helpers: [m.Zoe], due_date: day(4), status: 'doing', behind: true, behind_note: 'We need the results by Thursday for the analysis.' })
  const intro = task({ title: 'Write the introduction', owner: m.Jimmy, due_date: day(6), status: 'todo', blocked_by_tasks: [sources.id] })
  task({ title: 'Draft the market analysis', owner: m.Jimmy, due_date: day(9), status: 'doing', priority: 'urgent' })
  task({ title: 'Design the slide template', owner: m.Zoe, due_date: day(5), status: 'done' })
  task({ title: 'Make the charts', owner: m.Zoe, due_date: day(12), status: 'todo', start_date: day(7).slice(0, 10) + ' 12:00:00.000Z', blocked_by_members: [m.Ala], blocked_reason: '' })
  task({ title: 'Book a room for the rehearsal', owner: '', due_date: day(14), status: 'todo' })
  task({ title: 'Rehearse the presentation', owner: m.Pat, everyone: true, due_date: day(16), status: 'todo' })
  task({ title: 'Proofread the final report', owner: m.Pat, due_date: day(17), status: 'todo', priority: 'low' })
  task({ title: 'Email the professor about the brief', owner: m.Pat, mini: true, status: 'todo', created_by: m.Pat })
  task({ title: 'Share the survey link in the chat', owner: '', mini: true, status: 'todo', created_by: m.Zoe })
  for (const [t, title, done] of [[survey.id, 'Write 10 questions', true], [survey.id, 'Test the form with a friend', true], [survey.id, 'Send it to 30 people', false], [intro.id, 'Outline the argument', false]] as const) {
    add('subtasks', { task: t, title, done, order: 0 })
  }
  add('notes', { task: sources.id, author: m.Ala, text: 'All five are in the shared folder, with APA citations.' })
  add('notes', { task: survey.id, author: m.Pat, text: 'Ping me if you need help getting responses.' })
  for (const [t, kind, actor, by_pm, targets, text] of [
    [sources.id, 'submitted', m.Ala, false, [m.Ala], ''],
    [survey.id, 'behind', '', true, [m.Ala, m.Zoe], 'We need the results by Thursday for the analysis.'],
    [intro.id, 'assigned', '', true, [m.Jimmy], ''],
  ] as const) {
    add('events', { project: p1.id, task: t, kind, actor, by_pm, targets: [...targets], text })
  }

  // A project in its retrospective.
  const p2 = add('projects', { name: 'Startup pitch', course: 'Entrepreneurship', final_deadline: day(-2), guidelines: 'Keep slides under 10. Practise twice before the pitch.', chat_url: '', phase: 'retro', retro_due: new Date(Date.now() + 3 * 86_400_000).toISOString(), wrapped_at: new Date().toISOString(), archived_at: '' }, DEMO.retro)
  keys(p2.id)
  const r: Record<string, string> = {}
  for (const [name, role, is_pm] of [['Pat', 'Project manager', true], ['Ala', 'Research', false], ['Jimmy', 'Pitch deck', false]] as const) {
    r[name] = add('members', { project: p2.id, name, role, is_pm }).id
  }
  for (const [title, owner, status, closed_from] of [['Research competitors', r.Ala, 'done', ''], ['Build the pitch deck', r.Jimmy, 'done', ''], ['Write the financial model', r.Pat, 'done', ''], ['Film the demo video', r.Jimmy, 'done', 'doing']] as const) {
    add('tasks', { project: p2.id, title, owner, helpers: [], everyone: false, due_date: day(-3), status, priority: '', closed_from, mini: false, links: [], blocked_by_tasks: [], blocked_by_members: [] })
  }

  // An archived project with results.
  const p3 = add('projects', { name: 'Lab report', course: 'Chemistry 2', final_deadline: day(-20), guidelines: 'Every result needs a photo of the setup.', chat_url: '', phase: 'archived', retro_due: new Date(Date.now() - 15 * 86_400_000).toISOString(), wrapped_at: new Date(Date.now() - 18 * 86_400_000).toISOString(), archived_at: new Date(Date.now() - 15 * 86_400_000).toISOString() }, DEMO.archived)
  keys(p3.id)
  const a: Record<string, string> = {}
  for (const [name, role, is_pm] of [['Pat', 'Project manager', true], ['Ala', 'Experiments', false], ['Jimmy', 'Write-up', false], ['Zoe', 'Data', false]] as const) {
    a[name] = add('members', { project: p3.id, name, role, is_pm }).id
  }
  const lab: Record<string, string> = {}
  for (const [title, owner] of [['Run the titration', a.Ala], ['Record the measurements', a.Zoe], ['Write the method section', a.Jimmy], ['Write the discussion', a.Jimmy], ['Plan the experiments', a.Pat]] as const) {
    lab[title] = add('tasks', { project: p3.id, title, owner, helpers: [], everyone: false, due_date: day(-22), status: 'done', priority: '', closed_from: '', mini: false, links: [], blocked_by_tasks: [], blocked_by_members: [] }).id
  }
  const results = (is_pm: boolean, avg: Record<string, number>, commends: [string, number][], comments: { text: string; author: string }[], self: { scores: Record<string, number>; commends: string[]; comment: string } | null = null) => ({
    is_pm, teammates: 3, reviewed_by: 3, averages: avg, commends: commends.map(([t, count]) => ({ task: lab[t], count })), comments,
    self: self && { ...self, commends: self.commends.map((t) => lab[t]) },
  })

  return {
    collections: c,
    retro: {
      [p2.id]: { submitted: [r.Jimmy], results: {} },
      [p3.id]: {
        submitted: Object.values(a),
        results: {
          [a.Ala]: results(false, { overall: 1.67, quality: 1.33, punctuality: -0.33 }, [['Run the titration', 2]], [{ text: 'Your titration results were spot on.', author: '' }, { text: 'Thanks for staying late on Thursday!', author: 'Zoe' }],
            { scores: { overall: 1, quality: 2, punctuality: 1 }, commends: ['Run the titration'], comment: 'Start the write-up earlier next time instead of the night before.' }),
          [a.Jimmy]: results(false, { overall: 1, quality: 1.67, punctuality: 1 }, [['Write the discussion', 3], ['Write the method section', 1]], [{ text: 'The discussion tied everything together.', author: '' }]),
          [a.Zoe]: results(false, { overall: 1.33, quality: 1, punctuality: 2 }, [['Record the measurements', 1]], []),
          [a.Pat]: results(true, { overall: 1.33, quality: 1, punctuality: 1.67, organization: 1.67, communication: 0.67, fairness: 1.33 }, [['Plan the experiments', 2]], [{ text: 'Clear plan, but more check-ins mid-week would help.', author: '' }],
            { scores: { overall: 1, quality: 1, punctuality: 1, organization: 2, communication: 2, fairness: 1 }, commends: [], comment: '' }),
        },
      },
    },
    pins: {},
    setupMissing: false,
  }
}

// ---------- the pretend client ----------

class DemoAuthStore {
  get record(): { email: string } | null {
    try {
      return sessionStorage.getItem(AUTH_KEY) ? { email: 'pm@test-mode.example' } : null
    } catch {
      return null
    }
  }
  get isValid(): boolean {
    return !!this.record
  }
  get isSuperuser(): boolean {
    return this.isValid
  }
  get token(): string {
    return this.isValid ? 'demo' : ''
  }
  save(): void {
    try {
      sessionStorage.setItem(AUTH_KEY, '1')
    } catch {
      /* ignore */
    }
  }
  clear(): void {
    try {
      sessionStorage.removeItem(AUTH_KEY)
    } catch {
      /* ignore */
    }
  }
}

/** Pretend PM login for the test menu. */
export function demoLogInPm(): void {
  new DemoAuthStore().save()
}

/** Errors look like the SDK's, so store.ts turns them into the same messages. */
function DemoError(status: number, message: string): ClientResponseError {
  return new ClientResponseError({ url: '', status, response: { message, data: {} } })
}

const quote = (v: unknown) => `'${String(v).replace(/'/g, "\\'")}'`

/** Evaluates the handful of filters store.ts writes: "a = 'x'", "member.project = 'x'", "created > 'x'", "targets.id ?= 'x'", joined by &&. */
function matches(db: Db, r: Rec, filter: string): boolean {
  if (!filter) return true
  return filter.split(' && ').every((part) => {
    const m = part.trim().match(/^([\w.]+)\s*(\?=|=|>)\s*'(.*)'$/)
    if (!m) return true
    const [, field, op, value] = m
    if (field === 'targets.id') return Array.isArray(r.targets) && (r.targets as string[]).includes(value)
    if (field === 'member.project') {
      const member = db.collections.members.find((x) => x.id === r.member)
      return member?.project === value
    }
    const v = r[field]
    if (op === '>') return String(v) > value
    return String(v) === value
  })
}

function sortBy(list: Rec[], sort?: string): Rec[] {
  if (!sort) return list
  const desc = sort.startsWith('-')
  const key = sort.replace(/^-/, '')
  return [...list].sort((a, b) => String(a[key]).localeCompare(String(b[key])) * (desc ? -1 : 1))
}

const DEFAULTS: Record<string, Record<string, unknown>> = {
  tasks: { owner: '', helpers: [], everyone: false, start_date: '', due_date: '', priority: '', status: 'todo', behind: false, behind_note: '', blocked_by_tasks: [], blocked_by_members: [], blocked_reason: '', links: [], mini: false, created_by: '', closed_from: '' },
  projects: { course: '', guidelines: '', chat_url: '', phase: '', retro_due: '', wrapped_at: '', archived_at: '', final_deadline: '' },
  members: { role: '', is_pm: false },
  notes: { author: '' },
}

function expandProject(db: Db, p: Rec): Rec {
  const tasks = db.collections.tasks
    .filter((t) => t.project === p.id)
    .map((t) => ({
      ...t,
      expand: {
        notes_via_task: db.collections.notes.filter((n) => n.task === t.id),
        subtasks_via_task: db.collections.subtasks.filter((s) => s.task === t.id),
      },
    }))
  return { ...p, expand: { members_via_project: db.collections.members.filter((x) => x.project === p.id), tasks_via_project: tasks } }
}

/** Records events the way the events hook would, for the few changes members and the PM see as updates. */
function logEvent(db: Db, before: Rec, after: Rec, byPm: boolean): void {
  if (before.status === after.status && before.behind === after.behind) return
  const kind = before.behind !== after.behind ? (after.behind ? 'behind' : 'on_schedule')
    : after.status === 'review' ? 'submitted' : after.status === 'done' ? 'approved' : before.status === 'review' && after.status === 'doing' ? 'sent_back' : after.status === 'doing' ? 'started' : 'moved'
  const people = [after.owner, ...((after.helpers as string[]) ?? [])].filter(Boolean) as string[]
  const t = pbNow()
  db.collections.events.push({ id: demoId(), created: t, updated: t, project: after.project, task: after.id, kind, actor: byPm ? '' : people[0] ?? '', by_pm: byPm, targets: people, text: String(after.behind_note ?? '') })
}

class DemoCollection {
  constructor(private client: DemoClient, private name: string) {}

  private list(): Rec[] {
    return this.client.db.collections[this.name] ?? []
  }

  async getOne(id: string, opts: { expand?: string } = {}): Promise<Rec> {
    const r = this.list().find((x) => x.id === id)
    if (!r) throw DemoError(404, "The requested resource wasn't found.")
    return this.name === 'projects' && opts.expand ? expandProject(this.client.db, r) : { ...r }
  }

  async getFullList(opts: { filter?: string; sort?: string } = {}): Promise<Rec[]> {
    return sortBy(this.list().filter((r) => matches(this.client.db, r, opts.filter ?? '')), opts.sort).map((r) => ({ ...r }))
  }

  async getList(_page: number, perPage: number, opts: { filter?: string; sort?: string } = {}): Promise<{ items: Rec[] }> {
    return { items: (await this.getFullList(opts)).slice(0, perPage) }
  }

  async create(body: Record<string, unknown>): Promise<Rec> {
    const db = this.client.db
    const t = pbNow()
    const r = { ...(DEFAULTS[this.name] ?? {}), ...body, id: demoId(), created: t, updated: t } as Rec
    if (this.name === 'project_keys') {
      r.member_key = r.member_key || `group-${demoId(30)}`
      r.ai_key = r.ai_key || `ai-${demoId(30)}`
      r.claims_locked = r.claims_locked ?? false
      r.chat_webhook = r.chat_webhook ?? ''
      r.review_webhook = r.review_webhook ?? ''
      r.last_summary_at = r.last_summary_at ?? ''
    }
    if (!db.collections[this.name]) db.collections[this.name] = []
    db.collections[this.name].push(r)
    this.client.commit()
    return { ...r }
  }

  async update(id: string, body: Record<string, unknown>): Promise<Rec> {
    const db = this.client.db
    const list = this.list()
    const i = list.findIndex((x) => x.id === id)
    if (i < 0) throw DemoError(404, "The requested resource wasn't found.")
    const before = list[i]
    const after = { ...before, ...body, updated: pbNow() } as Rec
    list[i] = after
    if (this.name === 'tasks' && !after.mini) logEvent(db, before, after, this.client.mode === 'pm')
    this.client.commit()
    return { ...after }
  }

  async delete(id: string): Promise<boolean> {
    const db = this.client.db
    db.collections[this.name] = this.list().filter((x) => x.id !== id)
    if (this.name === 'projects') for (const col of ['members', 'tasks', 'project_keys', 'events']) db.collections[col] = db.collections[col].filter((x) => x.project !== id)
    this.client.commit()
    return true
  }

  async authWithPassword(): Promise<unknown> {
    new DemoAuthStore().save()
    return { record: { email: 'pm@test-mode.example' } }
  }

  async authRefresh(): Promise<unknown> {
    if (!this.client.authStore.isValid) throw DemoError(401, 'Not logged in.')
    return {}
  }
}

type SendOptions = { method?: string; body?: Record<string, unknown>; query?: Record<string, string>; headers?: Record<string, string> }

/** Stands in for the PocketBase SDK client in testing mode. */
export class DemoClient {
  authStore = new DemoAuthStore()
  beforeSend?: (url: string, options: Record<string, unknown>) => { url: string; options: Record<string, unknown> }
  db: Db
  collections = {
    getFullList: async () => (this.db.setupMissing ? [] : SCHEMA.map((s) => ({ ...s }))),
    import: async () => {
      this.db.setupMissing = false
      this.commit()
    },
  }

  constructor(public mode: 'pm' | 'member' | 'join') {
    this.db = read()
  }

  commit(): void {
    write(this.db)
  }

  autoCancellation(): void {}

  filter(expr: string, params: Record<string, unknown>): string {
    return expr.replace(/\{:(\w+)\}/g, (_, k) => quote(params[k]))
  }

  collection(name: string): DemoCollection {
    this.db = read()
    return new DemoCollection(this, name)
  }

  private headers(): Record<string, string> {
    const out = this.beforeSend?.('', { headers: {} })
    return ((out?.options?.headers as Record<string, string>) ?? {})
  }

  private memberByKey(key: string): string {
    return String(this.db.collections.member_keys.find((k) => k.key === key)?.member ?? '')
  }

  async send(path: string, opts: SendOptions = {}): Promise<unknown> {
    this.db = read()
    const db = this.db
    const h = this.headers()
    const method = (opts.method ?? 'GET').toUpperCase()
    const body = opts.body ?? {}
    const m = path.match(/^\/api\/gh\/([\w-]+)\/?([a-z0-9]*)\/?(\w*)$/)
    if (!m) throw DemoError(404, 'Not found.')
    const [, route, projectId, sub] = m
    const keys = db.collections.project_keys.find((k) => k.project === projectId)
    const members = db.collections.members.filter((x) => x.project === projectId)
    const claimed = (memberId: string) => db.collections.member_keys.some((k) => k.member === memberId)

    if (route === 'join') {
      if (!keys || h['X-Group-Key'] !== keys.member_key) throw DemoError(404, 'This group link is not valid.')
      const p = db.collections.projects.find((x) => x.id === projectId)!
      return {
        project: { id: p.id, name: p.name },
        locked: !!keys.claims_locked,
        pms: members.filter((x) => x.is_pm).map((x) => x.name),
        members: members.filter((x) => !x.is_pm).map((x) => ({ id: x.id, name: x.name, role: x.role, claimed: claimed(x.id), has_pin: !!db.pins[x.id] })),
      }
    }
    if (route === 'claim' || route === 'signin') {
      const memberId = String(body.member ?? '')
      const pin = String(body.pin ?? '')
      if (!/^\d{4}$/.test(pin)) throw DemoError(400, 'Choose a 4-digit PIN.')
      if (route === 'claim') {
        if (claimed(memberId)) throw DemoError(400, 'That name is already taken. Sign in with your PIN instead.')
        const k = await this.collection('member_keys').create({ member: memberId, key: demoId(40) })
        db.pins[memberId] = pin
        this.commit()
        return { member: memberId, key: k.key, ai_key: keys?.ai_key ?? '' }
      }
      if (db.pins[memberId] !== pin) throw DemoError(400, "That PIN doesn't match.")
      const k = db.collections.member_keys.find((x) => x.member === memberId)
      return { member: memberId, key: k?.key ?? '', ai_key: keys?.ai_key ?? '' }
    }
    if (route === 'ai') return { ai_key: keys?.ai_key ?? '', has_pin: !!db.pins[this.memberByKey(h['X-Member-Key'] ?? '')] }
    if (route === 'pin') {
      db.pins[this.memberByKey(h['X-Member-Key'] ?? '')] = String(body.pin ?? '')
      this.commit()
      return { ok: true }
    }
    if (route === 'chat' || route === 'review-test') return { ok: true }
    if (route === 'retro') {
      const p = db.collections.projects.find((x) => x.id === projectId)
      if (!p) throw DemoError(404, 'Not found.')
      const state = (db.retro[projectId] ??= { submitted: [], results: {} })
      const who = String((method === 'GET' ? opts.query?.as : body.as) || this.memberByKey(h['X-Member-Key'] ?? ''))
      if (sub === 'start') {
        let closed = 0
        for (const t of db.collections.tasks) {
          if (t.project === projectId && t.status !== 'done') {
            t.closed_from = t.status
            t.status = 'done'
            closed++
          }
        }
        Object.assign(p, { phase: 'retro', retro_due: String(body.due ?? ''), wrapped_at: new Date().toISOString() })
        this.commit()
        return { closed, notified: false }
      }
      if (sub === 'submit') {
        if (!state.submitted.includes(who)) state.submitted.push(who)
        if (state.submitted.length >= members.length) Object.assign(p, { phase: 'archived', archived_at: new Date().toISOString() })
        this.commit()
        return { ok: true }
      }
      const me = members.find((x) => x.id === who)
      const fallback = { is_pm: !!me?.is_pm, teammates: members.length - 1, reviewed_by: 0, averages: {}, commends: [], comments: [] }
      return {
        phase: p.phase, due: p.retro_due, member: who, submitted: state.submitted.includes(who), done: state.submitted.length, total: members.length,
        results: p.phase === 'archived' ? state.results[who] ?? fallback : null,
      }
    }
    throw DemoError(404, 'Not found.')
  }
}

/** The AI link's document in testing mode: the project with its members and tasks, and a short note about the guide. */
export async function demoAiDocument(projectId: string): Promise<unknown> {
  const db = read()
  const p = db.collections.projects.find((x) => x.id === projectId)
  if (!p) throw new Error("Couldn't load the project (404).")
  return { ...expandProject(db, p), epms_ai_guide: { about: 'Testing mode: on a real instance the ai hook adds the full guide here.' } }
}

export const demoHookVersions = (): Record<string, string> => Object.fromEntries(HOOKS.map((h) => [h.name, h.version]))
