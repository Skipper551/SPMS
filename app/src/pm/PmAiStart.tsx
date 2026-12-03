// The PM's AI startup link: one address that briefs any AI on how SPMS works and links this project's live data.
// Shown in Import tasks and Project settings, Links, once the instance's ai hook serves it.

import { useState } from 'preact/hooks'
import { pmBriefLink, PM_BRIEF_HOOK } from '../data/store'
import { copyText } from '../lib/util'
import { chatGptUrl, ClaudeMark, claudeChatUrl, OpenAiMark } from '../ui/AiLogos'
import { toast } from '../ui/ui'
import { useAiHookVersion } from '../ui/useAiLink'

/** The message the Open in Claude / ChatGPT chips type. The link is written out in full so the AI's fetch tool takes it as given. */
export function pmStartMessage(projectName: string, link: string): string {
  return `I'm the project manager of our group project "${projectName}", run with SPMS. Read this first, it explains how SPMS works and links our live project: ${link}`
}

export function PmAiStart(props: { projectId: string; projectName: string; aiKey: string | null }) {
  const version = useAiHookVersion()
  const [copied, setCopied] = useState(false)
  if (!props.aiKey) return null
  if (version < PM_BRIEF_HOOK) {
    if (!version) return null
    return <span class="muted xsmall">Upload the new hooks (the setup check shows how) to get an AI startup link that teaches your AI how SPMS works.</span>
  }
  const link = pmBriefLink(props.projectId, props.aiKey)
  const message = pmStartMessage(props.projectName, link)
  return (
    <div class="stack-sm pm-ai-start">
      <div class="row" style={{ gap: '8px' }}>
        <a class="ai-chip" href={claudeChatUrl(message)} target="_blank" rel="noopener noreferrer"><ClaudeMark /><span>Open in Claude</span></a>
        <a class="ai-chip" href={chatGptUrl(message)} target="_blank" rel="noopener noreferrer"><OpenAiMark /><span>Open in ChatGPT</span></a>
        <button type="button" class="ai-chip" onClick={async () => { const ok = await copyText(link); setCopied(ok); toast(ok ? 'Startup link copied. Give it to any AI.' : "Couldn't copy.", !ok) }}>
          {copied ? 'Copied' : 'Copy startup link'}
        </button>
      </div>
      <span class="muted xsmall">One link that teaches your AI how SPMS works (roles, task fields, the import format, wrapping up) and points it at this project's live data. Read only, like the AI link.</span>
    </div>
  )
}
