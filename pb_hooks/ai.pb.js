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

// The PM's AI startup link: how SPMS works and how to plan tasks for it (pb_hooks/epms/pm_brief.js, generated from
// skills/spms-task-plan), headed by this project's name and its short AI link for the live data. Same key as the AI link,
// so it shows nothing the AI link doesn't; plain text, so any AI can read it.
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
  const head = [
    "# SPMS startup briefing for the project manager",
    "",
    "You are helping the project manager (PM) of the university group project \"" + project.getString("name") + "\"" + (course ? " (" + course + ")" : "") + ", run with SPMS.",
    "",
    "The live project (members, tasks, notes, subtasks, guidelines, deadline) is here. Read it now, and again whenever the PM asks about the project:",
    aiLink,
    "",
    "Below is how SPMS works and how to plan tasks for it. Once you have read both, greet the PM in two or three sentences: what the project is, where it stands (tasks open, in review, behind or blocked, and the final deadline), and two or three things you can do for them next. Don't summarise this briefing back to them.",
    "",
    "---",
    "",
  ].join("\n")
  e.response.header().set("Cache-Control", "no-store")
  e.response.header().set("X-Robots-Tag", "noindex")
  return e.string(200, head + require(`${__hooks}/epms/pm_brief.js`).text)
})

// Lets the SPMS setup check see that this file is installed, and which version.
routerAdd("GET", "/api/gh/hooks/ai", (e) => e.json(200, { name: "ai", version: "2026-12-03" }))
