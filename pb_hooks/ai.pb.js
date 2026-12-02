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

// Lets the SPMS setup check see that this file is installed, and which version.
routerAdd("GET", "/api/gh/hooks/ai", (e) => e.json(200, { name: "ai", version: "2026-12-02.2" }))
