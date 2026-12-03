// SPMS: the board as plain text, for the PM's startup link (/api/spms/pm/<project>/<key>).
// Written as reference data, not as instructions: some AI fetch tools pass a page through a small model first,
// and that model follows instructions it finds instead of passing the page on. Member notes are left out
// (only counted), so nothing a member wrote ends up in the briefing.

const STATUS = { todo: "To do", doing: "In progress", review: "Review", done: "Done" }

function day(s) {
  return s ? String(s).slice(0, 10) : ""
}

module.exports = {
  text: (project) => {
    const p = project.id
    const members = $app.findRecordsByFilter("members", "project = {:p}", "name", 0, 0, { p })
    const tasks = $app.findRecordsByFilter("tasks", "project = {:p}", "due_date,title", 0, 0, { p })
    const subtasks = $app.findRecordsByFilter("subtasks", "task.project = {:p}", "", 0, 0, { p })
    const notes = $app.findRecordsByFilter("notes", "task.project = {:p}", "", 0, 0, { p })
    const name = {}
    for (const m of members) name[m.id] = m.getString("name")
    const title = {}
    for (const t of tasks) title[t.id] = t.getString("title")
    const steps = {}
    for (const s of subtasks) {
      const k = s.getString("task")
      steps[k] = steps[k] || { done: 0, all: 0 }
      steps[k].all++
      if (s.getBool("done")) steps[k].done++
    }
    const noteCount = {}
    for (const n of notes) noteCount[n.getString("task")] = (noteCount[n.getString("task")] || 0) + 1
    const names = (ids) => ids.map((id) => name[id]).filter(Boolean).join(", ")

    const out = []
    const phase = project.getString("phase")
    out.push("Final deadline: " + (day(project.getString("final_deadline")) || "not set"))
    out.push("Phase: " + (phase === "retro" ? "wrapped up, retrospective open until " + day(project.getString("retro_due")) : phase === "archived" ? "archived (finished, read only)" : "running"))
    out.push("")
    out.push("Members:")
    for (const m of members) out.push("- " + m.getString("name") + (m.getString("role") ? " (" + m.getString("role") + ")" : "") + (m.getBool("is_pm") ? ", PM" : ""))
    if (!members.length) out.push("- none yet")
    out.push("")
    const g = project.getString("guidelines").trim()
    out.push("Guidelines (written by the PM):")
    out.push(g ? g.slice(0, 6000) : "none yet")
    out.push("")

    const full = tasks.filter((t) => !t.getBool("mini"))
    const count = (st) => full.filter((t) => t.getString("status") === st).length
    out.push("Tasks: " + full.length + " (" + count("todo") + " to do, " + count("doing") + " in progress, " + count("review") + " in review, " + count("done") + " done)")
    for (const t of full) {
      const bits = []
      const lead = name[t.getString("owner")]
      bits.push(lead ? "lead " + lead : "no lead")
      const helpers = names(t.getStringSlice("helpers"))
      if (helpers) bits.push("helpers " + helpers)
      if (t.getBool("everyone")) bits.push("whole group")
      if (day(t.getString("start_date"))) bits.push("start " + day(t.getString("start_date")))
      if (day(t.getString("due_date"))) bits.push("due " + day(t.getString("due_date")))
      const pr = t.getString("priority")
      if (pr && pr !== "normal") bits.push(pr + " priority")
      if (t.getBool("behind")) bits.push("behind schedule" + (t.getString("behind_note") ? " (" + t.getString("behind_note") + ")" : ""))
      const bt = t.getStringSlice("blocked_by_tasks").map((id) => title[id]).filter(Boolean)
      if (bt.length) bits.push("blocked by tasks: " + bt.map((x) => "\"" + x + "\"").join(", "))
      const bm = names(t.getStringSlice("blocked_by_members"))
      if (bm) bits.push("waiting on " + bm)
      if (t.getString("blocked_reason")) bits.push("waiting for: " + t.getString("blocked_reason"))
      const s = steps[t.id]
      if (s) bits.push("subtasks " + s.done + " of " + s.all + " done")
      if (noteCount[t.id]) bits.push(noteCount[t.id] + (noteCount[t.id] === 1 ? " note" : " notes"))
      out.push("- [" + (STATUS[t.getString("status")] || t.getString("status")) + "] " + t.getString("title") + ": " + bits.join("; "))
    }
    const todos = tasks.filter((t) => t.getBool("mini") && t.getString("status") !== "done")
    if (todos.length) {
      out.push("")
      out.push("Open quick to-dos:")
      for (const t of todos) out.push("- " + t.getString("title") + (name[t.getString("owner")] ? " (" + name[t.getString("owner")] + ")" : " (up for grabs)"))
    }
    return out.join("\n")
  },
}
