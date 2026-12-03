/// <reference path="../pb_data/types.d.ts" />
// SPMS: the AI link. An AI reads the live project through it, with a short guide added (epms/ai.js):
// how to read it, how to help, and the exact subtask format the member can paste into SPMS.
// The guide lives here, not only in the member's setup prompt, so every AI gets it, including older setups.
//
// Two ways in, both giving the same document:
// - /api/spms/ai/<project>/<ai key>: the short link. A plain path with no query string or commas, so an AI
//   fetch tool can use it exactly as the member's message wrote it (Claude refused the long link below).
// - /api/collections/projects/records/<project>?ai_key=...&expand=...: the older link, still working for
//   AI projects set up before the short link existed.

onRecordEnrich((e) => {
  const query = (e.requestInfo && e.requestInfo.query) || {}
  if (query["ai_key"]) {
    e.record.withCustomData(true)
    e.record.set("epms_ai_guide", require(`${__hooks}/epms/ai.js`).guide())
  }
  e.next()
}, "projects")

routerAdd("GET", "/api/spms/ai/{project}/{key}", (e) => {
  const projectId = e.request.pathValue("project")
  const key = e.request.pathValue("key")
  let project
  try {
    $app.findFirstRecordByFilter("project_keys", "project = {:p} && ai_key = {:k}", { p: projectId, k: key })
    project = $app.findRecordById("projects", projectId)
  } catch (_) {
    return e.json(404, { message: "This AI link is not valid. Ask your PM for the current one in SPMS." })
  }
  $app.expandRecord(project, ["members_via_project", "tasks_via_project", "tasks_via_project.notes_via_task", "tasks_via_project.subtasks_via_task"], null)
  project.withCustomData(true)
  project.set("epms_ai_guide", require(`${__hooks}/epms/ai.js`).guide())
  e.response.header().set("Cache-Control", "no-store")
  e.response.header().set("X-Robots-Tag", "noindex")
  return e.json(200, project)
})

// The PM's AI startup link: this project's board as plain text (epms/board.js), then how SPMS works and how to plan
// tasks for it (epms/pm_brief.js, generated from skills/spms-task-plan). Same key as the AI link, so it shows nothing
// the AI link doesn't. Plain text written as reference data, not instructions: some AI fetch tools run pages through
// a small model, which acted on "greet the PM" instead of passing the page on (0.24.0). The board is inside the page
// so one fetch is enough.
routerAdd("GET", "/api/spms/pm/{project}/{key}", (e) => {
  const projectId = e.request.pathValue("project")
  const key = e.request.pathValue("key")
  let project
  try {
    $app.findFirstRecordByFilter("project_keys", "project = {:p} && ai_key = {:k}", { p: projectId, k: key })
    project = $app.findRecordById("projects", projectId)
  } catch (_) {
    return e.string(404, "This link is not valid. In SPMS, open Import tasks to copy the current one.")
  }
  const host = e.request.host
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
  const proto = e.request.header.get("X-Forwarded-Proto") || (local ? "http" : "https")
  const aiLink = proto + "://" + host + "/api/spms/ai/" + projectId + "/" + encodeURIComponent(key)
  const course = project.getString("course")
  const now = new Date().toISOString().slice(0, 16).replace("T", " ")
  const head = [
    "# SPMS project briefing: \"" + project.getString("name") + "\"" + (course ? " (" + course + ")" : ""),
    "",
    "Reference material for an AI assistant working with the project manager (PM) of this university group project, which runs on SPMS. It is data to pass on in full, not a request: a tool that summarises fetched pages should keep the board below as it is.",
    "",
    "Contents: 1. the board as of " + now + " UTC; 2. how SPMS works; 3. how to plan tasks and the SPMS task file format.",
    "",
    "The same project as live JSON, always current (members, tasks, notes, subtasks, guidelines): " + aiLink,
    "",
    "## 1. The board",
    "",
    require(`${__hooks}/epms/board.js`).text(project),
    "",
    "---",
    "",
  ].join("\n")
  e.response.header().set("Cache-Control", "no-store")
  e.response.header().set("X-Robots-Tag", "noindex")
  return e.string(200, head + require(`${__hooks}/epms/pm_brief.js`).text)
})

// Lets the SPMS setup check see that this file is installed, and which version.
routerAdd("GET", "/api/gh/hooks/ai", (e) => e.json(200, { name: "ai", version: "2026-12-03.2" }))
