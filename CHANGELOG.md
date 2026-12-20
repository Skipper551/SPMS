# Changelog

SPMS uses version numbers like 0.6.1. Every pull request that changes the app bumps it:

- **New features** bump the middle number (0.5.0 to 0.6.0).
- **Fixes and small changes** bump the last number (0.6.0 to 0.6.1).
- It stays at 0.x until the first public launch, which will be 1.0.0.

The footer of every page shows the version and the commit it was built from, for example "SPMS v0.6.1 · ebbf81d".

## 0.26.3
- Security: fixed the 5 moderate Dependabot alerts on css-what (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff). They came in through build tooling only (@preact/preset-vite > vite-prerender-plugin > node-html-parser > css-select > css-what). An npm override moves node-html-parser to 9.0.22, which pulls in the patched css-what 8.1.0. Nothing users load changes: the built pages are byte-for-byte the same apart from the version number.

## 0.26.2
- Home page: the price heading reads "Free for the whole group, forever." instead of "0 PLN. For the whole group.", since SPMS is not only for Poland.
- Home page and the page for group members: the footer says "Created in Poland" with a small Polish flag.

## 0.26.1
- Member AI setup: the Gemini, Copilot and Perplexity buttons are centred under Open in Claude and Open in ChatGPT, on phones and computers. The landing page's phone screenshot of this step is updated to match.

## 0.26.0
- Every message SPMS posts to a chat now ends with "Open SPMS:" and the group link, so members can go straight from the group chat into the project. A device that already picked a name goes straight to My tasks; anyone new picks their name. This covers the PM's chat update, review alerts, the wrap-up message, the retrospective thank-yous, the last-day reminder, the archive message and both test messages. Before, the chat update and the retrospective messages linked to the SPMS home page, and review alerts had no link.
- When the PM opens a project, their app saves the current group link with the project's private keys (new `project_keys.group_link`), so the server's own messages can use it. If the group key is made new, the server stops using the old link until the PM opens the project again.
- Hook update: `events.pb.js` and `retro.pb.js` (with `epms/review.js` and `epms/retro.js`). Collection update: `project_keys` gains `group_link`. The setup check asks for both.

## 0.25.0
- Home page: the AI link moves up front, straight after the opening section. It shows an example chat (a member asking "what should I do next?"), the Bring your AI along screen, and the PM's startup link, with what each one does. The opening lines and the menu mention it too, and the FAQ answer about which AIs work is up to date.
- Home page: new "Built with AI" section. SPMS is vibe coded, on purpose, with the maker's view on when vibe coding is the right tool: apps that are genuinely useful, free, and open source, don't handle sensitive data, and that their creators use to make their own lives easier rather than to make money.
- New page for group members at /for-members/: a page the PM can send the group before sharing the group link. It covers the AI link first, what using SPMS is like day to day, how their work gets seen, and what it asks of them (only their name). Linked from the home page menu and from "How it works".
- The AI setup screenshot shows the current Bring your AI along screen.
- Home page: "Sound familiar?" now comes before the AI link. The Built with AI section credits Malcolm Swim for starting SPMS, say most of the code so far was written by AI (mainly Claude), and that anyone can contribute.

## 0.24.1
- Fix: the PM's AI startup link didn't work in Claude apps whose fetch tool runs pages through a small model first. That model obeyed the briefing ("greet the PM") instead of passing it on, and never saw the board. The briefing is now written as reference material, not instructions, and asks summarising tools to keep it whole.
- The startup link now carries the board itself, as plain text: final deadline, phase, members, the PM's guidelines, every task with its lead, helpers, dates, priority, behind and blocked flags and subtask progress, and open quick to-dos. One fetch is enough; the AI link is still named for the full live JSON. Member notes are counted, not quoted, so nothing a member wrote ends up in it.
- The briefing is numbered (1. the board, 2. how SPMS works, 3. planning tasks), and the task-plan skill knows the startup briefing already holds the board.
- Hook update: `ai.pb.js` (with the new `epms/board.js` and a rebuilt `epms/pm_brief.js`). The setup check asks live instances to upload the new hooks zip.

