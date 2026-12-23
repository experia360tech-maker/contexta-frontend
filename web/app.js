
/* Contexta web client. Published content and account data come from the mobile API. */
(() => {
  const API = (window.CONTEXTA_API_BASE || 'https://contexta-web-backend.onrender.com/api/mobile').replace(/\/+$/, '')
  const memory = {
    page: 'home', id: '', category: '', subject: '', exam: '', searchType: '', searchTerm: '', authMode: 'login',
    categories: [], knapps: [], news: [], affairs: [], progress: null, quiz: null, quizIndex: 0, knappsHasNext: false, newsHasNext: false,
      demoSections: {}, demoMode: false, contentMode: 'all',
    quizAnswers: [], answer: null, user: (() => { try { return JSON.parse(localStorage.getItem('contexta-user') || 'null') } catch { return null } })(),
    token: localStorage.getItem('contexta-token'), readerTab: 'what', note: null, busy: false,
    sidebarCollapsed: localStorage.getItem('contexta-sidebar-collapsed') === '1',
    theme: localStorage.getItem('contexta-theme') || 'system', onboardingStep: 0,
  }
  const readLocal = (key, fallback = []) => { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)) } catch { return fallback } }
  const writeLocal = (key, value) => localStorage.setItem(key, JSON.stringify(value))
  const resolvedTheme = () => memory.theme === 'system' ? (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : memory.theme
  document.documentElement.style.setProperty('--reader-font-size', `${Number(readLocal('contexta-preferences', {}).fontSize) || 18}px`)
  const esc = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
  const dateLabel = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''
  const headers = (extra = {}) => ({ Accept: 'application/json', ...(memory.token ? { Authorization: `Bearer ${memory.token}` } : {}), ...extra })
  const newsLanguage = () => readLocal('contexta-preferences', { language: 'en' }).language || 'en'
  function notify(message, tone = 'success') {
    let host = document.getElementById('contexta-toast-region')
    if (!host) { host = document.createElement('div'); host.id = 'contexta-toast-region'; host.className = 'toast-region'; host.setAttribute('aria-live', 'polite'); document.body.append(host) }
    const toast = document.createElement('div'); toast.className = `toast toast-${tone}`; toast.textContent = message; host.append(toast)
    window.setTimeout(() => { toast.classList.add('toast-leaving'); window.setTimeout(() => toast.remove(), 220) }, 3200)
  }
  async function setDailyReminder(enabled) {
    if (!enabled) {
      const preferences = readLocal('contexta-preferences', {})
      preferences.dailyReminder = false
      writeLocal('contexta-preferences', preferences)
      notify('Daily browser reminder disabled.')
      return renderPage()
    }
    if (!('Notification' in window)) return notify('This browser does not support notifications.', 'error')
    if (!window.isSecureContext) return notify('Browser reminders require HTTPS or localhost.', 'error')
    const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
    if (permission !== 'granted') return notify('Allow notifications in your browser to enable reminders.', 'error')
    const preferences = readLocal('contexta-preferences', {})
    preferences.dailyReminder = true
    writeLocal('contexta-preferences', preferences)
    notify('Daily reminder enabled for 9:00 AM while Contexta is open.')
    renderPage()
    checkDailyReminder()
  }
  function checkDailyReminder() {
    const preferences = readLocal('contexta-preferences', {})
    if (!preferences.dailyReminder || !('Notification' in window) || Notification.permission !== 'granted') return
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    if (now.getHours() === 9 && now.getMinutes() === 0 && localStorage.getItem('contexta-reminder-last') !== today) {
      new Notification('Contexta', { body: 'Your daily quiz is ready.' })
      localStorage.setItem('contexta-reminder-last', today)
    }
  }

  async function api(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      method: options.method || 'GET',
      headers: headers(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
    const value = await response.json().catch(() => null)
    if (!response.ok) { const error = new Error(value?.message || value?.error || `Request failed (${response.status})`); error.status = response.status; error.endpoint = `${API}${path}`; throw error }
    return value
  }

  const button = (label, action, cls = 'primary-button', attrs = '') => `<button class="${cls}" data-action="${action}" ${attrs}>${label}</button>`
  const tag = (label) => `<span class="tag">${esc(label || 'Contexta')}</span>`
  const paths = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', explore: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z',
    topics: 'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5', knapp: 'M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1v14',
    target: 'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5a4 4 0 100 8 4 4 0 000-8z', news: 'M3 5h18v14H3zM7 9h4v4H7zM14 9h4M14 13h4M7 16h11',
    mark: 'M6 3h12v18l-6-4-6 4z', quiz: 'M8 4H5v17h14V4h-3M8 2h8v4H8zM8 11h8M8 15h6', user: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-4 4-6 8-6s7 2 8 6',
    gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', bell: 'M6 9a6 6 0 0112 0c0 7 2 8 2 8H4s2-1 2-8M10 21h4', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5',
    mail: 'M3 5h18v14H3zM3 6l9 7 9-7', lock: 'M5 10h14v11H5zM8 10V7a4 4 0 118 0v3', eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', eyeOff: 'M3 3l18 18M10.6 6.2A10 10 0 0112 6c6.5 0 10 6 10 6a16 16 0 01-3.2 3.7M6.2 6.7C3.5 8.2 2 12 2 12s3.5 6 10 6c1.4 0 2.6-.3 3.7-.8',
    play: 'M7 4l13 8-13 8z', bolt: 'M13 2L4 13h7l-1 9 10-13h-7z', brain: 'M12 4a4 4 0 00-7 3 4 4 0 00-1 7 4 4 0 004 6h4zM12 4a4 4 0 017 3 4 4 0 011 7 4 4 0 01-4 6h-4zM8 8v2m8-2v2m-8 4h2m4 0h2', users: 'M16 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M9.5 11a4 4 0 100-8 4 4 0 000 8zM20 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75', leaf: 'M20 4c-9 0-15 3-15 10a6 6 0 006 6c7 0 9-7 9-16zM4 20c3-5 6-7 11-10',
    landmark: 'M3 21h18M5 21V10h14v11M3 10h18L12 3zM9 13v5m6-5v5', coins: 'M5 6c0-2 3-3 6-3s6 1 6 3-3 3-6 3-6-1-6-3zM5 6v4c0 2 3 3 6 3m6-7v4M3 14c0-2 3-3 6-3s6 1 6 3-3 3-6 3-6-1-6-3zM3 14v4c0 2 3 3 6 3s6-1 6-3v-4m0 1c3 0 6-1 6-3V8', chart: 'M4 20V11m5 9V5m5 15v-6m5 6V3M2 20h20', globe: 'M12 22a10 10 0 100-20 10 10 0 000 20zM2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20', beaker: 'M9 3h6M10 3v7l-6 10a1 1 0 001 1h14a1 1 0 001-1l-6-10V3M7 15h10', scale: 'M12 3v18M5 7h14M5 7l-3 6h6zM19 7l-3 6h6zM7 21h10', edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L8 18l-4 1 1-4z'
  }
  const icon = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`
  function shell(content, active = memory.page) {
    const current = active === 'auth' ? 'home' : active === 'explore' ? (memory.section || 'explore') : active
    const name = memory.user?.name || readLocal('contexta-display-name', '') || 'Guest reader'
    const accountInitials = name.split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase() || 'GR'
    const item = ([key, ic, label]) => `<button class="side-link ${current === key ? 'active' : ''}" ${current === key ? 'aria-current="page"' : ''} ${['topics', 'knapp', '5w1h'].includes(key) ? `data-action="section" data-section="${key}"` : `data-action="nav" data-page="${key}"`}>${icon(ic)}<span>${label}</span></button>`
    const discover = [['home','home','Home'],['explore','explore','Explore'],['5w1h','target','Topic'],['briefing','news','Daily Briefing']]
    const learning = [['knowledge','mark','My Knowledge'],['quiz','quiz','Quizzes'],['profile','user','Profile'],['settings','gear','Settings']]
    const headerLinks = [['home','Home','home'],['explore','Explore','explore'],['5w1h','Topic','5w1h'],['briefing','Daily Briefing','briefing'],['quiz','Quizzes','quiz']]
    return `<div class="shell ${memory.page === 'auth' ? 'auth-shell' : ''} ${memory.page === 'profile' ? 'profile-shell' : ''}" data-theme="${resolvedTheme()}">
      <aside class="side">
        <button class="side-brand" data-action="nav" data-page="home"><span class="side-logo">${icon('knapp')}</span><span><b>Contexta<i>.</i></b><small>Know more. Understand better.</small></span></button>
        <nav aria-label="Main navigation"><p>DISCOVER</p>${discover.map(item).join('')}<p>YOUR LEARNING</p>${learning.map(item).join('')}</nav>
        <div class="side-promo"><b>Make it yours.</b><span>Choose the subjects you’re curious about to tailor your daily feed.</span><button data-action="nav" data-page="settings">Personalize feed</button></div>
        <button class="side-user" data-action="nav" data-page="${memory.user ? 'profile' : 'auth'}"><i>${esc(name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase())}</i><span><b>${esc(name)}</b><small>${memory.user ? 'View profile' : 'Sign in to sync'}</small></span></button>
      </aside>
      <div class="workspace">
        <header class="topbar">
          <button class="top-brand" data-action="nav" data-page="home"><span class="top-brand-mark">${icon('knapp')}</span><span class="top-brand-copy"><b>Contexta<i>.</i></b><small>Know more. Understand better.</small></span></button>
          <nav class="header-links" aria-label="Primary navigation">${headerLinks.map(([key, label, page]) => `<button class="${(['topics','knapp','5w1h'].includes(key)) ? (current === page ? 'active' : '') : (current === page) ? 'active' : ''}" ${['topics','knapp','5w1h'].includes(key) ? `data-action="section" data-section="${page}"` : `data-action="nav" data-page="${page}"`}>${label}</button>`).join('')}</nav>
          <form class="global-search" id="global-search-form" role="search">${icon('search')}<input name="query" id="global-search" value="${memory.page === 'search' ? esc(memory.searchTerm) : ''}" placeholder="Search topics, articles, quizzes…" autocomplete="off" aria-label="Search topics, articles and quizzes"/><kbd>⌘ K</kbd></form>
          <div class="top-actions"><span class="header-date">${new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' })}</span><button class="square" aria-label="Unread topics" data-action="knowledge-tab" data-tab="unread">${icon('bell')}</button><button class="square profile-account-button ${memory.user ? 'show-initials' : ''}" aria-label="${memory.user ? `Profile for ${esc(name)}` : 'Sign in'}" title="${memory.user ? esc(name) : 'Sign in'}" data-action="nav" data-page="${memory.user ? 'profile' : 'auth'}">${memory.user ? `<span class="top-account-initials">${esc(accountInitials)}</span>` : `${icon('user')} Sign in`}</button></div>
        </header>
        <main class="main main-page-${memory.page}">${content}<footer class="footer site-footer">
          <div class="footer-main"><section class="footer-about"><button class="footer-brand" data-action="nav" data-page="home"><span>${icon('knapp')}</span><strong>Contexta<i>.</i></strong></button><b class="footer-tagline">Know more. Understand better.</b><p>A modern knowledge hub with bite-sized explainers, 5W1H analysis, quizzes, and daily briefings — all in one place.</p><div class="footer-socials" aria-label="Explore Contexta"><button data-action="nav" data-page="explore" aria-label="Explore topics">${icon('explore')}</button><button data-action="nav" data-page="quiz" aria-label="Quizzes">${icon('quiz')}</button><button data-action="nav" data-page="knowledge" aria-label="My Knowledge">${icon('mark')}</button></div></section>
            <nav class="footer-column" aria-label="Explore"><h3>Explore</h3><button data-action="nav" data-page="home">Home</button><button data-action="nav" data-page="explore">Explore topics</button><button data-action="nav" data-page="briefing">Daily briefing</button><button data-action="nav" data-page="news">News archive</button><button data-action="section" data-section="5w1h">5W1H analysis</button></nav>
            <nav class="footer-column" aria-label="Resources"><h3>Resources</h3><button data-action="nav" data-page="quiz">Quizzes</button><button data-action="nav" data-page="knowledge">My Knowledge</button><button data-action="nav" data-page="stories">Story timelines</button><button data-action="nav" data-page="revision">Smart revision</button><button data-action="nav" data-page="views-360">360° views</button></nav>
            <nav class="footer-column" aria-label="Support"><h3>Support</h3><button data-action="settings-help">Help &amp; feedback</button><button data-action="nav" data-page="settings">Settings</button><button data-action="nav" data-page="profile">Account</button><button data-action="nav" data-page="auth">Sign in</button></nav>
            <section class="footer-contact"><h3>Get in touch</h3><p>Looking for help with your account or learning space?</p><button class="footer-contact-button" data-action="settings-help">${icon('mail')}<span>Help &amp; feedback</span><b>→</b></button><small>Support contact options are not connected yet.</small></section>
          </div><div class="footer-landscape" aria-hidden="true"><span class="footer-wave wave-one"></span><span class="footer-wave wave-two"></span><span class="footer-landmark book-landmark">${icon('knapp')}</span><span class="footer-city">▂ ▅ ▃ ▇ ▄ ▂ ▆ ▃ ▅</span><span class="footer-landmark cap-landmark">✦</span></div>
          <div class="footer-bottom"><span>© ${new Date().getFullYear()} <b>Contexta.</b> All rights reserved.</span><div><button data-action="nav" data-page="home">About Contexta</button><button data-action="nav" data-page="settings">Settings &amp; preferences</button></div></div></footer></main>
      </div>
    </div>`
  }
  function render(content, active) { window.__contextaRender(shell(content, active)) }
  function empty(title, body) { return `<div class="empty-state"><span class="brand-mark">C</span><h3>${esc(title)}</h3><p>${esc(body)}</p></div>` }
  function errorBox(error, retry = '') { return `<div class="error-state"><b>Could not load this right now.</b><p>${esc(error?.message || 'Check your connection and try again.')}</p>${error?.endpoint ? `<small class="error-endpoint">${esc(error.endpoint)}</small>` : ''}${retry ? button('Retry', retry, 'quiet-button') : ''}</div>` }
  function pageHead(eyebrow, title, description = '') { return `<div class="page-head"><div><div class="kicker">${esc(eyebrow)}</div><h1>${esc(title)}</h1></div>${description ? `<p>${esc(description)}</p>` : ''}</div>` }
  function categoryGlyph(category) {
    const value = `${category.name || ''} ${category.id || ''} ${category.icon || ''}`.toLowerCase()
    const name = /politic|government|landmark/.test(value) ? 'landmark' : /budget|econom|money|finance/.test(value) ? 'coins' : /business|market|chart/.test(value) ? 'chart' : /environment|climate|leaf/.test(value) ? 'leaf' : /society|social|user/.test(value) ? 'users' : /world|earth|globe/.test(value) ? 'globe' : /science|research|beaker/.test(value) ? 'beaker' : /law|scale/.test(value) ? 'scale' : /tech|cpu/.test(value) ? 'gear' : null
    return name ? icon(name) : '◇'
  }
  const catName = (id) => memory.categories.find((c) => c.id === id)?.name || id || 'Topic'
  function topicCard(item) {
    const label = (memory.page === 'explore' && { knapp: 'Knapp', '5w1h': 'Topic' }[memory.section]) || 'Read'
    const saved = isBookmarked('knapp', item.id)
    return `<article class="card topic-card"><button class="topic-image" data-action="open-knapp" data-id="${esc(item.id)}" style="background-image:url('${esc(item.imageUrl || '')}')" aria-label="Open ${esc(item.title)}"></button><span class="badge-cat">${esc(catName(item.categoryId))}</span><button class="save ${saved ? 'on' : ''}" data-action="bookmark" data-id="${esc(item.id)}" aria-label="${saved ? 'Remove bookmark' : 'Bookmark'}">${icon('mark')}</button><div class="topic-card-body"><h3>${esc(item.title)}</h3><p>${esc(item.summary)}</p><div class="topic-foot"><span>${Number(item.readTimeMin) || 0} min read · ${esc(catName(item.categoryId))}</span><button class="text-button" data-action="open-knapp" data-id="${esc(item.id)}">${label}</button></div></div></article>`
  }
  function newsCard(item) {
    return `<article class="card news-card">${item.demo ? '<span class="sample-tag">SAMPLE</span>' : ''}<button class="news-image" data-action="open-news" data-id="${esc(item.id)}" style="background-image:url('${esc(item.imageUrl || '')}')" aria-label="Open ${esc(item.headline)}"></button><div class="news-card-body"><span class="news-source">${esc(item.categoryId || 'LATEST')} · ${esc(item.source)}</span><h3>${esc(item.headline)}</h3><p>${esc(item.snippet || 'Read the original report for the full story.')}</p><div class="topic-foot"><span>${dateLabel(item.publishedAt)}</span><button class="text-button" data-action="open-news" data-id="${esc(item.id)}">Open brief →</button></div></div></article>`
  }
  function progressLabel() {
    const activity = readLocal('contexta-activity', { reads: [], quizzes: [] })
    const day = new Date().toISOString().slice(0, 10)
    const activeDates = Object.entries(activity.days || {}).filter(([, value]) => value.read || value.quiz).map(([key]) => key).sort().reverse()
    let cursor = new Date()
    if (!activeDates.includes(cursor.toISOString().slice(0, 10))) cursor.setDate(cursor.getDate() - 1)
    let streak = 0
    while (activeDates.includes(cursor.toISOString().slice(0, 10))) { streak += 1; cursor.setDate(cursor.getDate() - 1) }
    return { reads: activity.reads || [], quizzes: activity.quizzes || [], xp: activity.xp || 0, streak, mission: (activity.days || {})[day] || { read: false, quiz: false } }
  }
  function homeView() {
    const featuredIndex = memory.knapps.length ? (memory.featureIndex || 0) % memory.knapps.length : 0
    const featured = memory.knapps[featuredIndex]
    const interests = readLocal('contexta-preferences', {}).interests || []
    const picks = memory.knapps.filter((item) => item.id !== featured?.id && (!interests.length || interests.includes(item.categoryId))).slice(0, 3)
    const activity = progressLabel()
    const completed = Number(Boolean(activity.mission.read)) + Number(Boolean(activity.mission.quiz))
    const categoryPriority = ['politics', 'economy', 'science', 'environment', 'society', 'technology']
    const categoryRank = (category) => {
      const name = String(category.name || '').toLowerCase()
      const aliases = [
        ['politics', 'policy', 'government'],
        ['economy', 'economic', 'budget', 'business', 'finance'],
        ['science', 'research'],
        ['environment', 'climate', 'nature'],
        ['society', 'social', 'world'],
        ['technology', 'tech', 'digital']
      ]
      const index = aliases.findIndex((terms) => terms.some((term) => name.includes(term)))
      return index < 0 ? categoryPriority.length : index
    }
    const categories = memory.categories.slice().sort((a, b) => categoryRank(a) - categoryRank(b)).slice(0, 6)
    const findCategory = (...terms) => categories.find((category) => terms.some((term) => String(category.name || '').toLowerCase().includes(term)))
    const pathCategories = [findCategory('environment', 'climate'), findCategory('economy', 'budget', 'business'), findCategory('technology', 'science')].filter(Boolean)
    for (const category of categories) if (pathCategories.length < 3 && !pathCategories.some((item) => item.id === category.id)) pathCategories.push(category)
    const pathItemFor = (category) => memory.knapps.find((item) => item.categoryId === category?.id)
    const week = Array.from({ length: 7 }, (_, offset) => { const date = new Date(); date.setHours(12, 0, 0, 0); date.setDate(date.getDate() - 6 + offset); const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; const record = readLocal('contexta-activity', {}).days?.[key]; return `<span class="week-day ${record?.read || record?.quiz ? 'week-day-done' : ''} ${offset === 6 ? 'week-day-today' : ''}"><small>${date.toLocaleDateString(undefined, { weekday: 'short' })}</small><b>${date.getDate()}</b></span>` }).join('')
    const previewTitle = featured ? esc(featured.title) : 'Discover a new idea today'
    const previewImage = featured?.imageUrl ? `style="--preview-image:url('${esc(featured.imageUrl)}')"` : ''
    const homePreview = `<div class="home-preview-stage" aria-label="Contexta learning dashboard preview"><div class="preview-orbit"></div><div class="preview-laptop"><div class="preview-screen"><div class="preview-topline"><b><span>◒</span> Contexta</b><span class="preview-search">⌕ &nbsp; Search topics, articles, quizzes…</span><i>◉</i></div><div class="preview-ui"><div class="preview-nav"><b>⌂ &nbsp; Home</b><span>◇ &nbsp; Explore</span><span>▱ &nbsp; Topics</span><span>◎ &nbsp; 5W1H</span></div><div class="preview-main"><strong>Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}!</strong><small>Continue your learning journey</small><button class="preview-story" data-action="${featured ? 'open-knapp' : 'nav'}" ${featured ? `data-id="${esc(featured.id)}"` : 'data-page="explore"'} ${previewImage}><span>IN FOCUS</span><b>${previewTitle}</b><small>${featured ? `${Number(featured.readTimeMin) || 0} min read · ${esc(catName(featured.categoryId))}` : 'Explore published topics'}</small></button><div class="preview-topics"><span>⌂<small>Politics</small></span><span>▥<small>Economy</small></span><span>✣<small>Science</small></span><span>♧<small>Environment</small></span></div></div><div class="preview-mission"><b>Daily Mission</b><span class="preview-ring">${completed}/2</span><small>Read one article</small><small>Complete today’s quiz</small><i>Learning streak · ${activity.streak} days</i></div></div></div><div class="preview-laptop-base"></div></div><div class="preview-phone"><div class="phone-camera"></div><b>◒ Contexta</b><span>Good morning!</span><div class="phone-story" ${previewImage}><small>IN FOCUS</small><b>${previewTitle}</b><i>${featured ? `${Number(featured.readTimeMin) || 0} min read` : 'Start exploring'}</i></div><div class="phone-bottom"><span>⌂<small>Home</small></span><span>⌕<small>Explore</small></span><span>▱<small>My notes</small></span></div></div></div>`
    const picksContent = picks.length ? picks.map(topicCard).join('') : memory.loading ? '<span class="skeleton skeleton-topic"></span>'.repeat(3) : memory.loadErrors?.knapps ? errorBox(memory.loadErrors.knapps, 'reload-base') : empty('No other published topics yet', 'New topics will appear here as they are published.')
    const pathAction = (category, item) => item ? `data-action="open-knapp" data-id="${esc(item.id)}"` : `data-action="category" data-id="${esc(category.id)}"`
    const pathCard = (category, large = false) => { const item = pathItemFor(category); const image = item?.imageUrl ? `style="--path-image:url('${esc(item.imageUrl)}')"` : ''; const title = esc(item?.title || `${category.name} in context`); const summary = esc(item?.summary || `Explore explainers and current perspectives on ${String(category.name).toLowerCase()}.`); return `<button class="home-path-card ${large ? 'featured-path' : ''}" ${pathAction(category, item)} ${image}><span class="path-image"></span><span class="path-copy"><small>LEARNING PATH</small><b>${title}</b><em>${summary}</em>${large ? '<strong>Start path&nbsp; →</strong>' : ''}</span><span class="path-arrow">→</span></button>` }
    const pathCards = pathCategories.slice(0, 3)
    const pathContent = pathCards.length ? `<div class="home-path-feature">${pathCard(pathCards[0], true)}</div><div class="home-path-list">${pathCards.slice(1).map((category) => pathCard(category)).join('')}</div>` : `<div class="home-path-empty">${empty('Learning paths are coming soon', 'Explore a subject to start building your learning journey.')}</div>`
    const resumeTitle = memory.progress?.item?.title || featured?.title || 'Explore a topic'
    const resumeAction = memory.progress?.item ? 'resume' : featured ? 'open-knapp' : 'nav'
    const resumeAttrs = memory.progress?.item ? '' : featured ? `data-id="${esc(featured.id)}"` : 'data-page="explore"'
    const resumePercent = memory.progress?.item ? Math.round(Number(memory.progress.scrollPercent) || 0) : 0
    const streakLabel = `${activity.streak} ${activity.streak === 1 ? 'day' : 'days'}`
    return `<section class="home-hero"><div class="home-hero-copy"><span class="home-hero-kicker">YOUR KNOWLEDGE HUB</span><h1>Learn in context.<br/>Build real<br/><em>understanding.</em></h1><p>Bite-sized explainers, 5W1H analysis, quizzes, and daily briefings — all in one place.</p><div class="home-hero-actions">${button('Start learning&nbsp; →', featured ? 'open-knapp' : 'nav', 'primary-button', featured ? `data-id="${esc(featured.id)}"` : 'data-page="explore"')}${button('Explore topics', 'nav', 'quiet-button', 'data-page="explore"')}</div><div class="home-hero-points"><span>${icon('topics')} Structured learning</span><span>${icon('bolt')} Quick explainers</span><span>${icon('brain')} AI-powered guidance</span></div></div>${homePreview}</section>
      <section class="home-stats" aria-label="Your learning at a glance"><div><span class="stat-icon">${icon('knapp')}</span><span><b>${memory.loading ? '…' : memory.categories.length}</b><small>Subjects</small></span></div><div><span class="stat-icon">${icon('topics')}</span><span><b>${memory.loading ? '…' : memory.knapps.length}</b><small>Topics loaded</small></span></div><div><span class="stat-icon">${icon('play')}</span><span><b>${memory.loading ? '…' : memory.news.length}</b><small>Briefs ready</small></span></div><div><span class="stat-icon">${icon('users')}</span><span><b>${activity.reads.length}</b><small>Topics read</small></span></div><div><span class="stat-icon">${icon('target')}</span><span><b>${completed}/2</b><small>Daily goals</small></span></div></section>
      <section class="home-path-section"><div class="home-interest-heading"><div><h2>Featured Learning Paths</h2><p>Curated topic journeys for deeper, end-to-end understanding.</p></div>${button('Explore all paths&nbsp; →', 'nav', 'text-button', 'data-page="explore"')}</div>${pathContent}</section>
      <section class="home-why-strip"><div><h2>Why choose <em>Contexta?</em></h2><p>A smarter, simpler way to keep learning and stay informed.</p></div><div class="why-strip-points"><span>${icon('topics')}<b>Deeper<br/>understanding</b></span><span>${icon('target')}<b>Practice &amp;<br/>reinforce</b></span><span>${icon('users')}<b>Personalized<br/>learning</b></span><span>${icon('bolt')}<b>Real-world<br/>context</b></span></div></section>
      <div class="home-layout home-reference-layout"><section class="home-main-column">
        <button class="resume-banner" data-action="${resumeAction}" ${resumeAttrs}><span class="resume-mark">${icon('knapp')}</span><span><b>Continue reading</b><small>${esc(resumeTitle)} · ${resumePercent}% complete</small></span><strong>Resume&nbsp; →</strong></button>
        <section class="section"><div class="section-heading"><h2>Today’s picks</h2>${button('View all&nbsp; →', 'nav', 'text-button', 'data-page="explore"')}</div><div class="home-picks-grid">${picksContent}</div></section>
      </section><aside class="home-rail">
        <section class="card rail-card daily-mission-card"><div class="section-heading"><h2>Daily mission</h2><span class="rail-progress">${completed}/2</span></div><div class="mission-hero"><span class="mission-ring">${completed}/2</span><div><strong>Your learning goal</strong><small>${completed === 2 ? 'Today’s goal is complete.' : `${2 - completed} activities left today.`}</small></div></div><div class="mission-checklist"><span class="${activity.mission.read ? 'done' : ''}">${activity.mission.read ? '☑' : '▢'} &nbsp; Read one article</span><span class="${activity.mission.quiz ? 'done' : ''}">${activity.mission.quiz ? '☑' : '▢'} &nbsp; Complete today’s quiz</span></div>${button(activity.mission.read ? 'Take the daily quiz&nbsp; →' : 'Continue learning&nbsp; →', activity.mission.read ? 'quiz' : (featured ? 'open-knapp' : 'nav'), 'primary-button rail-action', activity.mission.read ? '' : `data-id="${featured ? esc(featured.id) : ''}" data-page="explore"`)}</section>
        <section class="card rail-card streak-card"><span class="streak-icon">♨</span><span><b>Learning streak</b><strong>${streakLabel}</strong></span><button data-action="nav" data-page="knowledge" aria-label="Open learning history">▦</button><div class="week-strip">${week}</div></section>
      </aside></div>`
  }
  function onboardingView() {
    const selected = readLocal('contexta-preferences', {}).interests || []
    const intro = [
      ['Discover knowledge in a structured way', 'Explore Knapps, learn deeply and grow every day.', '✦'],
      ['Understand every side of a story', 'Use What, Why, When, Where, Who and How to build context.', '◎'],
      ['Test and remember more', 'Take short quizzes, save what matters and track your progress.', '✓'],
    ]
    if (memory.onboardingStep < intro.length) {
      const [title, body, symbol] = intro[memory.onboardingStep]
      return `<section class="onboarding-welcome"><button class="text-button onboarding-skip" data-action="onboard-skip">Skip</button><div class="onboarding-art"><span>${symbol}</span><i></i><b></b></div><div class="kicker">WELCOME TO CONTEXTA · ${memory.onboardingStep + 1} OF ${intro.length}</div><h1>${esc(title)}</h1><p>${esc(body)}</p><div class="onboarding-dots">${intro.map((_, index) => `<span class="${index === memory.onboardingStep ? 'active' : ''}"></span>`).join('')}</div><div class="toolbar">${button('Next', 'onboard-next', 'primary-button')}${button('Choose interests', 'onboard-skip', 'quiet-button')}</div></section>`
    }
    return `${pageHead('WELCOME TO CONTEXTA', 'Learn in context.', 'A calmer way to follow the news and understand the ideas behind it.')}
      <div class="content-layout"><section class="card reader-card"><div class="kicker">YOUR PERSONAL LIBRARY</div><h2 style="color:var(--navy);font-size:24px;margin:10px 0">Choose what you want to explore</h2><p style="color:var(--muted);font-size:12px">Pick a few interests to shape your recommended topics. You can change them any time.</p><div class="chip-row" style="flex-wrap:wrap">${memory.categories.map((category) => `<button class="chip ${selected.includes(category.id) ? 'active' : ''}" data-action="interest-toggle" data-id="${esc(category.id)}">${esc(category.name)} ${selected.includes(category.id) ? '✓' : '+'}</button>`).join('')}</div><div class="toolbar">${button('Continue to Contexta →', 'onboarding-finish', 'primary-button')}${button('Skip for now', 'onboarding-skip', 'quiet-button')}</div></section><aside class="card side-card"><span style="font-size:34px;color:var(--orange)">✳</span><h3>Read. Understand. Remember.</h3><p class="callout">Explore published topics, browse live news, and keep your learning together.</p></aside></div>`
  }
  function exploreView() {
    const categories = memory.categories.map((category) => `<button class="chip ${memory.category === category.id ? 'active' : ''}" data-action="category" data-id="${esc(category.id)}">${esc(category.name)}</button>`).join('')
    const source = memory.category ? (memory.categoryKnapps || memory.knapps.filter((item) => item.categoryId === memory.category)) : memory.knapps
    const topics = [...source].sort((a, b) => memory.topicSort === 'title' ? String(a.title).localeCompare(String(b.title)) : memory.topicSort === 'duration' ? Number(a.readTimeMin || 0) - Number(b.readTimeMin || 0) : 0)
    const section = memory.section || 'explore'
    const [title, intro] = { explore: ['Explore', 'Discover topics across your favorite subjects.'], topics: ['Topics', 'Read stories and build a deeper understanding of what matters.'], knapp: ['Knapp', 'Get the key points in a few minutes, then explore the full context.'], '5w1h': ['Topic', 'Explore the key questions behind every story.'] }[section]
    const subjectCards = memory.categories.length ? memory.categories.map((c) => { const n = memory.knapps.filter((k) => k.categoryId === c.id).length; return `<button class="explore-subject-card" data-action="category" data-id="${esc(c.id)}"><span class="explore-subject-icon">${categoryGlyph(c)}</span><span class="explore-subject-copy"><b>${esc(c.name)}</b><small>${n} topic${n === 1 ? '' : 's'}</small></span><span class="explore-subject-arrow" aria-hidden="true">→</span></button>` }).join('') : empty('No subjects available', 'Published subjects will appear here.')
    if (section === 'explore' && !memory.category) return `<div class="explore-subject-grid">${subjectCards}</div>`
    const introBlock = section === 'explore' ? `<div class="explore-category-heading"><button data-action="category" data-id="">← All subjects</button><h1>${esc(memory.categories.find((c) => c.id === memory.category)?.name || 'Explore')}</h1></div>` : `<div class="title-row"><div><h1>${title}</h1><p>${intro}</p></div><button class="quiet-button" data-action="nav" data-page="settings">My interests</button></div>`
    return `${introBlock}
      ${section === 'explore' ? '' : `<div class="chip-row"><button class="chip ${!memory.category ? 'active' : ''}" data-action="category" data-id="">All topics</button>${categories}</div>`}
      ${section === 'explore' ? `<div class="content-modes" aria-label="Learning format">${[['all','Articles'],['knapp','Knapp'],['5w1h','5W1H'],['quiz','Quiz']].map(([mode,label]) => `<button class="content-mode ${memory.contentMode === mode ? 'active' : ''}" data-action="quick-format" data-mode="${mode}">${label}</button>`).join('')}</div>` : ''}
      <div class="section-heading"><h2>${memory.category ? esc(memory.categories.find((x) => x.id === memory.category)?.name || 'Topics') : 'Latest topics'}</h2><label class="sort-control">Sort <select id="topic-sort"><option value="recent" ${!memory.topicSort || memory.topicSort === 'recent' ? 'selected' : ''}>Recently published</option><option value="title" ${memory.topicSort === 'title' ? 'selected' : ''}>Title</option><option value="duration" ${memory.topicSort === 'duration' ? 'selected' : ''}>Reading time</option></select></label></div>
      ${memory.exploreError ? errorBox(memory.exploreError, 'reload-category') : ''}<p class="result-count">${topics.length} loaded</p>
      <div class="card-grid">${topics.length ? topics.map(topicCard).join('') : empty('No topics in this subject', 'Try another category or check back after more topics are published.')}</div>
      ${memory.knappsHasNext ? `<div class="toolbar">${button('Load more topics', 'more-knapps', 'quiet-button')}</div>` : ''}
      <section class="section journey-section"><div class="section-heading"><h2>More ways to learn</h2></div><div class="journey-grid">${[['current-affairs','◷','Current affairs','Exam-ready updates'],['briefing','▤','Daily briefing','Five stories to know'],['news','◉','News archive','Browse published news'],['stories','◎','Story timelines','Follow developments'],['revision','↻','Smart revision','Review missed questions'],['exam-mode','⌖','Exam mode','Personalize preparation'],['daily-challenge','✦','Daily challenge','Learn with the community'],['views-360','◉','360° views','Explore immersive topics']].map(([page,icon,title,caption]) => `<button class="journey-tile" data-action="nav" data-page="${page}"><span>${icon}</span><b>${title}</b><small>${caption}</small><i>›</i></button>`).join('')}</div></section>`
  }
  function searchView() {
    const filters = [['', 'All'], ['knapp', 'Topics'], ['news', 'News'], ['current-affairs', 'Current affairs']]
    const results = memory.searchResults || []
    const recent = readLocal('contexta-recent-searches', [])
    return `${pageHead('FIND YOUR CONTEXT', 'Search', 'Search live topics, news briefs and current affairs.')}
      <form class="toolbar" id="search-form"><label class="search-box"><span>⌕</span><input name="query" id="search-input" value="${esc(memory.searchTerm)}" placeholder="Search by topic, question or headline" minlength="2"/><button class="icon-button" type="submit">Search</button></label></form>
      <div class="chip-row">${filters.map(([value, label]) => `<button class="chip ${memory.searchType === value ? 'active' : ''}" data-action="search-type" data-type="${value}">${label}</button>`).join('')}</div>
      ${!memory.searchTerm && recent.length ? `<div class="section"><div class="section-heading"><h2>Recent searches</h2></div><div class="chip-row">${recent.map((term) => `<button class="chip" data-action="recent-search" data-query="${esc(term)}">↻ ${esc(term)}</button>`).join('')}</div></div>` : ''}
      <div class="card">${memory.searchTerm.length < 2 ? empty('Search the Contexta library', 'Enter at least two characters to begin.') : memory.searchBusy ? '<div class="loading">Searching live Contexta content…</div>' : memory.searchError ? errorBox(memory.searchError) : results.length ? results.map(resultRow).join('') : empty('No matching content', 'Try another keyword or content filter.')}</div>`
  }
  function resultRow(item) {
    const type = item.kind || 'knapp'
    const title = item.title || item.headline
    const action = type === 'news' ? 'open-news' : type === 'current-affairs' ? 'open-affair' : 'open-knapp'
    return `<div class="result-row"><div class="result-image" ${item.imageUrl ? `style="background-image:url('${esc(item.imageUrl)}')"` : ''}></div><div class="result-main"><span class="result-type">${esc(type)}</span><h3>${esc(title)}</h3><p>${esc(item.summary || item.snippet || '')}</p></div><button class="text-button" data-action="${action}" data-id="${esc(item.id)}">Open →</button></div>`
  }
  const titleRow = (t, p, side = '') => `<div class="title-row"><div><h1>${t}</h1><p>${p}</p></div>${side}</div>`
  function briefCard(item) {
    return `<article class="card topic-card"><button class="topic-image" data-action="open-news" data-id="${esc(item.id)}" style="background-image:url('${esc(item.imageUrl || '')}')" aria-label="Open ${esc(item.headline)}"></button><span class="badge-cat">${esc(catName(item.categoryId || 'Latest'))}</span><button class="save ${isBookmarked('news', item.id) ? 'on' : ''}" data-action="bookmark-news" data-id="${esc(item.id)}" aria-label="Bookmark">${icon('mark')}</button><div class="topic-card-body"><h3>${esc(item.headline)}</h3><p class="clamp">${esc(item.snippet || '')}</p><div class="topic-foot"><span>${esc(item.source)}</span><button class="text-button" data-action="open-news" data-id="${esc(item.id)}">Read brief</button></div></div></article>`
  }
  function newsView() {
    const list = memory.news.filter((n) => !memory.category || n.categoryId === memory.category)
    return `${titleRow('News archive', 'Browse recent source-led stories by topic.')}
      <div class="chip-row">${[{ id: '', name: 'All topics' }, ...memory.categories].map((c) => `<button class="chip ${(memory.category || '') === c.id ? 'active' : ''}" data-action="news-category" data-id="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div>
      ${memory.loadErrors?.news ? errorBox(memory.loadErrors.news, 'reload-base') : list.length ? `<div class="card-grid">${list.map(briefCard).join('')}</div>` : empty('No published news in this category', 'Choose another category or check back later.')}
      ${memory.newsHasNext ? `<div class="toolbar">${button('Load more news', 'more-news', 'quiet-button')}</div>` : ''}`
  }
  function briefingView() {
    const stories = memory.news.slice(0, 5)
    return `${pageHead('YOUR DAILY START', 'Five stories to know', 'A quick start across the news, with source-led briefs you can save for later.')}
      <section class="briefing-intro"><span class="briefing-intro-mark">${icon('news')}</span><div><b>Your daily briefing</b><p>Five selected stories from the latest published news.</p></div>${button('Browse all news →', 'nav', 'quiet-button', 'data-page="news"')}</section>
      ${memory.newsError ? errorBox(memory.newsError, 'briefing-reload') : stories.length ? `<div class="briefing-list">${stories.map((story, index) => `<article class="briefing-story"><span class="briefing-number">${String(index + 1).padStart(2, '0')}</span><button class="briefing-story-image" data-action="open-news" data-id="${esc(story.id)}" style="background-image:url('${esc(story.imageUrl || '')}')" aria-label="Read ${esc(story.headline)}"></button><div class="briefing-story-copy"><span class="news-source">${esc(story.categoryId || 'LATEST')} · ${esc(story.source)}</span><h2>${esc(story.headline)}</h2><p>${esc(story.snippet || 'Open the source brief to read more.')}</p><span class="briefing-story-meta">${dateLabel(story.publishedAt)} · ${esc(story.readTimeMin ? `${story.readTimeMin} min read` : 'Quick read')}</span></div><button class="save ${isBookmarked('news', story.id) ? 'on' : ''}" data-action="bookmark-news" data-id="${esc(story.id)}" aria-label="${isBookmarked('news', story.id) ? 'Remove saved story' : 'Save story'}">${icon('mark')}</button></article>`).join('')}</div>` : empty('No stories yet', 'Your daily briefing will appear when news is available.')}`
  }
  function affairView() {
    const subjects = [['', 'All subjects'], ['history', 'History'], ['geography', 'Geography'], ['polity', 'Polity'], ['economy', 'Economy'], ['science-tech', 'Science & tech'], ['environment', 'Environment'], ['international-relations', 'International relations'], ['social-issues', 'Social issues'], ['governance', 'Governance'], ['other', 'Other']]
    return `${pageHead('EXAM PREPARATION', 'Current affairs', 'Browse published articles by exam and subject.')}
      <div class="chip-row">${[['', 'All exams'], ['upsc', 'UPSC'], ['mpsc', 'MPSC'], ['both', 'Both']].map(([id, label]) => `<button class="chip ${memory.exam === id ? 'active' : ''}" data-action="exam" data-id="${id}">${label}</button>`).join('')}</div>
      <div class="chip-row">${subjects.map(([id, label]) => `<button class="chip ${memory.subject === id ? 'active' : ''}" data-action="subject" data-id="${id}">${label}</button>`).join('')}</div>
      <div class="card">${memory.affairs.length ? memory.affairs.map((item) => `<div class="result-row"><div class="result-main"><span class="result-type">${esc(item.examCategory || 'Current affairs')} · ${esc(item.subject || '')}</span><h3>${esc(item.title)}</h3><p>${esc(item.summary || '')}</p></div><button class="text-button" data-action="open-affair" data-id="${esc(item.id)}">Read →</button></div>`).join('') : empty('No articles match these filters', 'Try another exam or subject.')}</div>
      ${memory.affairs.length >= 15 ? `<div class="toolbar">${button('Load more current affairs', 'more-affairs', 'quiet-button')}</div>` : ''}`
  }
  function globeView() {
    const items = memory.news.slice(0, 8)
    const groups = memory.categories.map((category) => ({ category, count: memory.news.filter((story) => story.categoryId === category.id).length })).filter((entry) => entry.count)
    return `${pageHead('DISCOVER THE WORLD', 'News globe', 'Explore current published coverage by topic. Location pins are not shown because story location data is not available in the API.')}
      <div class="content-layout"><section><div class="card" style="min-height:350px;display:grid;place-items:center;background:radial-gradient(circle at center,#eff5f4,#e8edf3 58%,#dfe7ef);border-radius:24px"><div style="text-align:center"><div style="font-size:94px;line-height:1">◎</div><h2 style="color:var(--navy)">Around the world</h2><p style="color:var(--muted);font-size:12px">Live stories, grouped by published topic</p></div></div><div class="chip-row" style="margin-top:14px">${groups.length ? groups.map(({ category, count }) => `<button class="chip" data-action="news-category" data-id="${esc(category.id)}">${esc(category.name)} · ${count}</button>`).join('') : '<span class="callout">No category-tagged live news is available yet.</span>'}</div></section><aside class="side-column"><div class="card side-card"><h3>Latest stories</h3>${items.length ? items.map((item) => `<div class="list-item"><span class="result-type">${esc(item.categoryId || 'News')}</span><button class="text-button" data-action="open-news" data-id="${esc(item.id)}">${esc(item.headline)} →</button></div>`).join('') : '<p class="callout">No published stories yet.</p>'}</div><div class="card side-card"><h3>Location coverage</h3><p class="callout">The current news API does not include coordinates or region metadata. This view uses live topic categories until location fields are available.</p></div></aside></div>`
  }
  function knowledgeView() {
    const tabs = [['bookmarks', 'Bookmarks'], ['collections', 'Collections'], ['unread', 'Unread'], ['reading', 'Reading history'], ['history', 'Quiz history'], ['notes', 'My notes'], ['references', 'References']]
    let body = ''
    if (memory.knowledgeTab === 'bookmarks') {
      const saved = getGuestBookmarks()
      body = `<div class="card">${saved.length ? saved.map((entry) => { const remote = memory.remoteBookmarks?.find((x) => x.itemType === entry.type && x.itemId === entry.id)?.item; const item = remote || (entry.type === 'news' ? memory.news.find((x) => x.id === entry.id) : entry.type === 'current-affair' ? memory.currentAffair?.id === entry.id ? memory.currentAffair : memory.affairs.find((x) => x.id === entry.id) : memory.knapps.find((x) => x.id === entry.id)); const openAction = entry.type === 'news' ? 'open-news' : entry.type === 'current-affair' ? 'open-affair' : 'open-knapp'; return item ? `<div class="result-row"><div class="result-main"><span class="result-type">${entry.type}</span><h3>${esc(item.title || item.headline)}</h3><p>${esc(item.summary || item.snippet || '')}</p></div><button class="text-button" data-action="${openAction}" data-id="${esc(entry.id)}">Open →</button></div>` : `<div class="list-item">Saved item ${esc(entry.id)} <small>(content is not currently loaded)</small></div>` }).join('') : empty('Your knowledge vault is empty', 'Save a topic or news brief to find it here.')}</div>`
    } else if (memory.knowledgeTab === 'collections') {
      const savedKnapps = getGuestBookmarks().filter((entry) => entry.type === 'knapp').map((entry) => memory.knapps.find((item) => item.id === entry.id) || memory.remoteBookmarks?.find((item) => item.itemType === 'knapp' && item.itemId === entry.id)?.item).filter(Boolean)
      const groups = memory.categories.map((category) => ({ category, items: savedKnapps.filter((item) => item.categoryId === category.id) })).filter((group) => group.items.length)
      body = groups.length ? `<div class="knowledge-collections">${groups.map(({ category, items }) => `<section class="collection-card"><div class="collection-heading"><span>${categoryGlyph(category)}</span><div><h2>${esc(category.name)}</h2><small>${items.length} saved ${items.length === 1 ? 'topic' : 'topics'}</small></div></div>${items.map((item) => `<button class="collection-item" data-action="open-knapp" data-id="${esc(item.id)}"><span>${esc(item.title)}</span><i>→</i></button>`).join('')}</section>`).join('')}</div>` : `<div class="card">${empty('No collections yet', 'Save a Knapp to have it grouped here by subject.')}</div>`
    } else if (memory.knowledgeTab === 'unread') {
      body = !memory.token ? `<div class="card">${empty('Sign in to see unread topics', 'Unread items are synced to your Contexta account.')}${button('Sign in', 'auth', 'quiet-button')}</div>` : `<div class="card">${memory.unread?.length ? memory.unread.map((item) => resultRow({ ...item, kind: 'knapp' })).join('') : empty('You are caught up', 'There are no unread published topics right now.')}</div>`
    } else if (memory.knowledgeTab === 'history') {
      const scores = readLocal('contexta-quiz-history')
      body = `<div class="card">${scores.length ? scores.map((result) => `<div class="list-item"><b>${esc(result.title || 'Quiz')}</b><span style="float:right">${result.score}/${result.total}</span><p>${dateLabel(result.completedAt)}</p></div>`).join('') : empty('No quiz attempts yet', 'Complete a quiz to see your history here.')}</div>`
    } else if (memory.knowledgeTab === 'reading') {
      const activity = progressLabel()
      const items = [...new Set(activity.reads)].reverse().map((id) => memory.knapps.find((item) => item.id === id)).filter(Boolean)
      body = `<div class="card">${items.length ? items.map((item) => `<div class="result-row"><div class="result-main"><span class="result-type">${esc(item.categoryId || 'KNAPP')}</span><h3>${esc(item.title)}</h3><p>${esc(item.summary)}</p></div><button class="text-button" data-action="open-knapp" data-id="${esc(item.id)}">Open →</button></div>`).join('') : empty('No reading history is saved here yet', 'Reading history is kept on this device because the API does not provide a read-history list.')}</div>`
    } else if (memory.knowledgeTab === 'notes') {
      const notes = readLocal('contexta-notes')
      const editing = Number.isInteger(memory.editNoteIndex) ? notes[memory.editNoteIndex] : null
      body = `<div class="content-layout"><section><div class="card form"><label for="note-title">Note title</label><input id="note-title" value="${esc(editing?.title || '')}" placeholder="A concept to remember"/><label for="note-body">Your note</label><textarea id="note-body" placeholder="Write a note about what you learned">${esc(editing?.body || '')}</textarea>${button(editing ? 'Update note' : 'Save note', 'save-note', 'primary-button')}${editing ? button('Cancel', 'cancel-note', 'quiet-button') : ''}</div></section><aside class="card side-card"><h3>Saved notes · this browser</h3>${notes.length ? notes.map((note, i) => `<div class="list-item"><b>${esc(note.title)}</b><p>${esc(note.body)}</p><button class="text-button" data-action="edit-note" data-index="${i}">Edit</button><button class="text-button" data-action="delete-note" data-index="${i}">Delete</button></div>`).join('') : '<p class="callout">Notes are stored in this browser. They are not synced because the backend does not expose notes endpoints.</p>'}</aside></div>`
    } else {
      const references = memory.knapps.flatMap((item) => (item.references || []).map((reference) => ({ ...reference, topic: item.title })))
      body = `<div class="card">${references.length ? references.map((reference) => `<div class="result-row"><div class="result-main"><span class="result-type">${esc(reference.topic)}</span><h3>${esc(reference.title)}</h3></div><a class="text-button" href="${esc(reference.url)}" target="_blank" rel="noreferrer">Open source ↗</a></div>`).join('') : empty('No references available', 'Published topics with references will appear here.')}</div>`
    }
    const stats = [[getGuestBookmarks().length, 'Saved stories', 'mark'], [progressLabel().reads.length, 'Articles read', 'knapp'], [readLocal('contexta-quiz-history').length, 'Quiz attempts', 'quiz'], [readLocal('contexta-notes').length, 'Personal notes', 'news']]
    return `${titleRow('My Knowledge', 'Your personal vault for saved stories, reading progress, quiz scores and notes.', '<button class="primary-button" data-action="knowledge-tab" data-tab="notes">+ New note</button>')}
      <div class="stats">${stats.map(([n, l, ic]) => `<div class="card">${icon(ic)}<b>${n}</b><span>${l}</span></div>`).join('')}</div>
      <div class="chip-row">${tabs.map(([key, label]) => `<button class="chip ${memory.knowledgeTab === key ? 'active' : ''}" data-action="knowledge-tab" data-tab="${key}">${label}</button>`).join('')}</div>${memory.loadError ? errorBox(memory.loadError) : ''}${body}`
  }
  function profileView() {
    const a = progressLabel(), user = memory.user
    const name = user?.name || 'Guest reader'
    const interests = readLocal('contexta-preferences', {}).interests || []
    const premium = readLocal('contexta-premium', false)
    const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'GR'
    const saved = getGuestBookmarks().length
    const notificationsOn = readLocal('contexta-preferences', {}).notifications !== false
    const learningIcon = (which) => icon(which)
    const interestChips = interests.length
      ? interests.map((id) => `<button class="profile-chip" data-action="interest-toggle" data-id="${esc(id)}">${esc(catName(id))}<span aria-label="Remove interest">×</span></button>`).join('')
      : '<span class="profile-empty-interest">Choose subjects to personalize your feed.</span>'
    const navButton = (label, glyph, action, extra = '', active = false) => `<button class="profile-side-link ${active ? 'active' : ''}" data-action="${action}" ${extra}>${icon(glyph)}<span>${label}</span></button>`
    const metric = (value, label, glyph, tone) => `<div class="profile-metric ${tone}">${icon(glyph)}<b>${value}</b><span>${label}</span></div>`
    return `<section class="profile-banner"><div class="profile-banner-copy"><h1>My Profile</h1><p>Manage your account, interests and reading preferences.</p></div><div class="profile-banner-art" aria-hidden="true"><span class="profile-art-glow"></span><span class="profile-art-books"></span><span class="profile-art-laptop"><i>${icon('knapp')}<small>Contexta.</small></i></span></div></section>
      <div class="profile-dashboard">
        <aside class="profile-rail card">
          <div class="profile-identity"><i class="profile-avatar">${esc(initials)}</i><h2>${esc(name)}</h2><small>${user ? esc(user.email) : 'Guest account'}</small><span class="profile-plan">${premium ? 'Premium Plan' : 'Free Plan'}</span></div>
          <div class="profile-mini-stats">${metric(a.reads.length, 'Read', 'knapp', 'blue')}${metric(a.quizzes.length, 'Quizzes', 'quiz', 'orange')}${metric(saved, 'Saved', 'mark', 'violet')}</div>
          <button class="profile-upgrade" data-action="premium-toggle">${icon('coins')}<span>${premium ? 'Switch to Free' : 'Upgrade to Premium'}</span></button>
          <nav class="profile-side-nav" aria-label="Profile navigation">
            ${navButton('Profile & Account', 'user', 'nav', 'data-page="profile"', true)}
            ${navButton('My Learning', 'chart', 'nav', 'data-page="knowledge"')}
            ${navButton('Saved Articles', 'mark', 'knowledge-tab', 'data-tab="saved"')}
            ${navButton('Interests', 'topics', 'nav', 'data-page="settings"')}
            ${navButton('Notifications', 'bell', 'nav', 'data-page="settings"')}
            ${navButton('Settings', 'gear', 'nav', 'data-page="settings"')}
          </nav><div class="profile-rail-landscape" aria-hidden="true"><i></i><b></b><span></span></div>
        </aside>
        <div class="profile-content">
          <nav class="profile-tabs" aria-label="Profile sections">
            <button class="active" data-action="nav" data-page="profile">${icon('user')}<span>Profile &amp; Account</span></button>
            <button data-action="nav" data-page="knowledge">${icon('chart')}<span>My Learning</span></button>
            <button data-action="knowledge-tab" data-tab="saved">${icon('mark')}<span>Saved</span></button>
            <button data-action="nav" data-page="settings">${icon('topics')}<span>Interests</span></button>
            <button data-action="nav" data-page="settings">${icon('gear')}<span>Settings</span></button>
          </nav>
          <section class="profile-account-card card">
            <div class="profile-section-heading"><span class="profile-section-icon">${icon('user')}</span><div><h2>Account Information</h2><p>Your basic account details.</p></div><button class="profile-edit" data-action="nav" data-page="settings">${icon('edit')}<span>Edit Profile</span></button></div>
            <div class="profile-account-body"><div class="profile-account-rows"><div><span>${icon('user')}Full Name</span><b>${esc(name)}</b></div><div><span>${icon('mail')}Email</span><b>${user ? esc(user.email) : 'Not signed in'}</b></div><div><span>${icon('coins')}Plan</span><b><i class="profile-plan">${premium ? 'Premium Plan' : 'Free Plan'}</i></b></div></div><div class="profile-account-art" aria-hidden="true"><span class="profile-account-orbit"></span><span class="profile-id-card"><i>${icon('user')}</i><b></b><b></b><b></b></span><span class="profile-edit-bubble">${icon('edit')}</span></div></div>
          </section>
          <div class="profile-panels">
            <section class="profile-interests-card card"><div class="profile-section-heading"><span class="profile-section-icon">${icon('topics')}</span><div><h2>My Interests</h2><p>Topics you follow and want to learn more about.</p></div><button class="profile-manage" data-action="nav" data-page="settings">Manage Interests&nbsp; →</button></div><div class="profile-interest-list">${interestChips}<button class="profile-add-interest" data-action="nav" data-page="settings">＋ Add Interest</button></div></section>
            <section class="profile-learning-card card"><div class="profile-section-heading"><span class="profile-section-icon">${icon('chart')}</span><div><h2>Learning Overview</h2></div></div><div class="profile-learning-metrics">${metric(a.reads.length, 'Articles Read', 'knapp', 'blue')}${metric(a.quizzes.length, 'Quizzes Taken', 'quiz', 'orange')}${metric(saved, 'Saved Items', 'mark', 'violet')}</div></section>
          </div>
          <section class="profile-preferences-card card"><div class="profile-section-heading"><span class="profile-section-icon">${icon('gear')}</span><div><h2>Preferences</h2><p>Customize your learning experience on Contexta.</p></div></div><div class="profile-preference-row"><span class="profile-preference-symbol">${icon('bell')}</span><div><b>Notifications</b><small>Get updates about new topics, daily briefings, and more.</small></div><button class="profile-toggle ${notificationsOn ? 'is-on' : ''}" role="switch" aria-checked="${notificationsOn}" aria-label="Toggle notifications" data-action="settings-toggle-notifications"><i></i></button></div><div class="profile-preference-row profile-appearance-row"><span class="profile-preference-symbol">◉</span><div><b>Appearance</b><small>Choose your preferred theme for the app.</small></div><div class="profile-theme-picker"><button class="${memory.theme === 'system' ? 'active' : ''}" data-action="set-profile-theme" data-theme="system">▣&nbsp; System</button><button class="${memory.theme === 'light' ? 'active' : ''}" data-action="set-profile-theme" data-theme="light">☼&nbsp; Light</button><button class="${memory.theme === 'dark' ? 'active' : ''}" data-action="set-profile-theme" data-theme="dark">☾&nbsp; Dark</button></div></div></section>
        </div>
      </div>`
  }
  function settingsView() {
    const prefs = readLocal('contexta-preferences', { depth: 'complete', fontSize: 18, interests: [], notifications: false, dailyReminder: false })
    const fontSize = [16, 18, 20, 22].includes(Number(prefs.fontSize)) ? Number(prefs.fontSize) : 18
    const depthAliases = { knapp: 'quick', '5w1h': 'complete', full: 'deep' }
    const depth = ['quick', 'complete', 'deep'].includes(prefs.depth) ? prefs.depth : depthAliases[prefs.depth] || 'complete'
    const displayName = readLocal('contexta-display-name', '')
    const rating = Number(readLocal('contexta-rating', 0))
    const switchControl = (label, checked, action) => `<button class="setting-switch ${checked ? 'is-on' : ''}" type="button" role="switch" aria-label="${label}" aria-checked="${checked}" data-action="${action}"><span></span></button>`
    return `<div class="settings-page"><section class="card settings-panel" aria-labelledby="feed-interests-title"><h2 id="feed-interests-title">Personalize your feed</h2><p class="callout">Choose subjects for your recommendations. You can select more than one.</p><div class="chip-row" style="flex-wrap:wrap">${memory.categories.length ? memory.categories.map((category) => `<button class="chip ${(prefs.interests || []).includes(category.id) ? 'active' : ''}" type="button" aria-pressed="${(prefs.interests || []).includes(category.id)}" data-action="interest-toggle" data-id="${esc(category.id)}">${esc(category.name)} ${(prefs.interests || []).includes(category.id) ? '✓' : '+'}</button>`).join('') : '<p class="callout">Subjects will appear when categories are available.</p>'}</div></section>
      <section class="card settings-panel" aria-labelledby="reading-settings-title"><h2 id="reading-settings-title">Reading &amp; display</h2>
        <div class="setting-row"><div class="setting-copy"><b>Dark mode</b><small>Switch between light and dark themes.</small></div>${switchControl('Dark mode', resolvedTheme() === 'dark', 'toggle-theme')}</div>
        <div class="setting-row"><div class="setting-copy"><label for="setting-font-size">Reading text size</label><small>Adjust the article reader’s text size.</small></div><select id="setting-font-size" aria-label="Reading text size"><option value="16" ${fontSize === 16 ? 'selected' : ''}>16 px</option><option value="18" ${fontSize === 18 ? 'selected' : ''}>18 px</option><option value="20" ${fontSize === 20 ? 'selected' : ''}>20 px</option><option value="22" ${fontSize === 22 ? 'selected' : ''}>22 px</option></select></div>
        <div class="setting-row"><div class="setting-copy"><label for="setting-depth">Reading depth</label><small>Choose your preferred opening format.</small></div><select id="setting-depth" aria-label="Reading depth"><option value="quick" ${depth === 'quick' ? 'selected' : ''}>Quick</option><option value="complete" ${depth === 'complete' ? 'selected' : ''}>Complete</option><option value="deep" ${depth === 'deep' ? 'selected' : ''}>Deep</option></select></div>
        <div class="setting-row"><div class="setting-copy"><b>In-app notifications</b><small>Show mission reminders inside Contexta.</small></div>${switchControl('In-app notifications', prefs.notifications !== false, 'settings-toggle-notifications')}</div>
        <div class="setting-row"><div class="setting-copy"><b>Daily quiz reminder</b><small>Browser notification at 9:00 AM while this tab is open.</small></div>${switchControl('Daily quiz reminder', Boolean(prefs.dailyReminder), 'settings-toggle-reminder')}</div>
        <div class="setting-row setting-name-row"><div class="setting-copy"><label for="setting-display-name">Display name</label><small>Personalize your greeting on this browser.</small></div><div class="setting-name-control"><input id="setting-display-name" value="${esc(displayName)}" placeholder="Your name" maxlength="60"/>${button('Save', 'settings-save-name', 'quiet-button')}</div></div>
      </section>
      <section class="card settings-panel connection-panel" aria-labelledby="connection-title"><h2 id="connection-title">Content connection</h2>
        <div class="connection-row"><div class="connection-icon">◉</div><div class="setting-copy"><b>${memory.demoMode ? 'Sample preview' : 'Live content connected'}</b><small>${memory.demoMode ? 'Showing clearly marked sample content until the mobile API is reachable.' : 'Topics and news are loading from the Contexta mobile API.'}</small></div>${button(memory.demoMode ? 'Retry connection' : 'Check connection', 'reload-base', 'quiet-button')}</div>
        <div class="connection-row"><div class="connection-icon">▣</div><div class="setting-copy"><b>Local learning data</b><small>Bookmarks, quiz attempts, preferences and notes are stored on this browser. Preferences do not sync because the backend has no settings endpoint.</small></div>${button('Export data', 'settings-export', 'quiet-button')}</div>
        <div class="connection-row"><div class="connection-icon">⌫</div><div class="setting-copy"><b>Clear this browser’s Contexta data</b><small>Remove local bookmarks, notes, progress, preferences and this browser’s sign-in.</small></div>${button('Clear local data', 'settings-clear-data', 'quiet-button')}</div>
      </section>
      <section class="card settings-panel" aria-labelledby="support-title"><h2 id="support-title">Feedback &amp; support</h2><p class="callout">Feedback is saved on this browser for now because a support inbox is not connected.</p><div class="settings-feedback-form"><label for="settings-feedback">Your feedback</label><div class="settings-feedback-input"><textarea id="settings-feedback" placeholder="Tell us what would make learning better" rows="4"></textarea>${button('Save feedback', 'settings-feedback-send', 'quiet-button')}</div></div><div class="setting-row"><div class="setting-copy"><b>Rate Contexta</b><small>${rating ? `Your local rating is ${rating} out of 5.` : 'Leave a rating on this browser.'}</small></div><div class="rating-control">${[1,2,3,4,5].map((value) => `<button data-action="settings-rate" data-rating="${value}" aria-label="Rate ${value} out of 5">${value <= rating ? '★' : '☆'}</button>`).join('')}</div></div><div class="setting-row"><div class="setting-copy"><b>Share Contexta</b><small>Share the learning platform with someone.</small></div>${button('Share app', 'settings-share', 'quiet-button')}</div></section></div>`
  }
  function authView() {
    const registering = memory.authMode === 'register'
    return `<section class="auth-journey" aria-label="Sign in to Contexta">
      <div class="auth-welcome"><span class="home-hero-kicker">WELCOME TO CONTEXTA</span><h1>Sign in to continue<br/>your learning journey.</h1><p>Access your saved topics, quiz results, and personalized recommendations — all in one place.</p>
        <div class="auth-benefits"><div><i>${icon('mark')}</i><span><b>Continue where you left off</b><small>Pick up your learning anytime, anywhere.</small></span></div><div><i>${icon('topics')}</i><span><b>Save &amp; organize topics</b><small>Build your personalized knowledge hub.</small></span></div><div><i>${icon('target')}</i><span><b>Track your progress</b><small>See your learning streaks and achievements.</small></span></div></div>
        <div class="auth-illustration" aria-hidden="true"><span class="auth-ill-glow"></span><span class="auth-cap">◆</span><span class="auth-ill-book book-one"></span><span class="auth-ill-book book-two"></span><span class="auth-tablet"><span>${icon('knapp')}</span></span><span class="auth-plant">♧</span></div>
      </div>
      <form class="card form auth-card auth-journey-card" id="auth-form"><span class="auth-mark">C</span><h2>Welcome back to <em>Contexta</em></h2><p class="auth-subtitle">Sign in to access your personalized learning space.</p>
        <select class="auth-mode-value" id="auth-mode" name="mode" aria-label="Account action"><option value="login" ${registering ? '' : 'selected'}>Sign in</option><option value="register" ${registering ? 'selected' : ''}>Create account</option></select>
        <div id="name-field" ${registering ? '' : 'hidden'}><label for="auth-name">Full name</label><input id="auth-name" name="name" autocomplete="name" placeholder="Enter your full name" ${registering ? 'required' : ''}/></div>
        <label for="auth-email">Email</label><div class="auth-input-wrap"><span>${icon('mail')}</span><input id="auth-email" name="email" type="email" autocomplete="email" placeholder="Enter your email address" required/></div>
        <label for="auth-password">Password</label><div class="auth-input-wrap"><span>${icon('lock')}</span><input id="auth-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" minlength="8" required/><button type="button" class="auth-password-toggle" data-action="auth-password-toggle" aria-label="Show password">${icon('eye')}</button></div>
        <div class="auth-options"><label class="auth-check"><input type="checkbox" name="remember"/><span>Keep me signed in</span></label><button class="auth-inline-link" type="button" data-action="forgot-password">Forgot password?</button></div>
        <p class="callout auth-message" id="auth-message" aria-live="polite"></p><button class="primary-button auth-submit" type="submit">${registering ? 'Create account' : 'Sign in'}</button>
        <div class="auth-divider"><span></span><small>or continue with</small><span></span></div><div class="auth-social"><button type="button" data-action="auth-social" data-provider="Google"><b class="google-mark">G</b>Continue with Google</button><button type="button" data-action="auth-social" data-provider="GitHub"><b class="github-mark">●</b>Continue with GitHub</button></div>
        <p class="auth-create">${registering ? 'Already have an account?' : 'Don’t have an account?'} <button type="button" data-action="auth-mode-toggle">${registering ? 'Sign in' : 'Create an account'}</button></p>
      </form>
    </section>`
  }
  function detailView() {
    const item = memory.currentKnapp
    if (!item) return empty('Topic unavailable', 'This topic could not be loaded from the API.')
    const locked = Boolean(item.isPremium && !readLocal('contexta-premium', false))
    const q = { what: 'What is it?', why: 'Why does it matter?', who: 'Who is involved?', when: 'When did it happen?', where: 'Where does it matter?', how: 'How does it work?' }
    const keys = Object.keys(q), tab = q[memory.readerTab] ? memory.readerTab : 'what', n = keys.indexOf(tab)
    const depth = readLocal('contexta-preferences', {}).depth || 'complete'
    const defaultMode = ({ quick: 'knapp', complete: '5w1h', deep: 'full', knapp: 'knapp', '5w1h': '5w1h', full: 'full' })[depth] || '5w1h'
    const mode = memory.readerMode || (memory.section === 'knapp' ? 'knapp' : memory.section === '5w1h' ? '5w1h' : defaultMode)
    const block = (k) => `<h2>${q[k]}</h2><p>${esc(item[k] || 'This topic has no published information in this section.')}</p>`
    const tabs = (list, on, action, attr) => `<div class="seg">${list.map(([k, l]) => `<button class="${on === k ? 'active' : ''}" data-action="${action}" data-${attr}="${k}">${l}</button>`).join('')}</div>`
    const related = memory.knapps.filter((k) => k.id !== item.id).slice(0, 2)
    return `<div class="title-row"><button class="text-button" data-action="section" data-section="topics">‹ All topics</button><div class="toolbar"><button class="quiet-button" data-action="share">Share</button><button class="quiet-button" data-action="bookmark" data-id="${esc(item.id)}">${isBookmarked('knapp', item.id) ? 'Saved' : 'Save'}</button></div></div>
      <div class="content-layout"><section>${item.imageUrl ? `<img class="hero-img" src="${esc(item.imageUrl)}" alt="">` : ''}<div class="card reader-card"><small>${esc(catName(item.categoryId))} · ${Number(item.readTimeMin) || 0} min read</small><h1>${esc(item.title)}</h1><p>${esc(item.summary)}</p>
      ${locked ? `<section class="premium-locked"><span>✦ PREMIUM</span><h2>This topic is part of Premium</h2><p>Preview Premium in your profile to unlock it on this browser. This demo does not take payment.</p>${button('Preview Premium', 'nav', 'primary-button', 'data-page="profile"')}</section>` : `${tabs([['full', 'Full article'], ['knapp', 'Knapp'], ['5w1h', '5W1H']], mode, 'reader-mode', 'mode')}
      ${mode === '5w1h' ? `${tabs(keys.map((k) => [k, k[0].toUpperCase() + k.slice(1)]), tab, 'reader-tab', 'tab')}<small>Section ${n + 1} of 6</small><progress max="6" value="${n + 1}"></progress><div class="prose">${block(tab)}</div>` : `<div class="prose">${(mode === 'full' ? keys : ['what', 'why']).map(block).join('')}</div>`}
      <div class="title-row">${button('Add note', 'knowledge-tab', 'quiet-button', 'data-tab="notes"')}${mode === '5w1h' ? (n < 5 ? button('Next section', 'reader-next') : button('Finish reading', 'finish-reading')) : button('Finish reading', 'finish-reading')}</div>${memory.completedKnappId === item.id ? '<p class="callout">Topic complete.</p>' : ''}`}</div></section>
      <aside><div class="card side-card"><h3>Read in 5W1H</h3>${keys.map((k) => `<button class="q ${tab === k ? 'active' : ''}" data-action="reader-tab" data-tab="${k}"><b>${k.toUpperCase()}</b>${q[k]}</button>`).join('')}</div>
      <div class="card side-card"><h3>References &amp; sources</h3>${(item.references || []).map((r) => `<a class="reference-link" href="${esc(/^https?:/.test(r.url) ? r.url : '#')}" target="_blank" rel="noreferrer">${esc(r.title)}</a>`).join('') || '<p>No references published.</p>'}</div>
      <div class="card side-card"><h3>Related topics</h3>${related.map((k) => `<button class="rail-story" data-action="open-knapp" data-id="${esc(k.id)}"><span class="rail-thumb" style="background-image:url('${esc(k.imageUrl || '')}')"></span><span><b>${esc(k.title)}</b><small>${Number(k.readTimeMin) || 0} min · ${esc(catName(k.categoryId))}</small></span></button>`).join('')}</div></aside></div>`
  }
  function storyView() {
    const story = memory.currentStory
    if (!story) return empty('Story unavailable', 'This story is not in the loaded news feed.')
    const related = memory.news.filter((item) => item.id !== story.id && item.categoryId === story.categoryId).slice(0, 3)
    return `${pageHead('NEWS BRIEF', story.source, story.categoryId)}<div class="content-layout"><section class="card reader-card"><span class="result-type">${esc(story.source)} · ${dateLabel(story.publishedAt)}</span><h2 style="color:var(--navy)">${esc(story.headline)}</h2><div class="reader-content"><h2>Quick brief</h2><p>${esc(story.snippet || 'A short summary has not been provided by the publisher feed.')}</p></div><div class="toolbar">${button(isBookmarked('news', story.id) ? 'Saved ✓' : 'Save story +', 'bookmark-news', 'quiet-button', `data-id="${esc(story.id)}"`)}<a class="primary-button" href="${esc(story.url)}" target="_blank" rel="noreferrer">Read original reporting ↗</a></div><div class="callout">AI answers, story timelines and generated impact analysis require backend services that are not currently available.</div>${related.length ? `<div class="section"><div class="section-heading"><h2>More in this topic</h2></div>${related.map((item) => resultRow({ ...item, kind: 'news' })).join('')}</div>` : ''}</section><aside class="side-column"><div class="card side-card"><h3>Learn from the news</h3><p class="callout">Try a live daily quiz after reading.</p>${button('Open daily quiz', 'quiz', 'quiet-button')}</div></aside></div>`
  }
  function affairDetailView() {
    const item = memory.currentAffair
    if (!item) return empty('Article unavailable', 'This current affairs article could not be loaded.')
    const sections = [['Introduction', item.introduction], ['Background', item.background], ['Important facts', item.importantFacts?.join('\n• ')], ['Government decisions', item.governmentDecisions], ['Personal impact', item.impact], ['Challenges', item.challenges], ['Way forward', item.wayForward], ['Prelims relevance', item.prelimsRelevance], ['Mains relevance', item.mainsRelevance]].filter((entry) => entry[1])
    return `${pageHead(`${item.examCategory || 'CURRENT AFFAIRS'} · ${item.subject || ''}`, item.title, item.summary)}<article class="card reader-card">${sections.map(([title, text]) => `<section class="reader-content" style="margin:12px 0"><h2>${esc(title)}</h2><p>${esc(text)}</p></section>`).join('')}${item.sourceUrl ? `<a class="primary-button" href="${esc(item.sourceUrl)}" target="_blank" rel="noreferrer">Source ↗</a>` : ''}<div class="toolbar">${button('Save article', 'bookmark-affair', 'quiet-button', `data-id="${esc(item.id)}"`)}</div></article>`
  }
  function quizView() {
    if (memory.quiz) {
      const question = memory.quiz.questions[memory.quizIndex]
      if (!question) {
        const score = memory.quizAnswers.reduce((total, answer, index) => total + (answer === memory.quiz.questions[index].correctIndex ? 1 : 0), 0)
        return `${pageHead('QUIZ COMPLETE', memory.quiz.title, 'Review your result and try another live quiz.')}
          <div class="card form"><h2 style="color:var(--navy)">${score} / ${memory.quiz.questions.length}</h2><p class="callout">Your result is saved in this browser. Sign in to save it to your account.</p>${button('Try again', 'quiz-retry', 'primary-button')}${button('Choose another quiz', 'quiz-reset', 'quiet-button')}</div>`
      }
      return `${pageHead('QUESTION ' + (memory.quizIndex + 1) + ' OF ' + memory.quiz.questions.length, memory.quiz.title)}<div class="card form"><p class="quiz-question">${esc(question.text)}</p>${question.options.map((option, index) => `<button class="answer ${memory.answer === index ? (index === question.correctIndex ? 'correct' : 'wrong') : ''}" data-action="answer" data-index="${index}">${esc(option)}</button>`).join('')}${memory.answer !== null ? `<div class="callout">${esc(question.explanation || '')}</div>${button(memory.quizIndex === memory.quiz.questions.length - 1 ? 'See results' : 'Next question →', 'quiz-next', 'primary-button')}` : ''}</div>`
    }
    const history = readLocal('contexta-quiz-history')
    return `${titleRow('Quizzes', 'Test your understanding and remember what you learn.')}
      <div class="banner"><h2>Make knowledge stick.</h2><p>A few minutes to sharpen your understanding.</p>${button('Start daily quiz', 'quiz-daily')}</div>
      <div class="section-heading"><h2>Topic quizzes</h2><span>${memory.quizzes?.length || 0} available</span></div>
      <div class="card-grid">${memory.quizzes?.length ? memory.quizzes.map((z) => `<article class="card pad">${icon('quiz')}<h3>${esc(z.title)}</h3><p>${z.questions.length} questions</p>${button('Start quiz', 'quiz-open', 'quiet-button', `data-id="${esc(z.id)}"`)}</article>`).join('') : empty('No quizzes available', 'Published quizzes will appear here.')}</div>
      <section class="section"><div class="section-heading"><h2>Quiz history</h2></div><div class="card">${history.length ? history.map((r) => `<div class="list-item">${esc(r.title)} <span style="float:right">${r.score}/${r.total}</span></div>`).join('') : empty('No quiz attempts yet', 'Complete a quiz to begin your history.')}</div></section>`
  }

  function recordsFrom(data) { return Array.isArray(data) ? data : data?.docs || data?.items || data?.queue || data?.results || data?.entries || [] }
  function contentItems(data) { return Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [] }
  function storiesView() {
    const stories = recordsFrom(memory.stories)
    return `${pageHead('FOLLOW THE CONTEXT', 'Story timelines', 'Explore published stories and their connected updates.')}<div class="toolbar"><button class="chip ${memory.storyFilter === 'all' ? 'active' : ''}" data-action="story-filter" data-filter="all">Discover</button><button class="chip ${memory.storyFilter === 'followed' ? 'active' : ''}" data-action="story-filter" data-filter="followed">Following</button><button class="quiet-button" data-action="stories-reload">Refresh</button></div>${memory.storiesError ? errorBox(memory.storiesError, 'stories-reload') : `<div class="card-grid">${stories.length ? stories.map((story) => `<article class="card topic-card"><div class="topic-top">${tag(story.category || story.categoryId || 'STORY')}</div><h3>${esc(story.title || story.headline || 'Published story')}</h3><p>${esc(story.summary || story.description || '')}</p><div class="topic-foot"><span>${esc(story.updateCount ? `${story.updateCount} updates` : 'Story timeline')}</span><button class="text-button" data-action="story-open" data-id="${esc(story.id)}">Open timeline →</button></div></article>`).join('') : empty('No story timelines available', 'Published timelines will appear here when the backend provides them.')}</div>`}`
  }
  function storyTimelineDetailView() {
    const story = memory.timelineDetail
    if (!story) return `${pageHead('STORY TIMELINE', 'Timeline details unavailable', 'This published story could not be opened.')}${errorBox(memory.timelineError || new Error('Timeline details are unavailable.'), 'stories-reload')}`
    const followed = Boolean(memory.storyFollowed)
    const updates = recordsFrom(story.updates || story.timeline || story.events)
    return `${pageHead('STORY TIMELINE', story.title || story.headline || 'Story context', story.summary || story.description || '')}<article class="card reader-card"><div class="toolbar"><button class="quiet-button" data-action="story-follow" data-id="${esc(story.id)}">${followed ? 'Following ✓' : 'Follow story +'}</button>${button('Back to timelines', 'nav', 'quiet-button', 'data-page="stories"')}</div>${updates.length ? `<div class="timeline">${updates.map((item) => `<section class="timeline-item"><span class="timeline-dot"></span><div><small>${esc(item.date || item.publishedAt || '')}</small><h3>${esc(item.title || item.headline || '')}</h3><p>${esc(item.summary || item.description || '')}</p></div></section>`).join('')}</div>` : empty('No timeline entries were returned', 'This story has no published timeline updates yet.')}</article>`
  }
  function revisionView() {
    const items = recordsFrom(memory.revision)
    if (!memory.token) return `${pageHead('REVIEW WHAT YOU LEARNED', 'Smart revision', 'Your review queue is private to your account.')}<div class="card form">${empty('Sign in to load your revision queue', 'The backend requires an authenticated account for revision items.')}${button('Sign in', 'auth', 'primary-button')}</div>`
    return `${pageHead('REVIEW WHAT YOU LEARNED', 'Smart revision', 'Practice questions you previously missed and revisit topics you have read.')}<div class="toolbar">${button('Refresh queue', 'revision-reload', 'quiet-button')}</div>${memory.revisionError ? errorBox(memory.revisionError, 'revision-reload') : items.length ? `<div class="card-grid">${items.map((item) => {
      const reviewId = item.reviewId
      const answer = memory.revisionAnswers?.[reviewId]
      if (item.itemType === 'question') {
        const question = item.question || {}
        return `<article class="card form"><span class="result-type">MISSED QUESTION · ${esc(item.dueDate || '')}</span><h3>${esc(question.text || 'Review question')}</h3>${(question.options || []).map((option, index) => `<button class="answer ${answer?.selectedIndex === index ? 'selected' : ''}" data-action="revision-answer" data-id="${esc(reviewId)}" data-index="${index}">${esc(option)}</button>`).join('')}<button class="primary-button" data-action="revision-submit" data-id="${esc(reviewId)}">Submit answer</button></article>`
      }
      return `<article class="card form"><span class="result-type">${esc(item.itemType === 'current-affair' ? 'CURRENT AFFAIR' : 'KNAPP')} · ${esc(item.dueDate || '')}</span><h3>${esc(item.title || 'Review article')}</h3><p class="callout">Did you remember the key ideas from this article?</p><div class="toolbar"><button class="answer ${answer?.remembered === true ? 'selected' : ''}" data-action="revision-self-assess" data-id="${esc(reviewId)}" data-remembered="true">I remembered</button><button class="answer ${answer?.remembered === false ? 'selected' : ''}" data-action="revision-self-assess" data-id="${esc(reviewId)}" data-remembered="false">I need to review</button></div><button class="primary-button" data-action="revision-submit" data-id="${esc(reviewId)}">Submit review</button></article>`
    }).join('')}</div>` : empty('Your review queue is clear', 'You are up to date with your scheduled reviews.')}`
  }
  function optionEntries(values, fallback) {
    const source = Array.isArray(values) && values.length ? values : fallback
    return source.map((entry) => typeof entry === 'string' ? { value: entry, label: entry } : {
      value: String(entry?.value ?? entry?.id ?? entry?.code ?? ''),
      label: String(entry?.label ?? entry?.name ?? entry?.title ?? entry?.value ?? entry?.id ?? entry?.code ?? ''),
    }).filter((entry) => entry.value)
  }
  function examModeView() {
    if (!memory.token) return `${pageHead('PERSONALIZED PREPARATION', 'Exam mode', 'Set a study goal and receive a tailored content feed.')}<div class="card form">${empty('Sign in to use exam mode', 'Your exam preferences and feed are account-specific.')}${button('Sign in', 'auth', 'primary-button')}</div>`
    const prefs = memory.examPreferences || {}
    const options = memory.examOptions || {}
    const goals = optionEntries(options.goals, [{ value: 'upsc', label: 'UPSC' }, { value: 'mpsc', label: 'MPSC' }, { value: 'general', label: 'General knowledge' }])
    const stages = optionEntries(options.stages, [{ value: 'prelims', label: 'Prelims' }, { value: 'mains', label: 'Mains' }, { value: 'both', label: 'Both' }])
    const subjects = optionEntries(options.subjects, [])
    const examFeed = memory.examFeed || {}
    const articles = Array.isArray(examFeed.currentAffairs) ? examFeed.currentAffairs : []
    const quizzes = Array.isArray(examFeed.quizzes) ? examFeed.quizzes : []
    const performance = Array.isArray(examFeed.performance) ? examFeed.performance : []
    const hasFeed = articles.length || quizzes.length || performance.length
    return `${pageHead('PERSONALIZED PREPARATION', 'Exam mode', 'Choose an exam goal and subjects to personalize your learning.')}<div class="content-layout"><form class="card form" id="exam-preferences-form"><label for="exam-goal">Exam goal</label><select id="exam-goal" name="goal">${goals.map((option) => `<option value="${esc(option.value)}" ${prefs.goal === option.value ? 'selected' : ''}>${esc(option.label)}</option>`).join('')}</select><label for="exam-stage">Stage</label><select id="exam-stage" name="stage">${stages.map((option) => `<option value="${esc(option.value)}" ${prefs.stage === option.value ? 'selected' : ''}>${esc(option.label)}</option>`).join('')}</select><label for="exam-subjects">Subjects</label><input id="exam-subjects" name="subjects" list="exam-subject-options" value="${esc((prefs.subjects || []).join(', '))}" placeholder="polity, economy"/><datalist id="exam-subject-options">${subjects.map((option) => `<option value="${esc(option.value)}">${esc(option.label)}</option>`).join('')}</datalist><small>Enter one or more subject codes separated by commas.</small><div class="toolbar"><button class="primary-button" type="submit">Save exam preferences</button>${button('Reset', 'exam-reset', 'quiet-button')}</div></form><section><div class="section-heading"><h2>Your feed</h2>${button('Refresh', 'exam-feed', 'text-button')}</div><div class="card">${memory.examError ? errorBox(memory.examError, 'exam-feed') : hasFeed ? `${articles.length ? `<h3>Current affairs</h3>${articles.map((item) => resultRow({ ...item, kind: 'current-affairs' })).join('')}` : ''}${quizzes.length ? `<h3>Quizzes</h3>${quizzes.map((quiz) => `<div class="result-row"><div class="result-main"><span class="result-type">${esc(quiz.subject || 'QUIZ')} · ${esc(quiz.examStage || '')}</span><h3>${esc(quiz.title)}</h3><p>${quiz.questions?.length || 0} questions${quiz.difficulty ? ` · ${esc(quiz.difficulty)}` : ''}</p></div><button class="text-button" data-action="quiz-open" data-id="${esc(quiz.id)}">Start →</button></div>`).join('')}` : ''}${performance.length ? `<div class="section"><h3>Subject performance</h3>${performance.map((item) => `<div class="list-item"><b>${esc(item.subject)}</b><span>${Number(item.accuracy) || 0}% · ${Number(item.correct) || 0}/${Number(item.total) || 0}${item.weak ? ' · Needs practice' : ''}</span></div>`).join('')}</div>` : ''}` : empty('No personalized content yet', 'Save exam preferences to load the content currently available to your account.')}</div></section></div>`
  }
  function unavailableView(label, detail, retryAction) {
    return `${pageHead('FEATURE STATUS', label, detail)}<div class="card feature-status"><div class="feature-status-icon">!</div><h2>This feature is waiting on a backend route</h2><p>The website requested the documented endpoint and the backend returned 404. No sample content or success state is shown.</p>${button('Check again', retryAction, 'quiet-button')}</div>`
  }
  function endpointStatusView(label, description, error, retry, body) {
    if (error?.status === 404) return unavailableView(label, description, retry)
    if (error) return `${pageHead('FEATURE STATUS', label, description)}${errorBox(error, retry)}`
    return body
  }
  function views360View() {
    const items = recordsFrom(memory.views360)
    return endpointStatusView('360° views', 'Explore published immersive content from Contexta.', memory.views360Error, 'views-reload', `${pageHead('EXPLORE IN DEPTH', '360° views', 'Published immersive explainers from the Contexta library.')}<div class="card-grid">${items.length ? items.map((item) => `<article class="card topic-card"><div class="topic-top">${tag(item.categoryId || item.category || '360° VIEW')}</div><h3>${esc(item.title || 'Published 360° view')}</h3><p>${esc(item.summary || '')}</p><div class="topic-foot">${button('Open view →', 'view360-open', 'text-button', `data-id="${esc(item.id)}"`)}</div></article>`).join('') : empty('No published 360° views', 'Published immersive content will appear here when available.')}</div>`)
  }
  function view360DetailView() {
    const item = memory.view360Detail
    if (!item) return errorBox(memory.view360Error || new Error('This view could not be loaded.'), 'views-reload')
    const citation = (source) => source?.sourceUrl ? `<a class="reference-link" href="${esc(source.sourceUrl)}" target="_blank" rel="noreferrer">${esc(source.sourceName || 'Source')} ↗</a>` : ''
    const linkedItem = (link) => {
      if (link.url) return `<a class="reference-link" href="${esc(link.url)}" target="_blank" rel="noreferrer">${esc(link.title || 'Open source')} ↗</a>`
      const action = link.itemType === 'news' ? 'open-news' : link.itemType === 'current-affair' ? 'open-affair' : link.itemType === 'story' ? 'story-open' : 'open-knapp'
      return button(`${esc(link.title || 'Open related item')} →`, action, 'text-button', `data-id="${esc(link.itemId)}"`)
    }
    return `${pageHead('360° VIEW', item.title || 'Immersive topic', item.summary || '')}<article class="card reader-card">
      ${item.facts?.length ? `<section class="section"><h2>Facts</h2>${item.facts.map((fact) => `<div class="reader-content"><p>${esc(fact.claim)}</p>${citation(fact)}</div>`).join('')}</section>` : ''}
      ${item.perspectives?.length ? `<section class="section"><h2>Perspectives</h2>${item.perspectives.map((perspective) => `<div class="reader-content"><span class="result-type">${esc(perspective.role || 'Perspective')} · ${esc(perspective.stance || '')}</span><h3>${esc(perspective.voice || '')}</h3><p>${esc(perspective.argument || '')}</p>${citation(perspective)}</div>`).join('')}</section>` : ''}
      ${item.impacts?.length ? `<section class="section"><h2>Impact</h2>${item.impacts.map((impact) => `<div class="reader-content"><span class="result-type">${esc(impact.area || 'Impact')}</span><p>${esc(impact.analysis || '')}</p>${citation(impact)}</div>`).join('')}</section>` : ''}
      ${item.openQuestions ? `<section class="section"><h2>Open questions</h2><p class="prose">${esc(item.openQuestions)}</p></section>` : ''}
      ${item.links?.length ? `<section class="section"><h2>Related reading</h2><div class="toolbar">${item.links.map(linkedItem).join('')}</div></section>` : ''}
      ${!item.facts?.length && !item.perspectives?.length && !item.impacts?.length && !item.openQuestions && !item.links?.length ? empty('No details available', 'This published view has no optional detail sections.') : ''}</article>`
  }
  function dailyChallengeView() {
    const challenge = memory.dailyChallenge
    const leaderboard = recordsFrom(memory.dailyLeaderboard)
    if (!memory.token) return `${pageHead('DAILY LEARNING', 'Daily challenge', 'Track your learning streak and weekly progress.')}<div class="card form">${empty('Sign in to view your daily challenge', 'Your missions and weekly leaderboard are linked to your account.')}${button('Sign in', 'auth', 'primary-button')}</div>`
    if (memory.dailyChallengeError || memory.dailyLeaderboardError) return `${pageHead('DAILY LEARNING', 'Daily challenge', 'A short learning activity and weekly community leaderboard.')}${memory.dailyChallengeError ? errorBox(memory.dailyChallengeError, 'challenge-reload') : ''}${memory.dailyLeaderboardError ? errorBox(memory.dailyLeaderboardError, 'challenge-reload') : ''}`
    const missions = Array.isArray(challenge?.missions) ? challenge.missions : []
    const entries = Array.isArray(memory.dailyLeaderboard?.entries) ? memory.dailyLeaderboard.entries : leaderboard
    return `${pageHead('DAILY LEARNING', 'Daily challenge', challenge?.resetsAt ? `Daily progress · resets ${dateLabel(challenge.resetsAt)}` : 'Track your daily learning and weekly progress.')}<div class="content-layout"><section class="card reader-card">${challenge ? `<div class="stats"><div class="card"><b>${Number(challenge.xp) || 0} / ${Number(challenge.maxXP) || 0}</b><span>Today’s XP</span></div><div class="card"><b>${Number(challenge.streak) || 0}</b><span>Day streak</span></div><div class="card"><b>${Number(challenge.totalXP) || 0}</b><span>Total XP</span></div></div><p>${challenge.completed ? 'Today’s challenge is complete.' : 'Complete the missions below to build your streak.'}</p>${missions.map((mission) => `<div class="mission"><div class="mission-ring">${mission.completed ? '✓' : `${Number(mission.progress) || 0}/${Number(mission.target) || 0}`}</div><div><strong>${esc(mission.title || 'Daily mission')}</strong><small>${Number(mission.progress) || 0} of ${Number(mission.target) || 0} · ${Number(mission.xp) || 0} XP</small></div></div>`).join('')}${challenge.bestStreak ? `<p class="callout">Best streak: ${Number(challenge.bestStreak)} days · ${Number(challenge.completedDays) || 0} completed days</p>` : ''}${challenge.badges?.length ? `<section class="section"><h3>Badges</h3><div class="chip-row">${challenge.badges.map((badge) => `<span class="chip ${badge.earned ? 'active' : ''}">${badge.earned ? '✓ ' : ''}${esc(badge.title)}</span>`).join('')}</div></section>` : ''}${challenge.mastery?.length ? `<section class="section"><h3>Subject mastery</h3>${challenge.mastery.map((item) => `<div class="list-item"><b>${esc(item.subject)}</b><span>${esc(item.level)} · ${Number(item.accuracy) || 0}%</span></div>`).join('')}</section>` : ''}` : empty('Daily challenge unavailable', 'The API returned no challenge data.')}</section><aside class="card side-card"><h3>Weekly leaderboard</h3>${entries.length ? entries.map((entry) => `<div class="list-item"><b>${Number(entry.rank) || '–'}. ${esc(entry.label || 'Learner')}${entry.isMe ? ' · You' : ''}</b><span>${Number(entry.xp) || 0} XP</span></div>`).join('') : empty('No leaderboard entries', 'Earn XP to appear on this week’s leaderboard.')}${memory.dailyLeaderboard?.myRank ? `<p class="callout">Your rank: ${Number(memory.dailyLeaderboard.myRank)} · ${Number(memory.dailyLeaderboard.myXP) || 0} XP</p>` : ''}</aside></div>`
  }

  async function loadBase() {
    memory.loading = true; memory.loadErrors = {}
    const jobs = [
      api('/categories').then((data) => { memory.categories = contentItems(data); delete memory.demoSections.categories }).catch((error) => { memory.loadErrors.categories = error; memory.demoSections.categories = error; memory.categories = [] }),
      api('/knapps?page=1&limit=20').then((data) => { memory.knapps = contentItems(data); memory.knappsHasNext = memory.knapps.length === 20; delete memory.demoSections.knapps }).catch((error) => { memory.loadErrors.knapps = error; memory.demoSections.knapps = error; memory.knapps = []; memory.knappsHasNext = false }),
      api(`/news?language=${newsLanguage()}&page=1&limit=12`).then((data) => { memory.news = contentItems(data); memory.newsHasNext = memory.news.length === 12; delete memory.demoSections.news }).catch((error) => { memory.loadErrors.news = error; memory.demoSections.news = error; memory.news = []; memory.newsHasNext = false }),
    ]
    await Promise.all(jobs)
    memory.demoMode = false
    memory.loading = false
    memory.progress = readLocal('contexta-progress', null)
    if (memory.token) {
      api('/reading-progress').then((data) => { memory.progress = data || memory.progress; if (memory.page === 'home') renderPage() }).catch(() => {})
    }
    renderPage()
  }
  function renderPage() {
    const content = memory.page === 'home' ? homeView() : memory.page === 'onboarding' ? onboardingView() : memory.page === 'explore' ? exploreView() : memory.page === 'search' ? searchView() : memory.page === 'briefing' ? briefingView() : memory.page === 'news' ? newsView() : memory.page === 'globe' ? globeView() : memory.page === 'current-affairs' ? affairView() : memory.page === 'knowledge' ? knowledgeView() : memory.page === 'profile' ? profileView() : memory.page === 'settings' ? settingsView() : memory.page === 'auth' ? authView() : memory.page === 'knapp' ? detailView() : memory.page === 'story' ? storyView() : memory.page === 'affair-detail' ? affairDetailView() : memory.page === 'quiz' ? quizView() : memory.page === 'stories' ? storiesView() : memory.page === 'story-timeline' ? storyTimelineDetailView() : memory.page === 'revision' ? revisionView() : memory.page === 'exam-mode' ? examModeView() : memory.page === 'views-360' ? views360View() : memory.page === 'view360-detail' ? view360DetailView() : memory.page === 'daily-challenge' ? dailyChallengeView() : homeView()
    render(content, ['home', 'explore', 'search', 'briefing', 'news', 'knowledge', 'profile', 'stories', 'revision', 'exam-mode'].includes(memory.page) ? memory.page : '')
  }
  function isBookmarked(type, id) { return getGuestBookmarks().some((item) => item.type === type && item.id === id) }
  function getGuestBookmarks() { return readLocal('contexta-bookmarks', []) }
  async function toggleBookmark(type, id) {
    if (!id) return
    const current = isBookmarked(type, id)
    if (memory.token && type !== 'current-affair') {
      try { await api(`/bookmarks/${type}/${encodeURIComponent(id)}`, { method: current ? 'DELETE' : 'PUT' }) }
      catch (error) { notify(error.message, 'error'); return }
    }
    const updated = current ? getGuestBookmarks().filter((item) => item.id !== id || item.type !== type) : [...getGuestBookmarks(), { type, id }]
    writeLocal('contexta-bookmarks', updated)
    if (memory.token) refreshAccountData()
    renderPage()
  }
  async function refreshAccountData() {
    if (!memory.token) return
    try {
      const [profile, bookmarks, results] = await Promise.all([api('/auth/me'), api('/bookmarks'), api('/quiz-results').catch(() => [])])
      memory.user = profile.user
      memory.remoteBookmarks = bookmarks
      localStorage.setItem('contexta-user', JSON.stringify(profile.user))
      const localAffairs = getGuestBookmarks().filter((item) => item.type === 'current-affair')
      writeLocal('contexta-bookmarks', [...bookmarks.map((item) => ({ type: item.itemType, id: item.itemId })), ...localAffairs])
      if (results.length) writeLocal('contexta-quiz-history', results.map((item) => ({ quizId: item.quizId, title: item.quizId.startsWith('daily-') ? 'Daily quiz' : 'Quiz', score: item.bestScore, total: item.total, completedAt: item.lastAttemptAt })))
    } catch (error) { if (error.message.includes('401')) signOut() }
  }
  async function navigate(page, id = '') {
    document.querySelector('.shell')?.classList.remove('sidebar-open')
    memory.page = page
    memory.id = id
    memory.category = ''
    if (page === 'knapp') {
      memory.readerTab = 'what'
      render(pageHead('LOADING', 'Loading topic…'))
      try {
        try { memory.currentKnapp = await api(`/knapps/${encodeURIComponent(id)}`) }
        catch (error) {
          throw error
        }
        memory.progress = { itemType: 'knapp', itemId: id, tab: memory.readerTab, scrollPercent: 0, item: memory.currentKnapp }
        writeLocal('contexta-progress', memory.progress)
        const activity = readLocal('contexta-activity', { reads: [], quizzes: [], days: {} })
        const day = new Date().toISOString().slice(0, 10)
        if (!activity.reads.includes(id)) activity.reads.push(id)
        const readAlreadyToday = Boolean(activity.days?.[day]?.read)
        activity.days = { ...(activity.days || {}), [day]: { ...(activity.days?.[day] || {}), read: true } }
        activity.xp = (activity.xp || 0) + (readAlreadyToday ? 0 : 20)
        writeLocal('contexta-activity', activity)
        if (memory.token) {
          api('/reads', { method: 'POST', body: { itemType: 'knapp', itemId: id } }).catch(() => {})
          api('/reading-progress', { method: 'PUT', body: { itemType: 'knapp', itemId: id, tab: 'what', scrollPercent: 0 } }).catch(() => {})
        }
      }
      catch (error) { render(errorBox(error, 'nav-explore')); return }
    } else if (page === 'story') {
      const found = memory.news.find((item) => item.id === id)
      memory.currentStory = found || null
      if (!found) { try { const data = await api(`/news?language=${newsLanguage()}&page=1&limit=80`); memory.news = contentItems(data); memory.currentStory = memory.news.find((item) => item.id === id) || null } catch {} }
    } else if (page === 'briefing') {
      memory.newsError = null
      try { memory.news = contentItems(await api(`/news?language=${newsLanguage()}&page=1&limit=80`)); memory.newsHasNext = false }
      catch (error) { memory.newsError = error }
    } else if (page === 'affair-detail') {
      try { memory.currentAffair = await api(`/current-affairs/${encodeURIComponent(id)}`) } catch { memory.currentAffair = null }
      if (memory.token) api('/reads', { method: 'POST', body: { itemType: 'current-affair', itemId: id } }).catch(() => {})
    } else if (page === 'knowledge') {
      memory.knowledgeTab ||= 'bookmarks'
      if (memory.token) {
        try {
          if (memory.knowledgeTab === 'unread') memory.unread = await api('/unread?type=knapp&page=1&limit=20')
          if (memory.knowledgeTab === 'bookmarks' || memory.knowledgeTab === 'collections') {
            const remote = await api('/bookmarks')
            writeLocal('contexta-bookmarks', remote.map((item) => ({ type: item.itemType, id: item.itemId })))
            memory.remoteBookmarks = remote
          }
        } catch (error) { memory.loadError = error }
      }
    } else if (page === 'quiz') {
      memory.quiz = null
      memory.answer = null
      try { memory.quizzes = contentItems(await api('/quizzes')); delete memory.demoSections.quizzes }
      catch (error) { memory.quizzes = []; memory.demoSections.quizzes = error }
      memory.demoMode = false
    } else if (page === 'stories') {
      memory.storyFilter ||= 'all'
      memory.storiesError = null
      try { memory.stories = await api(`/stories?page=1&limit=20${memory.storyFilter === 'followed' ? '&following=true' : ''}`) } catch (error) { memory.storiesError = error }
    } else if (page === 'revision') {
      memory.revisionError = null
      if (memory.token) try { memory.revision = await api('/revision') } catch (error) { memory.revisionError = error }
    } else if (page === 'exam-mode') {
      memory.examError = null
      if (memory.token) {
        const [prefs, feed] = await Promise.allSettled([api('/exam-mode'), api('/exam-mode/feed')])
        if (prefs.status === 'fulfilled') {
          memory.examPreferences = prefs.value?.profile || null
          memory.examOptions = prefs.value?.options || {}
        } else memory.examError = prefs.reason
      if (feed.status === 'fulfilled') memory.examFeed = feed.value || null
        else if (feed.reason?.status === 409) memory.examFeed = null
        else memory.examError ||= feed.reason
      }
    } else if (page === 'views-360') {
      try { memory.views360 = await api('/views-360?page=1&limit=20') } catch (error) { memory.views360Error = error }
    } else if (page === 'daily-challenge') {
      memory.dailyChallengeError = null; memory.dailyLeaderboardError = null
      if (memory.token) {
        const [challenge, leaderboard] = await Promise.allSettled([api('/daily-challenge'), api('/daily-challenge/leaderboard')])
        memory.dailyChallengeError = challenge.status === 'rejected' ? challenge.reason : null
        memory.dailyLeaderboardError = leaderboard.status === 'rejected' ? leaderboard.reason : null
        memory.dailyChallenge = challenge.status === 'fulfilled' ? challenge.value : null
        memory.dailyLeaderboard = leaderboard.status === 'fulfilled' ? leaderboard.value : null
      }
    } else if (page === 'current-affairs') {
      await loadAffairs()
    }
    renderPage()
  }
  async function loadAffairs(page = 1) {
    const params = new URLSearchParams({ page: String(page), limit: '15' })
    if (memory.exam) params.set('examCategory', memory.exam)
    if (memory.subject) params.set('subject', memory.subject.trim().toLowerCase())
    try { const data = await api(`/current-affairs?${params}`); memory.affairs = page === 1 ? data.docs || [] : [...(memory.affairs || []), ...(data.docs || [])]; memory.affairPage = page; memory.affairsHasNext = data.hasNextPage }
    catch (error) { memory.affairs = []; memory.loadError = error }
  }
  async function startQuiz(id) {
    try {
      if (id === 'daily') {
        try { memory.quiz = await api('/quizzes/daily'); delete memory.demoSections.quizzes }
        catch (error) { memory.quiz = null; memory.quizError = error; memory.demoSections.quizzes = error; memory.demoMode = false }
      } else memory.quiz = [...(memory.quizzes || []), ...(memory.examFeed?.quizzes || [])].find((quiz) => quiz.id === id)
      if (!memory.quiz?.questions?.length) throw new Error('This quiz has no published questions.')
      memory.quizIndex = 0; memory.quizAnswers = []; memory.answer = null; memory.page = 'quiz'; renderPage()
    } catch (error) { memory.quizError = error; render(errorBox(error, 'quiz-retry-load')) }
  }
  async function answerQuestion(index) {
    if (!memory.quiz || memory.answer !== null) return
    memory.answer = index
    memory.quizAnswers[memory.quizIndex] = index
    const question = memory.quiz.questions[memory.quizIndex]
    if (memory.token && index !== question.correctIndex) {
      try {
        if (!question.sourceQuizId) throw new Error('This question is missing its source quiz reference.')
        await api('/revision/misses', { method: 'POST', body: { sourceQuizId: question.sourceQuizId, questionId: question.id, selectedIndex: index } })
      }
      catch (error) { notify(`Answer saved locally. Revision sync failed: ${error.message}`, 'error') }
    }
    renderPage()
  }
  async function finishQuiz() {
    const score = memory.quizAnswers.reduce((total, answer, index) => total + (answer === memory.quiz.questions[index].correctIndex ? 1 : 0), 0)
    const result = { quizId: memory.quiz.id, title: memory.quiz.title, score, total: memory.quiz.questions.length, completedAt: new Date().toISOString() }
    const history = readLocal('contexta-quiz-history')
    writeLocal('contexta-quiz-history', [result, ...history])
    const activity = progressLabel(); const day = new Date().toISOString().slice(0, 10); activity.mission.quiz = true; activity.quizzes.push(result)
    const existingActivity = readLocal('contexta-activity', {})
    const quizAlreadyToday = Boolean(existingActivity.days?.[day]?.quiz)
    writeLocal('contexta-activity', { ...activity, xp: (existingActivity.xp || 0) + (quizAlreadyToday ? 0 : 30), days: { ...(existingActivity.days || {}), [day]: activity.mission } })
    if (memory.token) { try { await api('/quiz-results', { method: 'POST', body: { quizId: result.quizId, score, total: result.total } }) } catch (error) { memory.quizSaveError = error.message } }
    memory.quizIndex = memory.quiz.questions.length
    memory.answer = null
    renderPage()
  }
  function saveReadingProgress() {
    const item = memory.currentKnapp
    if (!item) return
    const activity = readLocal('contexta-activity', { reads: [], quizzes: [] })
    if (!activity.reads.includes(item.id)) activity.reads.push(item.id)
    const day = new Date().toISOString().slice(0, 10)
    activity.days = { ...(activity.days || {}), [day]: { ...(activity.days?.[day] || {}), read: true } }
    writeLocal('contexta-activity', activity)
    const sections = ['what', 'why', 'when', 'where', 'who', 'how']
    memory.progress = { itemType: 'knapp', itemId: item.id, tab: memory.readerTab, scrollPercent: Math.round(sections.indexOf(memory.readerTab) / (sections.length - 1) * 100), item }
    writeLocal('contexta-progress', memory.progress)
    if (memory.token) api('/reading-progress', { method: 'PUT', body: { itemType: 'knapp', itemId: item.id, tab: memory.readerTab, scrollPercent: memory.progress.scrollPercent } }).catch(() => {})
  }
  async function submitAuth(event) {
    event.preventDefault()
    const form = new FormData(event.target)
    const mode = String(form.get('mode'))
    const email = String(form.get('email') || '')
    const password = String(form.get('password') || '')
    const name = String(form.get('name') || '')
    const status = document.querySelector('#auth-message')
    status.textContent = 'Connecting to Contexta…'
    try {
      const response = await api(`/auth/${mode}`, { method: 'POST', body: mode === 'register' ? { name, email, password } : { email, password } })
      memory.token = response.token
      memory.user = response.user
      localStorage.setItem('contexta-token', response.token)
      localStorage.setItem('contexta-user', JSON.stringify(response.user))
      const guestBookmarks = getGuestBookmarks()
      const guestActivity = readLocal('contexta-activity', { reads: [], quizzes: [] })
      const guestScores = readLocal('contexta-quiz-history')
      const syncFailures = await syncGuestData(guestBookmarks, guestActivity, guestScores)
      await refreshAccountData()
      memory.page = 'profile'
      renderPage()
      if (syncFailures.length) notify(`Signed in, but ${syncFailures.join(', ')} could not be synced. Use Sync account data to retry.`, 'error')
    } catch (error) { status.textContent = error.message }
  }
  async function syncGuestData(bookmarks = getGuestBookmarks(), activity = readLocal('contexta-activity', { reads: [] }), scores = readLocal('contexta-quiz-history')) {
    const tasks = []
    const serverBookmarks = bookmarks.filter((item) => item.type === 'knapp' || item.type === 'news').map((item) => ({ itemType: item.type, itemId: item.id }))
    const reads = (activity.reads || []).map((itemId) => ({ itemType: 'knapp', itemId }))
    const results = scores.map((item) => ({ quizId: item.quizId, score: Number(item.score), bestScore: Number(item.score), total: Number(item.total), attempts: 1, lastAttemptAt: item.completedAt }))
    if (serverBookmarks.length) tasks.push(['bookmarks', api('/bookmarks/sync', { method: 'POST', body: { items: serverBookmarks } })])
    if (reads.length) tasks.push(['reading history', api('/reads/sync', { method: 'POST', body: { items: reads } })])
    if (results.length) tasks.push(['quiz history', api('/quiz-results/sync', { method: 'POST', body: { results } })])
    const outcomes = await Promise.allSettled(tasks.map(([, promise]) => promise))
    return outcomes.flatMap((outcome, index) => outcome.status === 'rejected' ? [tasks[index][0]] : [])
  }
  function signOut() {
    memory.token = null; memory.user = null; memory.remoteBookmarks = null
    localStorage.removeItem('contexta-token'); localStorage.removeItem('contexta-user')
    memory.page = 'home'; renderPage()
  }
  async function runSearch() {
    if (memory.searchTerm.length < 2) return renderPage()
    memory.searchBusy = true; renderPage()
    memory.searchError = null
    const params = new URLSearchParams({ q: memory.searchTerm })
    if (memory.searchType) params.set('type', memory.searchType)
    try {
      const result = await api(`/search?${params}`)
      memory.searchResults = [...(result.knapps || []).map((item) => ({ ...item, kind: 'knapp' })), ...(result.news || []).map((item) => ({ ...item, kind: 'news' })), ...(result.currentAffairs || []).map((item) => ({ ...item, kind: 'current-affairs' }))]
      writeLocal('contexta-recent-searches', [memory.searchTerm, ...readLocal('contexta-recent-searches', []).filter((term) => term !== memory.searchTerm)].slice(0, 8))
    } catch (error) { memory.searchResults = []; memory.searchError = error }
    memory.searchBusy = false; renderPage()
  }
  async function submitSearch(event) {
    event.preventDefault()
    memory.searchTerm = String(new FormData(event.target).get('query') || '').trim()
    return runSearch()
  }
  function saveNote() {
    const title = document.querySelector('#note-title')?.value.trim()
    const body = document.querySelector('#note-body')?.value.trim()
    if (!title || !body) return notify('Add a title and note text first.', 'error')
    const notes = readLocal('contexta-notes')
    if (Number.isInteger(memory.editNoteIndex) && notes[memory.editNoteIndex]) notes[memory.editNoteIndex] = { ...notes[memory.editNoteIndex], title, body, updatedAt: new Date().toISOString() }
    else notes.unshift({ title, body, createdAt: new Date().toISOString() })
    writeLocal('contexta-notes', notes); memory.editNoteIndex = null; notify('Note saved on this device.'); renderPage()
  }

  document.addEventListener('click', async (event) => {
    const control = event.target.closest('[data-action]')
    if (!control) return
    const action = control.dataset.action
    const id = control.dataset.id || ''
    if (action === 'toggle-sidebar') {
      if (window.matchMedia('(max-width: 900px)').matches) document.querySelector('.shell')?.classList.toggle('sidebar-open')
      else { memory.sidebarCollapsed = !memory.sidebarCollapsed; localStorage.setItem('contexta-sidebar-collapsed', memory.sidebarCollapsed ? '1' : '0'); renderPage() }
      return
    }
    if (action === 'toggle-theme' || action === 'set-profile-theme') { memory.theme = action === 'set-profile-theme' ? control.dataset.theme : resolvedTheme() === 'dark' ? 'light' : 'dark'; localStorage.setItem('contexta-theme', memory.theme); renderPage(); return }
    if (action === 'auth-create-account') { memory.authMode = 'register'; return navigate('auth') }
    if (action === 'auth-mode-toggle') { const mode = document.querySelector('#auth-mode'); if (mode) { mode.value = mode.value === 'login' ? 'register' : 'login'; mode.dispatchEvent(new Event('change', { bubbles: true })) }; return }
    if (action === 'auth-password-toggle') { const input = document.querySelector('#auth-password'); if (input) { input.type = input.type === 'password' ? 'text' : 'password'; control.setAttribute('aria-label', input.type === 'password' ? 'Show password' : 'Hide password'); control.innerHTML = icon(input.type === 'password' ? 'eye' : 'eyeOff') }; return }
    if (action === 'auth-social') { notify(`${control.dataset.provider} sign-in is not available in the current backend.`, 'info'); return }
    if (action === 'feature-next' || action === 'feature-prev') { const count = memory.knapps.length; if (count > 0) memory.featureIndex = ((memory.featureIndex || 0) + (action === 'feature-next' ? 1 : count - 1)) % count; return renderPage() }
    if (action === 'forgot-password') { notify('Password recovery is unavailable because the backend has no reset endpoint.', 'info'); return }
    if (action === 'edit-note') { memory.editNoteIndex = Number(control.dataset.index); return renderPage() }
    if (action === 'cancel-note') { memory.editNoteIndex = null; return renderPage() }
    if (action === 'edit-note') { memory.editNoteIndex = Number(control.dataset.index); return renderPage() }
    if (action === 'cancel-note') { memory.editNoteIndex = null; return renderPage() }
    if (action === 'story-filter') { memory.storyFilter = control.dataset.filter || 'all'; return navigate('stories') }
    if (action === 'stories-reload') return navigate('stories')
    if (action === 'story-open') {
      memory.id = id; memory.timelineError = null; memory.timelineDetail = null; memory.storyFollowed = false
      try { memory.timelineDetail = await api(`/stories/${encodeURIComponent(id)}`); if (memory.token) { const follow = await api(`/stories/${encodeURIComponent(id)}/follow`); memory.storyFollowed = Boolean(follow?.following ?? follow?.isFollowing ?? follow?.followed) } }
      catch (error) { memory.timelineError = error }
      memory.page = 'story-timeline'; return renderPage()
    }
    if (action === 'view360-open') {
      memory.view360Error = null; memory.view360Detail = null
      try { memory.view360Detail = await api(`/views-360/${encodeURIComponent(id)}`); memory.page = 'view360-detail' }
      catch (error) { memory.view360Error = error; memory.page = 'view360-detail' }
      return renderPage()
    }
    if (action === 'story-follow') {
      if (!memory.token) { notify('Sign in to follow story timelines.', 'info'); return navigate('auth') }
      try { await api(`/stories/${encodeURIComponent(id)}/follow`, { method: memory.storyFollowed ? 'DELETE' : 'PUT' }); memory.storyFollowed = !memory.storyFollowed; notify(memory.storyFollowed ? 'Story added to your following list.' : 'Story unfollowed.'); return renderPage() }
      catch (error) { notify(error.message, 'error'); return }
    }
    if (action === 'revision-reload') return navigate('revision')
    if (action === 'revision-answer') { memory.revisionAnswers ||= {}; memory.revisionAnswers[id] = { selectedIndex: Number(control.dataset.index) }; return renderPage() }
    if (action === 'revision-self-assess') { memory.revisionAnswers ||= {}; memory.revisionAnswers[id] = { remembered: control.dataset.remembered === 'true' }; return renderPage() }
    if (action === 'revision-submit') {
      const item = recordsFrom(memory.revision).find((entry) => String(entry.reviewId) === id)
      const answer = memory.revisionAnswers?.[id]
      if (!item || !answer || (item.itemType === 'question' && answer.selectedIndex === undefined) || (item.itemType !== 'question' && answer.remembered === undefined)) return notify('Choose your answer before submitting.', 'error')
      const body = item.itemType === 'question' ? { reviewId: item.reviewId, selectedIndex: answer.selectedIndex } : { reviewId: item.reviewId, remembered: answer.remembered }
      try { await api('/revision/review', { method: 'POST', body }); memory.revisionAnswers = {}; notify('Revision response submitted.'); return navigate('revision') }
      catch (error) { notify(error.message, 'error'); return }
    }
    if (action === 'exam-feed') {
      try { memory.examFeed = await api('/exam-mode/feed'); memory.examError = null } catch (error) { memory.examFeed = error.status === 409 ? null : memory.examFeed; memory.examError = error.status === 409 ? null : error }
      return renderPage()
    }
    if (action === 'exam-reset') {
      try { await api('/exam-mode', { method: 'DELETE' }); memory.examPreferences = null; memory.examFeed = null; notify('Exam preferences reset.'); return navigate('exam-mode') }
      catch (error) { notify(error.message, 'error'); return }
    }
    if (action === 'views-reload') return navigate('views-360')
    if (action === 'challenge-reload') return navigate('daily-challenge')
    if (action === 'reload-base') { await loadBase(); return }
    if (action === 'section') { memory.section = control.dataset.section; memory.readerMode = null; memory.contentMode = memory.section === 'topics' ? 'all' : memory.section; return navigate('explore') }
    if (action === 'nav' && control.dataset.page === 'explore') { memory.section = 'explore'; memory.contentMode = 'all' }
    if (action === 'nav') return navigate(control.dataset.page || 'home')
    if (action === 'quick-format') { memory.contentMode = control.dataset.mode || 'knapp'; return memory.contentMode === 'quiz' ? navigate('quiz') : navigate('explore') }
    if (action === 'nav-explore') return navigate('explore')
    if (action === 'auth') return navigate('auth')
    if (action === 'settings-toggle-notifications') { const prefs = readLocal('contexta-preferences', { notifications: true }); prefs.notifications = prefs.notifications === false; writeLocal('contexta-preferences', prefs); notify(`In-app notifications ${prefs.notifications ? 'enabled' : 'disabled'}.`); return renderPage() }
    if (action === 'settings-toggle-reminder') return setDailyReminder(!Boolean(readLocal('contexta-preferences', {}).dailyReminder))
    if (action === 'settings-rate') { const rating = Math.max(1, Math.min(5, Number(control.dataset.rating) || 0)); writeLocal('contexta-rating', rating); notify(`Thanks for rating Contexta ${rating} out of 5.`); return renderPage() }
    if (action === 'settings-feedback-send') {
      const message = document.querySelector('#settings-feedback')?.value.trim()
      if (!message) return notify('Write a little feedback first.', 'error')
      writeLocal('contexta-feedback', [{ message, createdAt: new Date().toISOString() }, ...readLocal('contexta-feedback')].slice(0, 20))
      notify('Feedback saved in this browser. It has not been sent to support.')
      return renderPage()
    }
    if (action === 'settings-share') {
      try {
        if (navigator.share) await navigator.share({ title: 'Contexta', text: 'Know more. Understand better.', url: location.origin })
        else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(location.origin); notify('Contexta link copied.') }
        else notify('Sharing is not supported by this browser.', 'info')
      } catch (error) { if (error.name !== 'AbortError') notify('Could not share this link.', 'error') }
      return
    }
    if (action === 'settings-clear-data') {
      if (!window.confirm('Clear Contexta data saved in this browser, including its sign-in? This cannot be undone.')) return
      const keys = Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index)).filter((key) => key?.startsWith('contexta-'))
      for (const key of keys) localStorage.removeItem(key)
      location.reload()
      return
    }
    if (action === 'settings-help') { memory.page = 'settings'; renderPage(); window.setTimeout(() => document.querySelector('#settings-feedback')?.focus(), 0); return }
    if (action === 'premium-toggle') { const enabled = !readLocal('contexta-premium', false); writeLocal('contexta-premium', enabled); notify(enabled ? 'Premium preview enabled on this browser.' : 'Premium preview disabled.'); return renderPage() }
    if (action === 'briefing-reload') return navigate('briefing')
    if (action === 'settings-save-name') { const name = document.querySelector('#setting-display-name')?.value.trim() || ''; writeLocal('contexta-display-name', name); notify(name ? 'Display name saved on this browser.' : 'Display name cleared.'); return renderPage() }
    if (action === 'settings-export') {
      const data = Object.fromEntries(['contexta-display-name', 'contexta-preferences', 'contexta-bookmarks', 'contexta-notes', 'contexta-quiz-history', 'contexta-activity', 'contexta-progress', 'contexta-rating', 'contexta-feedback'].map((key) => [key, readLocal(key, null)]))
      const file = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(file); const link = document.createElement('a'); link.href = url; link.download = 'contexta-learning-data.json'; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); notify('Local learning data exported.'); return
    }
    if (action === 'open-knapp') return navigate('knapp', id)
    if (action === 'open-news') return navigate('story', id)
    if (action === 'open-affair') return navigate('affair-detail', id)
    if (action === 'reader-mode') { memory.readerMode = control.dataset.mode; return renderPage() }
    if (action === 'share') return void (navigator.share ? navigator.share({ title: memory.currentKnapp?.title, url: location.href }).catch(() => {}) : navigator.clipboard?.writeText(location.href).then(() => notify('Link copied')))
    if (action === 'bookmark') return toggleBookmark('knapp', id)
    if (action === 'bookmark-news') return toggleBookmark('news', id)
    if (action === 'bookmark-affair') return toggleBookmark('current-affair', id)
    if (action === 'category') {
      memory.category = id; memory.categoryKnapps = null; memory.exploreError = null; memory.page = 'explore'
      if (id) { try { const data = await api(`/knapps?categoryId=${encodeURIComponent(id)}&page=1&limit=20`); memory.categoryKnapps = Array.isArray(data) ? data : data.items || [] } catch (error) { memory.exploreError = error; memory.categoryKnapps = []; memory.demoSections.knapps = error; memory.demoMode = false } }
      return renderPage()
    }
    if (action === 'reload-category') { const id = memory.category; return id ? (async () => { try { const data = await api(`/knapps?categoryId=${encodeURIComponent(id)}&page=1&limit=20`); memory.categoryKnapps = Array.isArray(data) ? data : data.items || []; memory.exploreError = null } catch (error) { memory.exploreError = error }; renderPage() })() : navigate('explore') }
    if (action === 'news-category') { memory.page = 'news'; memory.category = id; return renderPage() }
    if (action === 'search-type') { memory.searchType = control.dataset.type || ''; return memory.searchTerm ? runSearch() : renderPage() }
    if (action === 'recent-search') { memory.searchTerm = control.dataset.query || ''; return runSearch() }
    if (action === 'interest-toggle') { const preferences = readLocal('contexta-preferences', { interests: [] }); const interests = preferences.interests || []; preferences.interests = interests.includes(id) ? interests.filter((item) => item !== id) : [...interests, id]; writeLocal('contexta-preferences', preferences); return renderPage() }
    if (action === 'onboard-next') { memory.onboardingStep = Math.min(3, memory.onboardingStep + 1); return renderPage() }
    if (action === 'onboard-skip') { memory.onboardingStep = 3; return renderPage() }
    if (action === 'onboarding-finish' || action === 'onboarding-skip') { localStorage.setItem('contexta-onboarded', '1'); memory.page = 'home'; return renderPage() }
    if (action === 'knowledge-tab') { memory.knowledgeTab = control.dataset.tab; return navigate('knowledge') }
    if (action === 'exam') { memory.exam = id; return navigate('current-affairs') }
    if (action === 'subject') { memory.subject = id; return navigate('current-affairs') }
    if (action === 'reader-tab') { memory.readerTab = control.dataset.tab; saveReadingProgress(); return renderPage() }
    if (action === 'reader-next' || action === 'reader-prev') { const sections = ['what', 'why', 'when', 'where', 'who', 'how']; const next = sections.indexOf(memory.readerTab) + (action === 'reader-next' ? 1 : -1); if (sections[next]) memory.readerTab = sections[next]; saveReadingProgress(); return renderPage() }
    if (action === 'finish-reading') { memory.completedKnappId = memory.currentKnapp.id; memory.progress = null; localStorage.removeItem('contexta-progress'); if (memory.token) api('/reading-progress', { method: 'PUT', body: { itemType: 'knapp', itemId: memory.currentKnapp.id, tab: memory.readerTab, scrollPercent: 100, completed: true } }).catch(() => {}); return renderPage() }
    if (action === 'linked-quiz') { try { memory.quizzes = contentItems(await api(`/quizzes?knappId=${encodeURIComponent(memory.currentKnapp.id)}`)); if (!memory.quizzes.length) throw new Error('No quiz has been published for this topic yet.'); memory.page = 'quiz'; return startQuiz(memory.quizzes[0].id) } catch (error) { notify(error.message, 'error') } }
    if (action === 'quiz') { memory.quiz = null; memory.page = 'quiz'; memory.quizzes = contentItems(await api('/quizzes').catch(() => [])); return renderPage() }
    if (action === 'quiz-daily') return startQuiz('daily')
    if (action === 'quiz-open') return startQuiz(id)
    if (action === 'answer') return answerQuestion(Number(control.dataset.index))
    if (action === 'quiz-next') { if (memory.quizIndex + 1 < memory.quiz.questions.length) { memory.quizIndex += 1; memory.answer = null; return renderPage() } return finishQuiz() }
    if (action === 'quiz-retry') { memory.quizIndex = 0; memory.quizAnswers = []; memory.answer = null; return renderPage() }
    if (action === 'quiz-retry-load') return startQuiz('daily')
    if (action === 'quiz-reset') { memory.quiz = null; return renderPage() }
    if (action === 'resume') { const p = memory.progress; return p?.itemType === 'knapp' ? navigate('knapp', p.itemId) : p?.itemId ? navigate('affair-detail', p.itemId) : navigate('explore') }
    if (action === 'more-knapps') { try { const page = Math.ceil(memory.knapps.length / 20) + 1; const next = contentItems(await api(`/knapps?page=${page}&limit=20`)); memory.knapps.push(...next); memory.knappsHasNext = next.length === 20; renderPage() } catch (error) { notify(error.message, 'error') } }
    if (action === 'more-news') { try { const page = Math.ceil(memory.news.length / 12) + 1; const next = contentItems(await api(`/news?language=${newsLanguage()}&page=${page}&limit=12`)); memory.news.push(...next); memory.newsHasNext = next.length === 12; renderPage() } catch (error) { notify(error.message, 'error') } }
    if (action === 'more-affairs') { await loadAffairs((memory.affairPage || 1) + 1); return renderPage() }
    if (action === 'save-note') return saveNote()
    if (action === 'delete-note') { const notes = readLocal('contexta-notes'); notes.splice(Number(control.dataset.index), 1); writeLocal('contexta-notes', notes); notify('Note deleted.'); return renderPage() }
    if (action === 'sync') {
      const failures = await syncGuestData()
      try { await refreshAccountData() } catch (error) { return notify(error.message, 'error') }
      renderPage()
      notify(failures.length ? `${failures.join(', ')} could not be synced. Try again later.` : 'Account data refreshed.')
      return
    }
    if (action === 'signout') return signOut()
    if (action === 'delete-account') {
      if (!window.confirm('Permanently delete your Contexta account? This cannot be undone.')) return
      try { await api('/auth/me', { method: 'DELETE' }); localStorage.removeItem('contexta-token'); localStorage.removeItem('contexta-user'); memory.token = null; memory.user = null; notify('Your account was deleted.'); return navigate('home') }
      catch (error) { notify(error.message, 'error'); return }
    }
  })
  document.addEventListener('change', (event) => {
    if (event.target.id === 'auth-mode') {
      const registering = event.target.value === 'register'
      memory.authMode = registering ? 'register' : 'login'
      const nameField = document.querySelector('#name-field')
      const nameInput = document.querySelector('#auth-name')
      const submit = document.querySelector('.auth-submit')
      const createPrompt = document.querySelector('.auth-create')
      if (nameField) nameField.hidden = !registering
      if (nameInput) nameInput.required = registering
      if (submit) submit.textContent = registering ? 'Create account' : 'Sign in'
      if (createPrompt) createPrompt.innerHTML = registering ? `Already have an account? <button type="button" data-action="auth-mode-toggle">Sign in</button>` : `Don’t have an account? <button type="button" data-action="auth-mode-toggle">Create an account</button>`
    }
    if (event.target.id === 'topic-sort') { memory.topicSort = event.target.value; renderPage() }
    if (event.target.id === 'setting-font-size' || event.target.id === 'setting-depth') {
      const prefs = readLocal('contexta-preferences', {})
      if (event.target.id === 'setting-font-size') prefs.fontSize = Number(event.target.value)
      if (event.target.id === 'setting-depth') prefs.depth = event.target.value
      writeLocal('contexta-preferences', prefs)
      if (event.target.id === 'setting-font-size') document.documentElement.style.setProperty('--reader-font-size', `${prefs.fontSize}px`)
      notify('Reading preference saved on this browser.')
    }
  })
  document.addEventListener('submit', (event) => {
    if (event.target.id === 'auth-form') submitAuth(event)
    if (event.target.id === 'search-form') submitSearch(event)
    if (event.target.id === 'exam-preferences-form') {
      event.preventDefault()
      const data = new FormData(event.target)
      const preferences = { goal: String(data.get('goal')), stage: String(data.get('stage')), subjects: String(data.get('subjects') || '').split(',').map((item) => item.trim()).filter(Boolean) }
      api('/exam-mode', { method: 'PUT', body: preferences }).then((result) => { memory.examPreferences = result?.profile || preferences; notify('Exam preferences saved.'); return navigate('exam-mode') }).catch((error) => { memory.examError = error; notify(error.message, 'error'); renderPage() })
    }
    if (event.target.id === 'global-search-form') {
      event.preventDefault()
      memory.searchTerm = String(new FormData(event.target).get('query') || '').trim()
      memory.searchType = ''
      memory.page = 'search'
      renderPage()
      if (memory.searchTerm.length >= 2) runSearch()
    }
  })
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); document.querySelector('.global-search input')?.focus() }
  })
  window.addEventListener('hashchange', () => { if (location.hash === '#news') navigate('news'); if (location.hash === '#learn') navigate('explore') })

  memory.knowledgeTab = 'bookmarks'
  if (!localStorage.getItem('contexta-onboarded')) memory.page = 'onboarding'
  renderPage()
  loadBase()
  window.setInterval(checkDailyReminder, 60000)
  document.addEventListener('visibilitychange', checkDailyReminder)
})()
