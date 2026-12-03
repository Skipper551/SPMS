// The landing page at the site root (see member/main.ts). Opens screenshots larger on click, and hands over to the
// app when a link on the page changes the address to an app address such as #start.
import './landing.css'
import './zoom'

const ANCHORS = /^#(home|ai|how|features|open-source|built-with-ai|faq)?$/

window.addEventListener('hashchange', () => {
  if (ANCHORS.test(location.hash)) return
  // Open the app at the top, not at the spot the landing page was scrolled to.
  history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
  location.reload()
})

// A device that already joined a project gets a way back to it (the bare address opens the app again).
try {
  const saved = JSON.parse(localStorage.getItem('gh:member:sessions:v2') || '[]')
  const cta = document.querySelector('#landing .top-cta')
  if (Array.isArray(saved) && saved.length && cta) {
    const back = document.createElement('a')
    back.className = 'btn btn-soft'
    back.href = './'
    back.textContent = 'My project'
    cta.prepend(back)
  }
} catch {
  // No storage: nothing to go back to.
}