## 0.24.0
- AI startup link for the PM: one address that teaches any AI how SPMS works (the Swim method, PM and member roles, links, task fields like lead, helpers, everyone, blockers, priority and subtasks, the PM's screens, wrapping up and the retrospective), how to plan tasks and write the `epms-tasks` import file, and where this project's live data is. The AI reads it, then greets the PM with where the project stands and what it can help with next.
- It's in Import tasks ("Start your AI": Open in Claude, Open in ChatGPT, Copy startup link) and in Project settings, Links. The chips open a chat with a short message and the link written out in full.
- The briefing comes from the task-plan skill, so the skill and the link always say the same thing. The skill gains `how-spms-works.md`, and `npm run bundle` builds `pb_hooks/epms/pm_brief.js` from it.
- Same key as the AI link, read only, plain text. Making a new AI link also changes the startup link.
- Hook update: `ai.pb.js` (with the new `epms/pm_brief.js`). The setup check asks live instances to upload the new hooks zip; until then the startup link stays hidden.

## 0.23.1
- Fix: Claude couldn't open the AI link from Open in Claude. Claude's web fetch refuses any address over 250 characters, and the AI link was about 260 on a PocketBase Cloud instance. The AI link is now a short address, `/api/spms/ai/<project>/<key>` (about 120 characters), giving the same project document and guide.
- The message the AI buttons type now shows the link as a plain address instead of a "here" link, so every AI sees it exactly.
- The older long link keeps working, so AI projects members already set up don't break. SPMS hands out the short link only once the instance has the new hooks; until then it keeps using the long one.
- Hook update: `ai.pb.js` (with the new `epms/ai.js`). The setup check asks live instances to upload the new hooks zip.

## 0.23.0
- Member AI setup: Gemini, Copilot and Perplexity now sit in a row of smaller buttons under the big Open in Claude and Open in ChatGPT buttons. Copilot and Perplexity open with the same short message already typed. Gemini can't take a message from a link, so its button copies the message and opens Gemini for you to paste it.
- Removed the "Claude says the website is blocked?" box from the member AI setup, and the matching "Claude says the AI link is blocked?" box from Import tasks. The message the buttons type already tells the AI to walk the member through allowing the address, so the extra steps were no longer needed.

## 0.22.0
- Self-review in the retrospective: everyone, the PM included, now reviews themselves first, with the same scores, task commends and an optional note to themselves. It is optional, and an empty one isn't sent.
- The self-review is kept apart from what teammates gave: it is not added to the averages, the commend counts or the comments, so those stay purely peer feedback. Once the project is archived, each person sees their self-scores next to their averages ("You gave yourself +1, higher than your teammates did"), which of their tasks they commended, and their note. Nobody else ever sees it.
- Submitting still counts once per person, so the early end and the thank-you and reminder lists work as before. The "retrospective is open" chat message now says to review yourself and your teammates.
- Test mode: the retrospective form starts with the self-review, and Ala's and Pat's archived results include one.
- Hook update: `retro.pb.js` (via `epms/retro.js`). Collection update: `retro_results` gains `self`. The setup check asks live instances to upload the new hooks zip and update the collections. Until then, a filled-in self-review is refused by the old hook.

## 0.21.0
- Archived projects get their own page. They no longer fill up the project menu: the PM's menu has an "Archived projects" button (with a count) that opens a list of every archived project, newest first, with its course and archive date. Opening one shows your results and how the work was divided, read-only, as before.
- Members get the same: archived projects on this device move out of "Your other projects" into an "Archived projects" page from the menu. The page remembers which projects are archived the first time you open them after they're archived.
- Direct links: `pm.html#archived` for the PM and `#archived` for members. Test mode has both pages under "Member, after the project" and "Project manager".

## 0.20.1
- The SPMS logo and name in the top left of every page (member app, PM board, log in, setup guide, test mode) now link to the home page. It opens the home page even on a device that has already joined a project, and the home page then shows a "My project" button that leads back.

## 0.20.0
- Test mode at /test/: one page that jumps straight to any screen of SPMS, as the PM or a member, on sample data. Landing page, set up guide, joining with the group link, the tour and AI setup, My tasks (two members), the retrospective form and the archive with results, the PM's log in, finish setup, board, retrospective and archive. Everything runs in that browser tab: nothing is sent to a real instance, real groups and sign-ins in the browser are untouched, and it ends when the tab closes. A bar at the bottom of every page leads back to the menu or out. Not linked from the app.

## 0.19.0
- AI comes first when a member sets up: the last step, "Bring your AI along", has two big buttons, Open in Claude and Open in ChatGPT. Each opens a new chat with a short message already typed ("I'm Ala and I'm joining the group project "Marketing report" for my Marketing 101 class. Help me get set up with the project guidelines here", with "here" linking to the project's AI link). The member just presses send. The message also tells the AI that if the link is blocked by network settings, it should walk the member through allowing the address and then try again. No prompt to copy.
- The AI link's guide gains a setup section, so the AI welcomes the member, sums up the project, the PM's guidelines and their tasks, suggests a next step, and then helps them save the link in a Claude or ChatGPT Project for later chats. Needs the updated hooks (ai.pb.js); the setup check flags it.
- "Claude says the website is blocked?" (collapsed) shows the one-time Claude setting: the exact address with a Copy button, Settings, Capabilities, network access, the shortcut through the Settings link in Claude's message, and what to do on a locked school or work account.
- "Another AI, or no AI?" (collapsed) keeps Copy instructions for other AIs, plus a copy with the current project included for AIs that can't open links. Members who don't use AI just carry on to their tasks.
- Import tasks: "Copy instructions for Claude" keeps the AI link, tells Claude what to say if it's blocked, and now also carries the PM's guidelines so Claude can plan without the link. The import dialog shows the same address steps, and the Claude skill explains the block.

## 0.18.0
- Retrospective messages in the group chat: each time someone finishes, SPMS thanks them by name and lists who is still to go ("Thank you Malcolm for completing the retrospective! Still to go: Ala, Jimmy."). When the last person finishes, the thank-you leads the archive message.
- Every retrospective message (opened, thank-you, reminder, archived) ends with "Open SPMS:" and the address of the app the PM wrapped up from, so members get straight in.
- The last-day reminder now goes at 9:00 on the due day, in the PM's time zone, instead of 24 hours before the deadline (which was around midnight). Retrospectives already running keep the old timing.
- Hook update: `retro.pb.js` (via `epms/retro.js`). Collection update: `project_keys` gains `retro_remind_at` and `app_url`. The setup check asks live instances to upload the new hooks zip and update the collections.

## 0.17.1
- Setup guide (`#start`): the PocketBase Cloud part is now step by step, matching PocketBase Cloud's current portal: sign in with Google, create the instance from the PocketBase tab, copy the PM login from the instance's Settings page (Admin access), finish setup in SPMS, and add a card before day 7. Each step says what done looks like, and there is a fix for a brand-new address that doesn't answer yet.
- New "Is this safe?" box on the setup guide: no card for the first 7 days, the card starts a $0 Stripe subscription that is never charged, going over free limits pauses or slows the instance instead of billing, who runs PocketBase Cloud (an independent host, not the PocketBase project), what SPMS stores and where, how to export and delete, and the 30-day inactivity pause. Every point links to PocketBase Cloud's or PocketBase's own pages.
- The old guide said the PM sets the superuser password and that the free instance never sleeps; both were out of date and are corrected.
- The Claude and ChatGPT setup prompt follows the new steps. The home page price note and a new question explain the card the same way, and the hooks step in the PM setup card now says to Save and Deploy.

## 0.17.0
- New home page: skipper551.github.io/SPMS/ now opens the student landing page (screenshots of the app in action, how it works, features, price and questions) instead of the two-card welcome. It has a new Open source section with a link to the code on GitHub, a GitHub link in the header, and it can be found by search engines.
- Group links, personal links and the setup guide (`#start`) keep working at the same addresses, and a device that has already joined a project still opens straight into it. A member who leaves their last project on a device sees the home page again.
- The `/test` preview now forwards to the home page.

## 0.16.4
- New preview page at `/test` (skipper551.github.io/SPMS/test): a student-facing landing page with screenshots of the app in action, how it works, features, price and questions. It is hidden from search engines, not linked from the site, and leaves the current start page and setup guide unchanged, so it can be tried out before it replaces them.

## 0.16.3
- Board cards: the start and due dates no longer slide under the assignee's avatar on narrow cards. The avatars keep their size, and when the name and dates don't fit on one line the dates move to a second line.

## 0.16.2
- Board cards: the tags next to a task title (Everyone, Urgent, No lead, Behind) now stack in a column, with Everyone on top and the priority under it, instead of sitting side by side. On phones the side-by-side tags left long titles only a few letters wide.

## 0.16.1
- Setup guide: the Claude, ChatGPT and Copy prompt buttons are now small chips with the Claude and ChatGPT logos, placed above the first setup step.

## 0.16.0
- Setup guide: the "Set up SPMS for your group" page has Open in Claude and Open in ChatGPT buttons. Each opens a new chat already holding the setup steps, so the AI walks the PM through PocketBase Cloud, logging in, collections and hooks one step at a time. Copy the prompt pastes it anywhere else.

## 0.15.0
- Wrap up project: when the project is over, the PM chooses "Wrap up project" (project menu or Project settings) and sets a retrospective due date (3 days by default). Every open task is closed (the archive remembers which ones were still open), the board and project become read-only for everyone, and the group chat gets a message that the retrospective is open.
- Retrospective: everyone, the PM included, can review everyone else. Three scores from -2 to +2 (overall, quality of work, punctuality), with 0 meaning "not enough to say": you didn't work with them enough or see enough of their work. The quality step lists the person's tasks, each with a "Commend" button (with a small burst of confetti) for work that was really well done. PMs are also scored on organization, communication and fair task distribution. An optional comment is anonymous unless the reviewer chooses to show their name. Reviewing is optional (a skipped review counts as 0), everything is submitted once at the end, and it can't be changed afterwards. Drafts are kept on the device until then.
- Privacy: individual scores are never stored. Each submission is added straight into running totals per person, and anonymous comments are saved with no author and no timestamp. Members and the PM only ever get their own totals back, and only once the project is archived; the PM's app can only read feedback about PMs. None of the new collections can be read through the API.
- Ending: the retrospective ends as soon as everyone has submitted, or at the due date. A reminder goes to the group chat a day before, naming who hasn't finished, and a last message says the project is being archived.
- Archive: archived projects move to the bottom of the PM's project list with an "Archived" tag and stay open to every member. Each person sees their average scores with a fixed summary per score (for example "You were a bit behind schedule. You can improve next time."), how many teammates commended each of their tasks, the comments they got, and how the work was divided across the group.
- New hook file: `retro.pb.js` (with `epms/retro.js`, runs a check every 10 minutes). Hook updates: `todos.pb.js` (via `epms/todos.js`) and `ai.pb.js`. Collection update: `projects` gains `phase`, `retro_due`, `wrapped_at` and `archived_at`; `tasks` gains `closed_from`; `project_keys` gains `retro_reminded`; new `retro_submissions`, `retro_results` and `retro_comments`. The setup check asks live instances to upload the new hooks zip and update the collections.
- Tests: `npm run test:retro` checks the privacy rules, the read-only lock, the reminder and both ways of ending against a local PocketBase.

## 0.14.0
- Task priority: every task is Low, Normal, High or Urgent. The PM sets it in the task editor, and the task's lead can change it from the task details (helpers can't). Normal shows nothing, so tags only appear on tasks that stand out: a solid orange "Urgent", an outlined "High" and a quiet "Low", on the board, My tasks, task details and the Group tab. Urgent cards on the board also get an orange edge.
- Sorting: board columns, My tasks and the Group tab's "Up next" put urgent and high tasks first, then sort by due date. My tasks' summary line says how many urgent tasks you have, for example "4 tasks · 1 urgent · next due Thu 26 Nov".
- Updates: changing a task's priority shows under "Since your last visit" for its lead and helpers ("Pat marked Find 5 sources urgent").
- Import: task files take an optional `"priority"` (`low`, `normal`, `high`, `urgent`); the import preview shows it, and the Claude instructions and the task plan skill explain when to use it. The AI link's guide tells members' AIs to work on urgent and high tasks first.
- Existing tasks keep working: tasks saved before this have no priority and count as Normal.
- Hook update: `events.pb.js` (via `epms/events.js`), `todos.pb.js` (via `epms/todos.js`, to-dos never have a priority) and `ai.pb.js`. Collection update: `tasks` gains `priority`, and the access rule lets only the lead (or the PM) change it. The setup check asks live instances to upload the new hooks zip and update the collections.

## 0.13.0
- Review alerts: the PM can add an optional webhook in Project settings and get a short message (the task, who sent it, the project) whenever a member sends a task to review. Moving a task to Review yourself doesn't send one. Works with Discord, Slack, Teams Workflows, or any address that takes a JSON post, and has a "Send a test message" button. At most one alert per task every 10 minutes, and a failed alert never stops the member's submit. The address is stored with the project's private keys, so members and AIs can't see it.
- Hook update: `events.pb.js` (new `epms/review.js` helper). Collection update: `project_keys` gains `review_webhook`. The setup check asks live instances to upload the new hooks zip and update the collections.

## 0.12.0
- Clearer task leads. Every task has one lead who is accountable for it, and the app now says so everywhere:
  - My tasks: tasks you lead get a solid "You lead" tag and a blue edge down the left side; tasks you help on get a "Helping" tag and say "Led by Ola, you're helping". Your own lead tasks list your helpers as "Kuba helps you".
  - Task details: a box at the top says who is accountable, for example "You lead this task. You are accountable for getting it done: you start it, keep your helpers in the loop and send it to review", or "Ola leads this task and is accountable for it. You are helping".
  - PM board: the lead's face has a blue ring and is shown first, with "Ola leads +2" beside it (the full list on hover). A task with helpers but no lead gets a "No lead" tag.
  - Group tab: each person shows how many tasks they lead, and tasks they only help on say "Helping Ola".
  - Chat summaries and the import preview say "Ala leads" or "Ala leads, with Kuba".
- Phones: the tags on a My tasks card (You lead, Helping, Behind, status) sit on their own line above the title, so the title keeps the full width.
- Frontend only, no hook or collection changes, nothing stored changes.

## 0.11.4
- Footer: every page now says "Have an idea? You can suggest it here", where "here" opens the Ideas category of the project's GitHub Discussions in a new tab. Frontend only.

## 0.11.3
- Phones: the PM board scrolls left and right like on a computer, one column per swipe, with the next column peeking in so you can see there is more. It snaps to each column and the rest of the page stays still.
- Phones: tidier header. The logo and project menu sit on one line, the views (Board, Task view, Group or My tasks, Group) become one full-width switch, and the PM's buttons form an even two by two grid with New task first. Every button is at least 44px tall for easy tapping. Computers and tablets look exactly as before. Frontend only, no hook or collection changes.

## 0.11.2
- New logo: three group members joined together, with the PM highlighted in the app's blue. Shown next to "SPMS" in every page header, as the browser tab icon, and as the home-screen icon on iPhone and iPad (`apple-touch-icon.png`). Frontend only, no hook or collection changes.

## 0.11.1
- Phones: the PM board shows one column again instead of four side by side, and the page no longer scrolls sideways (broken since the quick to-dos box arrived in 0.8.0).
- Phones: text boxes use 16px text, so iPhone Safari no longer zooms the page in when you tap into one. Frontend only, no hook or collection changes.

## 0.11.0
- Renamed to SPMS, the Student Project Management System (previously EPMS, Educational Project Management Software): page titles, headings, the member welcome, the AI link's guide, the Claude skill (now `spms-task-plan`, downloaded as `spms-task-plan.zip`), the hooks download (`spms-hooks.zip`) and the docs.
- Kept unchanged so nothing breaks: the task file formats (`epms-tasks`, `epms-subtasks`), the AI link's `epms_ai_guide` field, the PIN hash salt, saved browser settings (`epms:` keys), the hooks' `epms` folder, the GitHub repository and the shared site address (skipper551.github.io/EPMS).
- Hook update: `ai.pb.js` (its guide now names SPMS). No collection changes.

## 0.10.0
- Take back from review: the lead or a helper can pull a task back from Review to In progress until the PM approves it, from the task card or the task's details. It shows in "Since your last visit" as taken back, not as sent back by the PM.
- The AI instructions are always one click away: "Show my AI instructions" under My tasks (as well as Set up my AI in the menu), and PMs get their own copy from Task view. Frontend only, no hook or collection changes.

## 0.9.1
- The `app` folder builds on its own, so PocketBase Cloud frontends that build from the repository work again. The setup check's schema now comes from a committed copy in `app/src/generated/`, which every full-repository build refreshes, and the hooks and skill zips fall back to their committed copies.

## 0.9.0
- Group tab: members can see where everyone is, with one card per person showing what they're working on, what's next, overdue, behind and blocked flags, what's waiting for review, steps ticked, and when they were last active. A name with open work and no activity for a week is highlighted. Tasks open read only, with notes. The PM gets the same view next to Board and Task view.

## 0.8.0
- Quick to-dos: small things anyone in the group can add, take and tick off, with no review, like booking a room or emailing the professor. They sit in a box beside the board and in the members' sidebar, and stay out of the plan, progress and updates. The PM can turn one into a full task. At most 30 open per project.
- Hooks: new `todos.pb.js`; `events.pb.js`, `subtasks.pb.js` and `ai.pb.js` updated. The setup check flags old copies.

## 0.7.1
- Guidelines can't be lost silently: after saving, SPMS checks the whole text was stored and says how much if not; unsaved changes are flagged, survive switching view or closing the tab, and leaving the page asks first.
- One subtask format everywhere: `{ "title": ... }` objects in the Paste from your AI placeholder, the import instructions and the task-plan skill, matching the AI link's guide. Plain strings still import.

## 0.7.0
- Task view for PMs: their own My tasks next to the Board (their tasks finish directly, no review), and "Viewing as" to preview any member's screen read only.

## 0.6.1 ([#9](https://github.com/Skipper551/EPMS/pull/9))
- The task-plan skill starts from the project's AI link, and asks for it if it hasn't been shared.
- "Copy instructions for Claude" includes the AI link.
- The footer shows the commit the site was built from; versions now follow pull requests.

## 0.6.0 ([#8](https://github.com/Skipper551/EPMS/pull/8))
- One shared SPMS site on GitHub Pages: PMs enter their PocketBase address at login, and links carry it.
- Setup check after login: one-click collections, hooks download with steps, version checks.
- Getting started checklist on new boards, and a start page with a setup guide.
- Chat updates list what's due in the next 3 days.

## 0.5.0 ([#7](https://github.com/Skipper551/EPMS/pull/7))
- 4-digit PINs: sign in on another device without the PM.

## 0.4.1 ([#6](https://github.com/Skipper551/EPMS/pull/6))
- Clearer help for Teams webhook addresses without a signature.
- The AI link carries a guide, including the subtask format.

## 0.4.0 ([#5](https://github.com/Skipper551/EPMS/pull/5))
- Subtasks, written by hand or with your AI, with progress on cards.
- Task start dates, set by the PM or the task's lead; Coming up section.

## 0.3.1 ([#4](https://github.com/Skipper551/EPMS/pull/4))
- The Doing column is called In progress.

## 0.3.0 ([#3](https://github.com/Skipper551/EPMS/pull/3))
- Custom blockers, activity log, Since your last visit, one-tap Behind, chat updates to Teams, Discord or Slack.
- Many blockers show as a count that expands.

## 0.2.0 ([#2](https://github.com/Skipper551/EPMS/pull/2))
- Claim your name once with personal links; access rules check who you are.
- Lead, helpers and whole-group tasks; optional group chat link.
- Renamed to SPMS and the Swim method; MIT licence; version in the footer.

## 0.1.0 ([#1](https://github.com/Skipper551/EPMS/pull/1))
- First version: PM board, member view, first visit and AI setup, task import from Claude.
