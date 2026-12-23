// Page entrance and scroll reveal. Uses the Web Animations API, so app markup is untouched.
const calm = matchMedia('(prefers-reduced-motion: reduce)')
let lastPage = ''

// One short fade when the page changes, and a matching tab title.
function reveal() {
  const main = document.querySelector('.shell .main')
  if (!main) return
  const active = document.querySelector('.side-link.active')?.textContent.trim()
  const page = `${active}|${main.querySelector('h1')?.textContent}`
  if (page === lastPage) return
  lastPage = page
  document.title = active ? `${active} | Contexta` : 'Contexta'
  if (!calm.matches) main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 })
}

const bar = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'ctx-progress' }))
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight
  bar.style.scale = `${max > 0 ? Math.min(scrollY / max, 1) : 0} 1`
  document.querySelector('.shell')?.classList.toggle('is-scrolled', scrollY > 8)
}
addEventListener('scroll', onScroll, { passive: true })
new MutationObserver(() => { reveal(); onScroll() }).observe(document.getElementById('app'), { childList: true, subtree: true })
