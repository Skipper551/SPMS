// Archived projects, on a page of their own instead of in the project menu. Opening one shows its
// results and how the work was divided (read-only). Used by the PM and by members.

export interface ArchivedItem {
  id: string
  name: string
  /** Course, if known */
  course?: string
  /** When the project was archived (ISO), if known */
  archivedAt?: string
}

function when(iso?: string): string {
  if (!iso) return ''
  const t = Date.parse(iso.replace(' ', 'T'))
  return isNaN(t) ? '' : new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export function ArchivedList(props: { items: ArchivedItem[]; onOpen: (id: string) => void; onBack: () => void; backLabel: string; note: string }) {
  const items = [...props.items].sort((a, b) => (b.archivedAt ?? '').localeCompare(a.archivedAt ?? ''))
  return (
    <div class="retro">
      <div class="row-between">
        <div class="title-block">
          <h1 class="h1">Archived projects</h1>
          <span class="muted small">{props.note}</span>
        </div>
        <button type="button" class="btn btn-md" onClick={props.onBack}>{props.backLabel}</button>
      </div>
      {items.length === 0 ? (
        <section class="panel"><span class="muted">No archived projects yet. A project lands here once its retrospective is over.</span></section>
      ) : (
        <ul class="archived-list">
          {items.map((p) => (
            <li key={p.id}>
              <button type="button" class="archived-item" onClick={() => props.onOpen(p.id)}>
                <span class="stack-xs" style={{ minWidth: 0 }}>
                  <strong class="archived-name">{p.name}</strong>
                  {(p.course || p.archivedAt) && (
                    <span class="muted small">{[p.course, p.archivedAt ? `archived ${when(p.archivedAt)}` : ''].filter(Boolean).join(' · ')}</span>
                  )}
                </span>
                <span class="small archived-open">See results</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
