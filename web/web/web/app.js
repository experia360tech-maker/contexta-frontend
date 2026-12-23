
/* Contexta web client. Published content and account data come from the mobile API. */
(() => {
  const API = (window.CONTEXTA_API_BASE || 'https://contexta-web-backend.onrender.com/api/mobile').replace(/\/+$/, '')
  const memory = {
    page: 'home', id: '', category: '', subject: '', exam: '', searchType: '', searchTerm: '',
    categories: [], knapps: [], news: [], affairs: [], progress: null, quiz: null, quizIndex: 0, knappsHasNext: false, newsHasNext: false,
      demoSections: {}, demoMode: false, contentMode: 'all',
    quizAnswers: [], answer: null, user: (() => { try { return JSON.parse(localStorage.getItem('contexta-user') || 'null') } catch { return null } })(),
    token: localStorage.getItem('contexta-token'), readerTab: 'what', note: null, busy: false,
    sidebarCollapsed: localStorage.getItem('contexta-sidebar-collapsed') === '1',
    theme: localStorage.getItem('contexta-theme') || 'light',
  }
  const readLocal = (key, fallback = []) => { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)) } catch { return fallback } }
  const writeLocal = (key, value) => localStorage.setItem(key, JSON.stringify(value))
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
    gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', bell: 'M6 9a6 6 0 0112 0c0 7 2 8 2 8H4s2-1 2-8M10 21h4', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5'
  }
  const icon = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`
  function shell(content, active = memory.page) {
    const current = active === 'explore' ? (memory.section || 'explore') : active
    const name = memory.user?.name || readLocal('contexta-display-name', '') || 'Guest reader'
    const item = ([key, ic, label]) => `<button class="side-link ${current === key ? 'active' : ''}" ${current === key ? 'aria-current="page"' : ''} ${['topics', 'knapp', '5w1h'].includes(key) ? `data-action="section" data-section="${key}"` : `data-action="nav" data-page="${key}"`}>${icon(ic)}<span>${label}</span></button>`
    const discover = [['home','home','Home'],['explore','explore','Explore'],['topics','topics','Topics'],['knapp','knapp','Knapp'],['5w1h','target','5W1H'],['news','news','Daily Briefing']]
    const learning = [['knowledge','mark','My Knowledge'],['quiz','quiz','Quizzes'],['profile','user','Profile'],['settings','gear','Settings']]
    return `<div class="shell" data-theme="${memory.theme}">
      <aside class="side">
        <button class="side-brand" data-action="nav" data-page="home"><span class="side-logo">${icon('knapp')}</span><span><b>Contexta<i>.</i></b><small>Know more. Understand better.</small></span></button>
        <nav aria-label="Main navigation"><p>DISCOVER</p>${discover.map(item).join('')}<p>YOUR LEARNING</p>${learning.map(item).join('')}</nav>
        <div class="side-promo"><b>Make it yours.</b><span>Choose the subjects you’re curious about to tailor your daily feed.</span><button data-action="nav" data-page="settings">Personalize feed</button></div>
        <button class="side-user" data-action="nav" data-page="${memory.user ? 'profile' : 'auth'}"><i>${esc(name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase())}</i><span><b>${esc(name)}</b><small>${memory.user ? 'View profile' : 'Sign in to sync'}</small></span></button>
      </aside>
      <div class="workspace">
        <header class="topbar">
          <form class="global-search" id="global-search-form" role="search">${icon('search')}<input name="query" id="global-search" value="${memory.page === 'search' ? esc(memory.searchTerm) : ''}" placeholder="Search topics, articles, quizzes…" autocomplete="off" aria-label="Search topics, articles and quizzes"/><kbd>⌘ K</kbd></form>
          <div class="top-actions"><span class="header-date">${new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' })}</span><button class="square" aria-label="Unread topics" data-action="knowledge-tab" data-tab="unread">${icon('bell')}</button><button class="square" data-action="nav" data-page="${memory.user ? 'profile' : 'auth'}">${icon('user')} ${memory.user ? 'Account' : 'Sign in'}</button></div>
        </header>
        <main class="main">${content}<footer class="footer"><strong>Contexta.</strong><span>Read · Understand · Remember</span><button class="text-button" data-action="nav" data-page="settings">Settings</button></footer></main>
      </div>
    </div>`
  }
  function render(content, active) { window.__contextaRender(shell(content, active)) }
  function empty(title, body) { return `<div class="empty-state"><span class="brand-mark">C</span><h3>${esc(title)}</h3><p>${esc(body)}</p></div>` }
  function errorBox(error, retry = '') { return `<div class="error-state"><b>Could not load this right now.</b><p>${esc(error?.message || 'Check your connection and try again.')}</p>${error?.endpoint ? `<small class="error-endpoint">${esc(error.endpoint)}</small>` : ''}${retry ? button('Retry', retry, 'quiet-button') : ''}</div>` }
  function pageHead(eyebrow, title, description = '') { return `<div class="page-head"><div><div class="kicker">${esc(eyebrow)}</div><h1>${esc(title)}</h1></div>${description ? `<p>${esc(description)}</p>` : ''}</div>` }
  const categoryGlyphs = { money: '◉', briefcase: '▰', leaf: '♧', scale: '⚖', landmark: '⌂', users: '◎', 'cpu-64-bit': '✦', earth: '◉' }
  function categoryGlyph(category) { return categoryGlyphs[category.icon] || categoryGlyphs[category.id] || '◇' }
  const catName = (id) => memory.categories.find((c) => c.id === id)?.name || id || 'Topic'
  function topicCard(item) {
    const label = (memory.page === 'explore' && { knapp: 'Knapp', '5w1h': '5W1H' }[memory.section]) || 'Read'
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
    const picks = memory.knapps.filter((item) => item.id !== featured?.id && (!interests.length || interests.includes(item.categoryId))).slice(0, 4)
    const activity = progressLabel()
    const completed = Number(activity.mission.read) + Number(activity.mission.quiz)
    const resume = memory.progress?.item ? `<div class="mission"><div class="mission-ring">↗</div><div><strong>Continue reading</strong><small>${esc(memory.progress.item.title || 'Your last topic')} · ${Math.round(memory.progress.scrollPercent || 0)}% complete</small></div>${button('Continue', 'resume', 'primary-button')}</div>` : ''
    const categories = memory.categories.slice(0, 8)
    const savedCount = getGuestBookmarks().length
    const week = Array.from({ length: 7 }, (_, offset) => { const date = new Date(); date.setDate(date.getDate() - 6 + offset); const key = date.toISOString().slice(0, 10); const record = readLocal('contexta-activity', {}).days?.[key]; return `<span class="week-day ${record?.read || record?.quiz ? 'week-day-done' : ''} ${offset === 6 ? 'week-day-today' : ''}"><small>${date.toLocaleDateString(undefined, { weekday: 'short' })}</small><b>${date.getDate()}</b></span>` }).join('')
    const hero = featured ? `<section class="home-feature" style="--feature-image:url('${esc(featured.imageUrl || '')}')"><span class="feature-label">✦ IN FOCUS</span><h2 class="feature-title">${esc(featured.title)}</h2><p class="feature-summary">${esc(featured.summary)}</p><span class="feature-meta">◷ ${Number(featured.readTimeMin) || 0} min read&nbsp; · &nbsp;${esc(featured.categoryId || 'Topic')}</span><div class="feature-controls">${button('Read the story', 'open-knapp', 'feature-read-button', `data-id="${esc(featured.id)}"`)}${button(isBookmarked('knapp', featured.id) ? 'Saved ✓' : 'Save story', 'bookmark', 'feature-save-button', `data-id="${esc(featured.id)}"`)}${memory.knapps.length > 1 ? `<div class="carousel-controls">${button('‹', 'feature-prev', 'carousel-arrow', 'aria-label="Previous featured topic"')}${button(`${featuredIndex + 1} / ${memory.knapps.length}`, 'feature-next', 'carousel-count', 'aria-label="Next featured topic"')}${button('›', 'feature-next', 'carousel-arrow', 'aria-label="Next featured topic"')}</div>` : ''}</div></section>` : `<div class="home-feature home-feature-empty"><span class="feature-label">WELCOME TO CONTEXTA</span><h2 class="feature-title">Read the story.<br/>Understand the context.</h2><p class="feature-summary">Published topics will appear here when they are available from the Contexta API.</p>${button('Explore topics →', 'nav', 'feature-read-button', 'data-page="explore"')}</div>`
    const displayName = memory.user?.name || readLocal('contexta-display-name', '')
    return `<div class="home-heading"><div><span class="kicker">YOUR CONTEXT, EVERY DAY</span><h1>Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}${displayName ? `, ${esc(displayName.split(' ')[0])}` : ''} ☀️</h1><p>Stay informed. Understand the bigger picture.</p></div>${button('▤ &nbsp; Daily quiz', 'quiz', 'quiet-button home-daily-quiz')}</div>
      <div class="home-layout"><section class="home-main-column">${hero}
        <section class="quick-access-grid" aria-label="Quick learning features">${[['knapp', '▣', 'Knapp', 'Quick reads', 'explore'], ['5w1h', '◎', '5W1H', 'Deep context', 'explore'], ['quiz', '☷', 'Quiz', 'Test yourself', 'quiz'], ['explore', '◈', 'Explore', 'Discover more', 'explore']].map(([key, icon, label, caption, page]) => `<button class="quick-access-card quick-${key}" data-action="${key === 'knapp' || key === '5w1h' ? 'quick-format' : 'nav'}" data-mode="${key}" data-page="${page}"><span class="quick-icon">${icon}</span><span><b>${label}</b><small>${caption}</small></span><span class="quick-arrow">›</span></button>`).join('')}</section>
        <section class="section home-category-section"><div class="section-heading"><h2>Explore by category</h2>${button('Explore all →', 'nav', 'text-button', 'data-page="explore"')}</div><div class="category-grid">${categories.length ? categories.map((category) => `<button class="category-tile" data-action="category" data-id="${esc(category.id)}"><span class="category-symbol">${categoryGlyph(category)}</span><b>${esc(category.name)}</b></button>`).join('') : memory.loading ? '<span class="skeleton skeleton-category"></span>'.repeat(8) : memory.loadErrors?.categories ? errorBox(memory.loadErrors.categories, 'reload-base') : empty('No categories available', 'The category endpoint returned no published records.')}</div></section>
        ${resume}<section class="section"><div class="section-heading"><h2>Today’s picks</h2>${button('View all →', 'nav', 'text-button', 'data-page="explore"')}</div><div class="home-picks-grid">${picks.length ? picks.slice(0, 4).map(topicCard).join('') : memory.loading ? '<span class="skeleton skeleton-topic"></span>'.repeat(2) : memory.loadErrors?.knapps ? errorBox(memory.loadErrors.knapps, 'reload-base') : empty('No other published topics yet', 'New topics will appear here as they are published.')}</div></section>
        <section class="section"><div class="section-heading"><h2>Daily briefing</h2>${button('All briefs →', 'nav', 'text-button', 'data-page="news"')}</div><div class="home-news-grid">${memory.news.length ? memory.news.slice(0, 3).map(newsCard).join('') : memory.loading ? '<span class="skeleton skeleton-news"></span>'.repeat(2) : memory.loadErrors?.news ? errorBox(memory.loadErrors.news, 'reload-base') : empty('No published news briefs yet', 'The briefing will update when live articles are available.')}</div></section>
      </section><aside class="home-rail">
        <section class="card rail-card daily-mission-card"><div class="section-heading"><h2>Daily mission</h2><span class="rail-progress">${completed}/2 done</span></div><div class="mission-hero"><span class="mission-ring">${completed}/2</span><div><strong>A little every day</strong><small>${completed === 2 ? 'Today’s goal is complete.' : `${2 - completed} activities to reach today’s goal.`}</small></div></div><div class="mission-checklist"><span class="${activity.mission.read ? 'done' : ''}">✓ &nbsp; Read one story</span><span class="${activity.mission.quiz ? 'done' : ''}">✓ &nbsp; Complete the daily quiz</span></div>${button(activity.mission.read ? 'Take the daily quiz' : 'Continue learning', activity.mission.read ? 'quiz' : (featured ? 'open-knapp' : 'nav'), 'primary-button rail-action', activity.mission.read ? '' : `data-id="${featured ? esc(featured.id) : ''}" data-page="explore"`)}<div class="streak-panel"><span class="streak-icon">♨</span><span><b>${activity.streak} day streak</b><small>Reading activity on this browser</small></span></div><div class="week-strip">${week}</div></section>
        <section class="card rail-card"><div class="section-heading"><h2>5W1H highlights</h2>${button('Browse →', 'nav', 'text-button', 'data-page="explore"')}</div>${memory.knapps.slice(0, 3).map((item) => `<button class="rail-story" data-action="open-knapp" data-id="${esc(item.id)}"><span class="rail-thumb" style="background-image:url('${esc(item.imageUrl || '')}')"></span><span><b>${esc(item.title)}</b><small>${Number(item.readTimeMin) || 0} min · ${esc(item.categoryId)}</small></span></button>`).join('') || '<p class="callout">Published topics will appear here.</p>'}</section>
        <section class="card rail-card"><div class="section-heading"><h2>My Knowledge</h2>${button('Open →', 'nav', 'text-button', 'data-page="knowledge"')}</div><div class="knowledge-stats"><div><b>${savedCount}</b><small>Saved</small></div><div><b>${activity.reads.length}</b><small>Read</small></div><div><b>${activity.xp}</b><small>XP · this device</small></div></div><button class="knowledge-summary" data-action="nav" data-page="knowledge"><span class="knowledge-icon">▣</span><span><b>Your learning vault</b><small>Bookmarks, notes and quiz history</small></span><span class="knowledge-arrow">›</span></button></section>
      </aside></div>`
  }
  function onboardingView() {
    const selected = readLocal('contexta-preferences', {}).interests || []
    return `${pageHead('WELCOME TO CONTEXTA', 'Learn in context.', 'A calmer way to follow the news and understand the ideas behind it.')}
      <div class="content-layout"><section class="card reader-card"><div class="kicker">YOUR PERSONAL LIBRARY</div><h2 style="color:var(--navy);font-size:24px;margin:10px 0">Choose what you want to explore</h2><p style="color:var(--muted);font-size:12px">Pick a few interests to shape your recommended topics. You can change them any time.</p><div class="chip-row" style="flex-wrap:wrap">${memory.categories.map((category) => `<button class="chip ${selected.includes(category.id) ? 'active' : ''}" data-action="interest-toggle" data-id="${esc(category.id)}">${esc(category.name)} ${selected.includes(category.id) ? '✓' : '+'}</button>`).join('')}</div><div class="toolbar">${button('Continue to Contexta →', 'onboarding-finish', 'primary-button')}${button('Skip for now', 'onboarding-skip', 'quiet-button')}</div></section><aside class="card side-card"><span style="font-size:34px;color:var(--orange)">✳</span><h3>Read. Understand. Remember.</h3><p class="callout">Explore published topics, browse live news, and keep your learning together.</p></aside></div>`
  }
  function exploreView() {
    const categories = memory.categories.map((category) => `<button class="chip ${memory.category === category.id ? 'active' : ''}" data-action="category" data-id="${esc(category.id)}">${esc(category.name)}</button>`).join('')
    const source = memory.category ? (memory.categoryKnapps || memory.knapps.filter((item) => item.categoryId === memory.category)) : memory.knapps
    const topics = [...source].sort((a, b) => memory.topicSort === 'title' ? String(a.title).localeCompare(String(b.title)) : memory.topicSort === 'duration' ? Number(a.readTimeMin || 0) - Number(b.readTimeMin || 0) : 0)
    const section = memory.section || 'explore'
    const [title, intro] = { explore: ['Explore', 'Discover topics across your favorite subjects.'], topics: ['Topics', 'Read stories and build a deeper understanding of what matters.'], knapp: ['Knapp', 'Get the key points in a few minutes, then explore the full context.'], '5w1h': ['5W1H', 'Explore the What, Why, Who, When, Where and How behind every story.'] }[section]
    const subjects = section === 'explore' ? `<h2 class="browse">Browse subjects</h2><div class="subjects">${memory.categories.map((c) => { const n = memory.knapps.filter((k) => k.categoryId === c.id).length; return `<button class="category-tile" data-action="category" data-id="${esc(c.id)}"><span class="category-symbol">${categoryGlyph(c)}</span><span><b>${esc(c.name)}</b><small>${n} topic${n === 1 ? '' : 's'}</small></span></button>` }).join('')}</div>` : ''
    return `<div class="title-row"><div><h1>${title}</h1><p>${intro}</p></div><button class="quiet-button" data-action="nav" data-page="settings">My interests</button></div>${subjects}
      <div class="chip-row"><button class="chip ${!memory.category ? 'active' : ''}" data-action="category" data-id="">All topics</button>${categories}</div>
      ${section === 'explore' ? `<div class="content-modes" aria-label="Learning format">${[['all','Articles'],['knapp','Knapp'],['5w1h','5W1H'],['quiz','Quiz']].map(([mode,label]) => `<button class="content-mode ${memory.contentMode === mode ? 'active' : ''}" data-action="quick-format" data-mode="${mode}">${label}</button>`).join('')}</div>` : ''}
      <div class="section-heading"><h2>${memory.category ? esc(memory.categories.find((x) => x.id === memory.category)?.name || 'Topics') : 'Latest topics'}</h2><label class="sort-control">Sort <select id="topic-sort"><option value="recent" ${!memory.topicSort || memory.topicSort === 'recent' ? 'selected' : ''}>Recently published</option><option value="title" ${memory.topicSort === 'title' ? 'selected' : ''}>Title</option><option value="duration" ${memory.topicSort === 'duration' ? 'selected' : ''}>Reading time</option></select></label></div>
      ${memory.exploreError ? errorBox(memory.exploreError, 'reload-category') : ''}<p class="result-count">${topics.length} loaded</p>
      <div class="card-grid">${topics.length ? topics.map(topicCard).join('') : empty('No topics in this subject', 'Try another category or check back after more topics are published.')}</div>
      ${memory.knappsHasNext ? `<div class="toolbar">${button('Load more topics', 'more-knapps', 'quiet-button')}</div>` : ''}
      <section class="section journey-section"><div class="section-heading"><h2>More ways to learn</h2></div><div class="journey-grid">${[['current-affairs','◷','Current affairs','Exam-ready updates'],['news','▤','Daily briefing','Source-led news'],['stories','◎','Story timelines','Follow developments'],['revision','↻','Smart revision','Review missed questions'],['exam-mode','⌖','Exam mode','Personalize preparation'],['daily-challenge','✦','Daily challenge','Learn with the community'],['views-360','◉','360° views','Explore immersive topics']].map(([page,icon,title,caption]) => `<button class="journey-tile" data-action="nav" data-page="${page}"><span>${icon}</span><b>${title}</b><small>${caption}</small><i>›</i></button>`).join('')}</div></section>`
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
    return `${titleRow('Daily briefing', 'Stay informed with concise, source-led briefs.')}
      <div class="chip-row">${[{ id: '', name: 'All topics' }, ...memory.categories].map((c) => `<button class="chip ${(memory.category || '') === c.id ? 'active' : ''}" data-action="news-category" data-id="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div>
      ${memory.loadErrors?.news ? errorBox(memory.loadErrors.news, 'reload-base') : list.length ? `<div class="card-grid">${list.map(briefCard).join('')}</div>` : empty('No published news in this category', 'Choose another category or check back later.')}
      ${memory.newsHasNext ? `<div class="toolbar">${button('Load more news', 'more-news', 'quiet-button')}</div>` : ''}`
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
    const tabs = [['bookmarks', 'Bookmarks'], ['unread', 'Unread'], ['reading', 'Reading history'], ['history', 'Quiz history'], ['notes', 'My notes'], ['references', 'References']]
    let body = ''
    if (memory.knowledgeTab === 'bookmarks') {
      const saved = getGuestBookmarks()
      body = `<div class="card">${saved.length ? saved.map((entry) => { const remote = memory.remoteBookmarks?.find((x) => x.itemType === entry.type && x.itemId === entry.id)?.item; const item = remote || (entry.type === 'news' ? memory.news.find((x) => x.id === entry.id) : entry.type === 'current-affair' ? memory.currentAffair?.id === entry.id ? memory.currentAffair : memory.affairs.find((x) => x.id === entry.id) : memory.knapps.find((x) => x.id === entry.id)); const openAction = entry.type === 'news' ? 'open-news' : entry.type === 'current-affair' ? 'open-affair' : 'open-knapp'; return item ? `<div class="result-row"><div class="result-main"><span class="result-type">${entry.type}</span><h3>${esc(item.title || item.headline)}</h3><p>${esc(item.summary || item.snippet || '')}</p></div><button class="text-button" data-action="${openAction}" data-id="${esc(entry.id)}">Open →</button></div>` : `<div class="list-item">Saved item ${esc(entry.id)} <small>(content is not currently loaded)</small></div>` }).join('') : empty('Your knowledge vault is empty', 'Save a topic or news brief to find it here.')}</div>`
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
    const row = (t, d, attrs) => `<button class="pref" ${attrs}><span><b>${t}</b><small>${d}</small></span><i>›</i></button>`
    return `${titleRow('Profile', 'Manage your account, interests and reading preferences.')}
      <div class="profile-grid"><section class="card who"><i class="avatar">${esc(name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase())}</i><h2>${esc(name)}</h2><small>${user ? esc(user.email) : 'Not signed in'}</small>
      <div class="knowledge-stats"><div><b>${a.reads.length}</b><small>Read</small></div><div><b>${a.quizzes.length}</b><small>Quizzes</small></div><div><b>${getGuestBookmarks().length}</b><small>Saved</small></div></div>
      ${user ? button('Sync account data', 'sync', 'quiet-button') + button('Sign out', 'signout', 'quiet-button') : button('Sign in', 'auth', 'primary-button') + '<small>Guest activity is saved on this browser.</small>'}</section>
      <div><section class="card pad"><h2>My interests</h2><p>${interests.length ? interests.map((id) => esc(catName(id))).join(', ') : 'No interests selected.'}</p>${button('Manage interests', 'nav', 'quiet-button', 'data-page="settings"')}</section>
      <section class="card pad"><h2>Account &amp; preferences</h2>${row('Notifications', readLocal('contexta-preferences', {}).notifications === false ? 'Off' : 'On', 'data-action="settings-toggle-notifications"')}${row('App settings', 'Theme and reading preferences', 'data-action="nav" data-page="settings"')}</section></div></div>`
  }
  function settingsView() {
    const prefs = readLocal('contexta-preferences', { depth: '5w1h', fontSize: 18, interests: [], notifications: true })
    const fontSize = [16, 18, 20, 22].includes(Number(prefs.fontSize)) ? Number(prefs.fontSize) : 18
    const depth = ['knapp', '5w1h', 'full'].includes(prefs.depth) ? prefs.depth : '5w1h'
    const displayName = readLocal('contexta-display-name', '')
    const switchControl = (label, checked, action) => `<button class="setting-switch ${checked ? 'is-on' : ''}" type="button" role="switch" aria-label="${label}" aria-checked="${checked}" data-action="${action}"><span></span></button>`
    return `${pageHead('PREFERENCES', 'Settings', 'Customize your Contexta experience.')}
      <section class="card settings-panel" aria-labelledby="reading-settings-title"><h2 id="reading-settings-title">Reading &amp; display</h2>
        <div class="setting-row"><div class="setting-copy"><b>Dark mode</b><small>Switch between light and dark themes.</small></div>${switchControl('Dark mode', memory.theme === 'dark', 'toggle-theme')}</div>
        <div class="setting-row"><div class="setting-copy"><label for="setting-font-size">Reading text size</label><small>Adjust the article reader’s text size.</small></div><select id="setting-font-size" aria-label="Reading text size"><option value="16" ${fontSize === 16 ? 'selected' : ''}>16 px</option><option value="18" ${fontSize === 18 ? 'selected' : ''}>18 px</option><option value="20" ${fontSize === 20 ? 'selected' : ''}>20 px</option><option value="22" ${fontSize === 22 ? 'selected' : ''}>22 px</option></select></div>
        <div class="setting-row"><div class="setting-copy"><label for="setting-depth">Reading depth</label><small>Choose your preferred opening format.</small></div><select id="setting-depth" aria-label="Reading depth"><option value="knapp" ${depth === 'knapp' ? 'selected' : ''}>Knapp</option><option value="5w1h" ${depth === '5w1h' ? 'selected' : ''}>5W1H</option><option value="full" ${depth === 'full' ? 'selected' : ''}>Full article</option></select></div>
        <div class="setting-row"><div class="setting-copy"><b>In-app notifications</b><small>Show mission reminders inside Contexta.</small></div>${switchControl('In-app notifications', prefs.notifications !== false, 'settings-toggle-notifications')}</div>
        <div class="setting-row setting-name-row"><div class="setting-copy"><label for="setting-display-name">Display name</label><small>Personalize your greeting on this browser.</small></div><div class="setting-name-control"><input id="setting-display-name" value="${esc(displayName)}" placeholder="Your name" maxlength="60"/>${button('Save', 'settings-save-name', 'quiet-button')}</div></div>
      </section>
      <section class="card settings-panel connection-panel" aria-labelledby="connection-title"><h2 id="connection-title">Content connection</h2>
        <div class="connection-row"><div class="connection-icon">◉</div><div class="setting-copy"><b>${memory.demoMode ? 'Sample preview' : 'Live content connected'}</b><small>${memory.demoMode ? 'Showing clearly marked sample content until the mobile API is reachable.' : 'Topics and news are loading from the Contexta mobile API.'}</small></div>${button(memory.demoMode ? 'Retry connection' : 'Check connection', 'reload-base', 'quiet-button')}</div>
        <div class="connection-row"><div class="connection-icon">▣</div><div class="setting-copy"><b>Local learning data</b><small>Bookmarks, quiz attempts, preferences and notes are stored on this browser. Preferences do not sync because the backend has no settings endpoint.</small></div>${button('Export data', 'settings-export', 'quiet-button')}</div>
        <div class="connection-row"><div class="connection-icon">?</div><div class="setting-copy"><b>Help and support</b><small>More information about the application.</small></div>${button('Help', 'settings-help', 'quiet-button')}</div>
      </section>`
  }
  function authView() {
    return `${pageHead('WELCOME TO CONTEXTA', 'Sign in or create an account', 'Sync your saved topics and quiz results.')}
      <form class="card form auth-card" id="auth-form"><span class="auth-mark">C</span><label for="auth-mode">Account action</label><select id="auth-mode" name="mode"><option value="login">Sign in</option><option value="register">Create account</option></select><div id="name-field" hidden><label for="auth-name">Full name</label><input id="auth-name" name="name" autocomplete="name"/></div><label for="auth-email">Email</label><input id="auth-email" name="email" type="email" autocomplete="email" required/><label for="auth-password">Password</label><input id="auth-password" name="password" type="password" autocomplete="current-password" minlength="8" required/><p class="callout" id="auth-message">Passwords need at least 8 characters.</p><button class="primary-button" type="submit">Continue</button><button class="text-button" type="button" data-action="forgot-password">Forgot password?</button><p class="callout">Password reset and social sign-in are not available in the current backend API.</p></form>`
  }
  function detailView() {
    const item = memory.currentKnapp
    if (!item) return empty('Topic unavailable', 'This topic could not be loaded from the API.')
    const q = { what: 'What is it?', why: 'Why does it matter?', who: 'Who is involved?', when: 'When did it happen?', where: 'Where does it matter?', how: 'How does it work?' }
    const keys = Object.keys(q), tab = q[memory.readerTab] ? memory.readerTab : 'what', n = keys.indexOf(tab)
    const mode = memory.readerMode || (memory.section === 'knapp' ? 'knapp' : '5w1h')
    const block = (k) => `<h2>${q[k]}</h2><p>${esc(item[k] || 'This topic has no published information in this section.')}</p>`
    const tabs = (list, on, action, attr) => `<div class="seg">${list.map(([k, l]) => `<button class="${on === k ? 'active' : ''}" data-action="${action}" data-${attr}="${k}">${l}</button>`).join('')}</div>`
    const related = memory.knapps.filter((k) => k.id !== item.id).slice(0, 2)
    return `<div class="title-row"><button class="text-button" data-action="section" data-section="topics">‹ All topics</button><div class="toolbar"><button class="quiet-button" data-action="share">Share</button><button class="quiet-button" data-action="bookmark" data-id="${esc(item.id)}">${isBookmarked('knapp', item.id) ? 'Saved' : 'Save'}</button></div></div>
      <div class="content-layout"><section>${item.imageUrl ? `<img class="hero-img" src="${esc(item.imageUrl)}" alt="">` : ''}<div class="card reader-card"><small>${esc(catName(item.categoryId))} · ${Number(item.readTimeMin) || 0} min read</small><h1>${esc(item.title)}</h1><p>${esc(item.summary)}</p>
      ${tabs([['full', 'Full article'], ['knapp', 'Knapp'], ['5w1h', '5W1H']], mode, 'reader-mode', 'mode')}
      ${mode === '5w1h' ? `${tabs(keys.map((k) => [k, k[0].toUpperCase() + k.slice(1)]), tab, 'reader-tab', 'tab')}<small>Section ${n + 1} of 6</small><progress max="6" value="${n + 1}"></progress><div class="prose">${block(tab)}</div>` : `<div class="prose">${(mode === 'full' ? keys : ['what', 'why']).map(block).join('')}</div>`}
      <div class="title-row">${button('Add note', 'knowledge-tab', 'quiet-button', 'data-tab="notes"')}${mode === '5w1h' ? (n < 5 ? button('Next section', 'reader-next') : button('Finish reading', 'finish-reading')) : button('Finish reading', 'finish-reading')}</div>${memory.completedKnappId === item.id ? '<p class="callout">Topic complete.</p>' : ''}</div></section>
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

  function recordsFrom(data) { return Array.isArray(data) ? data : data?.docs || data?.items || data?.queue || data?.results || [] }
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
    return `${pageHead('REVIEW WHAT YOU LEARNED', 'Smart revision', 'Practice questions you previously missed.')}<div class="toolbar">${button('Refresh queue', 'revision-reload', 'quiet-button')}</div>${memory.revisionError ? errorBox(memory.revisionError, 'revision-reload') : items.length ? `<div class="card-grid">${items.map((item) => `<article class="card form"><span class="result-type">${esc(item.category || item.subject || 'REVIEW')}</span><h3>${esc(item.question || item.text || item.prompt || 'Review question')}</h3>${(item.options || []).map((option, index) => `<button class="answer ${memory.revisionAnswers?.[item.id] === index ? 'selected' : ''}" data-action="revision-answer" data-id="${esc(item.id || item.reviewId)}" data-index="${index}">${esc(option)}</button>`).join('')}<button class="primary-button" data-action="revision-submit" data-id="${esc(item.id || item.reviewId)}">Submit review</button></article>`).join('')}</div>` : empty('Your review queue is clear', 'Missed quiz questions will be added to this queue when the backend supports the flow.')}`
  }
  function examModeView() {
    if (!memory.token) return `${pageHead('PERSONALIZED PREPARATION', 'Exam mode', 'Set a study goal and receive a tailored content feed.')}<div class="card form">${empty('Sign in to use exam mode', 'Your exam preferences and feed are account-specific.')}${button('Sign in', 'auth', 'primary-button')}</div>`
    const prefs = memory.examPreferences || {}
    const feed = recordsFrom(memory.examFeed)
    return `${pageHead('PERSONALIZED PREPARATION', 'Exam mode', 'Choose an exam goal and subjects to personalize your learning.')}<div class="content-layout"><form class="card form" id="exam-preferences-form"><label for="exam-goal">Exam goal</label><select id="exam-goal" name="goal"><option value="upsc" ${prefs.goal === 'upsc' ? 'selected' : ''}>UPSC</option><option value="mpsc" ${prefs.goal === 'mpsc' ? 'selected' : ''}>MPSC</option></select><label for="exam-stage">Stage</label><select id="exam-stage" name="stage"><option value="prelims" ${prefs.stage === 'prelims' ? 'selected' : ''}>Prelims</option><option value="mains" ${prefs.stage === 'mains' ? 'selected' : ''}>Mains</option></select><label for="exam-subjects">Subjects</label><input id="exam-subjects" name="subjects" value="${esc((prefs.subjects || []).join(', '))}" placeholder="polity, economy"/><div class="toolbar"><button class="primary-button" type="submit">Save exam preferences</button>${button('Reset', 'exam-reset', 'quiet-button')}</div></form><section><div class="section-heading"><h2>Your feed</h2>${button('Refresh', 'exam-feed', 'text-button')}</div><div class="card">${memory.examError ? errorBox(memory.examError, 'exam-feed') : feed.length ? feed.map((item) => resultRow({ ...item, kind: item.kind || 'knapp' })).join('') : empty('No personalized content yet', 'Save exam preferences to load the content currently available to your account.')}</div></section></div>`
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
    return item ? `${pageHead('360° VIEW', item.title || 'Immersive topic', item.summary || '')}<article class="card reader-card">${item.imageUrl ? `<img class="reader-cover" src="${esc(item.imageUrl)}" alt="${esc(item.title || '360° view')}"/>` : ''}<p>${esc(item.content || item.description || item.summary || '')}</p><div class="callout">Interactive media is rendered only when the backend response provides a supported asset URL.</div></article>` : errorBox(memory.view360Error || new Error('This view could not be loaded.'), 'views-reload')
  }
  function dailyChallengeView() {
    const challenge = memory.dailyChallenge
    const leaderboard = recordsFrom(memory.dailyLeaderboard)
    if (memory.dailyChallengeError?.status === 404 || memory.dailyLeaderboardError?.status === 404) return unavailableView('Daily learning challenge', 'The documented daily-challenge or leaderboard route currently returns 404.', 'challenge-reload')
    if (memory.dailyChallengeError || memory.dailyLeaderboardError) return `${pageHead('DAILY LEARNING', 'Daily challenge', 'A short learning activity and weekly community leaderboard.')}${memory.dailyChallengeError ? errorBox(memory.dailyChallengeError, 'challenge-reload') : ''}${memory.dailyLeaderboardError ? errorBox(memory.dailyLeaderboardError, 'challenge-reload') : ''}`
    return `${pageHead('DAILY LEARNING', 'Daily challenge', 'A short learning activity and weekly community leaderboard.')}<div class="content-layout"><section class="card reader-card">${challenge ? `<span class="result-type">${esc(challenge.date || 'TODAY')}</span><h2>${esc(challenge.title || 'Daily learning challenge')}</h2><p>${esc(challenge.description || challenge.summary || '')}</p>${challenge.quizId ? button('Start challenge quiz', 'quiz-open', 'primary-button', `data-id="${esc(challenge.quizId)}"`) : ''}` : empty('No challenge is published today', 'The backend returned no challenge for today.')}</section><aside class="card side-card"><h3>Weekly leaderboard</h3>${leaderboard.length ? leaderboard.map((entry, index) => `<div class="list-item"><b>${index + 1}. ${esc(entry.name || entry.user?.name || 'Learner')}</b><span>${esc(entry.points ?? entry.xp ?? '')}</span></div>`).join('') : empty('No leaderboard entries', 'The backend returned no weekly leaderboard entries.')}</aside></div>`
  }

  async function loadBase() {
    memory.loading = true; memory.loadErrors = {}
    const jobs = [
      api('/categories').then((data) => { memory.categories = data || []; delete memory.demoSections.categories }).catch((error) => { memory.loadErrors.categories = error; memory.demoSections.categories = error; memory.categories = [] }),
      api('/knapps?page=1&limit=20').then((data) => { memory.knapps = data || []; memory.knappsHasNext = memory.knapps.length === 20; delete memory.demoSections.knapps }).catch((error) => { memory.loadErrors.knapps = error; memory.demoSections.knapps = error; memory.knapps = []; memory.knappsHasNext = false }),
      api(`/news?language=${newsLanguage()}&page=1&limit=12`).then((data) => { memory.news = data || []; memory.newsHasNext = memory.news.length === 12; delete memory.demoSections.news }).catch((error) => { memory.loadErrors.news = error; memory.demoSections.news = error; memory.news = []; memory.newsHasNext = false }),
    ]
    await Promise.all(jobs)
    memory.demoMode = false
    memory.loading = false
    memory.progress = readLocal('contexta-progress', null)
    if (memory.token) {
      api('/reading-progress').then((data) => { memory.progress = data || memory.progress; if (memory.page === 'home') renderPage() }).catch(() => {})
    }
    if (!localStorage.getItem('contexta-onboarded')) memory.page = 'onboarding'
    renderPage()
  }
  function renderPage() {
    const content = memory.page === 'home' ? homeView() : memory.page === 'onboarding' ? onboardingView() : memory.page === 'explore' ? exploreView() : memory.page === 'search' ? searchView() : memory.page === 'news' ? newsView() : memory.page === 'globe' ? globeView() : memory.page === 'current-affairs' ? affairView() : memory.page === 'knowledge' ? knowledgeView() : memory.page === 'profile' ? profileView() : memory.page === 'settings' ? settingsView() : memory.page === 'auth' ? authView() : memory.page === 'knapp' ? detailView() : memory.page === 'story' ? storyView() : memory.page === 'affair-detail' ? affairDetailView() : memory.page === 'quiz' ? quizView() : memory.page === 'stories' ? storiesView() : memory.page === 'story-timeline' ? storyTimelineDetailView() : memory.page === 'revision' ? revisionView() : memory.page === 'exam-mode' ? examModeView() : memory.page === 'views-360' ? views360View() : memory.page === 'view360-detail' ? view360DetailView() : memory.page === 'daily-challenge' ? dailyChallengeView() : homeView()
    render(content, ['home', 'explore', 'search', 'knowledge', 'profile', 'stories', 'revision', 'exam-mode'].includes(memory.page) ? memory.page : '')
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
      if (!found) { try { const data = await api(`/news?language=${newsLanguage()}&page=1&limit=80`); memory.news = data || []; memory.currentStory = memory.news.find((item) => item.id === id) || null } catch {} }
    } else if (page === 'affair-detail') {
      try { memory.currentAffair = await api(`/current-affairs/${encodeURIComponent(id)}`) } catch { memory.currentAffair = null }
      if (memory.token) api('/reads', { method: 'POST', body: { itemType: 'current-affair', itemId: id } }).catch(() => {})
    } else if (page === 'knowledge') {
      memory.knowledgeTab ||= 'bookmarks'
      if (memory.token) {
        try {
          if (memory.knowledgeTab === 'unread') memory.unread = await api('/unread?type=knapp&page=1&limit=20')
          if (memory.knowledgeTab === 'bookmarks') {
            const remote = await api('/bookmarks')
            writeLocal('contexta-bookmarks', remote.map((item) => ({ type: item.itemType, id: item.itemId })))
            memory.remoteBookmarks = remote
          }
        } catch (error) { memory.loadError = error }
      }
    } else if (page === 'quiz') {
      memory.quiz = null
      memory.answer = null
      try { memory.quizzes = await api('/quizzes'); delete memory.demoSections.quizzes }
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
        if (prefs.status === 'fulfilled') memory.examPreferences = prefs.value
        if (feed.status === 'fulfilled') memory.examFeed = feed.value
        else memory.examError = feed.reason
      }
    } else if (page === 'views-360') {
      try { memory.views360 = await api('/views-360?page=1&limit=20') } catch (error) { memory.views360Error = error }
    } else if (page === 'daily-challenge') {
      const [challenge, leaderboard] = await Promise.allSettled([api('/daily-challenge'), api('/daily-challenge/leaderboard')])
      memory.dailyChallengeError = challenge.status === 'rejected' ? challenge.reason : null
      memory.dailyLeaderboardError = leaderboard.status === 'rejected' ? leaderboard.reason : null
      memory.dailyChallenge = challenge.status === 'fulfilled' ? challenge.value : null
      memory.dailyLeaderboard = leaderboard.status === 'fulfilled' ? leaderboard.value : null
    } else if (page === 'current-affairs') {
      await loadAffairs()
    }
    renderPage()
  }
  async function loadAffairs(page = 1) {
    const params = new URLSearchParams({ page: String(page), limit: '15' })
    if (memory.exam) params.set('examCategory', memory.exam)
    if (memory.subject) params.set('subject', memory.subject)
    try { const data = await api(`/current-affairs?${params}`); memory.affairs = page === 1 ? data.docs || [] : [...(memory.affairs || []), ...(data.docs || [])]; memory.affairPage = page; memory.affairsHasNext = data.hasNextPage }
    catch (error) { memory.affairs = []; memory.loadError = error }
  }
  async function startQuiz(id) {
    try {
      if (id === 'daily') {
        try { memory.quiz = await api('/quizzes/daily'); delete memory.demoSections.quizzes }
        catch (error) { memory.quiz = null; memory.quizError = error; memory.demoSections.quizzes = error; memory.demoMode = false }
      } else memory.quiz = memory.quizzes.find((quiz) => quiz.id === id)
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
      try { await api('/revision/misses', { method: 'POST', body: { sourceQuizId: memory.quiz.id, questionId: question.id, selectedIndex: index } }) }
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
      await Promise.all([
        api('/bookmarks/sync', { method: 'POST', body: { items: guestBookmarks.filter((item) => item.type !== 'current-affair').map((item) => ({ itemType: item.type, itemId: item.id })) } }).catch(() => {}),
        api('/reads/sync', { method: 'POST', body: { items: (guestActivity.reads || []).map((itemId) => ({ itemType: 'knapp', itemId })) } }).catch(() => {}),
        api('/quiz-results/sync', { method: 'POST', body: { results: guestScores.map((item) => ({ quizId: item.quizId, bestScore: item.score, total: item.total })) } }).catch(() => {}),
      ])
      await refreshAccountData()
      memory.page = 'profile'
      renderPage()
    } catch (error) { status.textContent = error.message }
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
    if (action === 'toggle-theme') { memory.theme = memory.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('contexta-theme', memory.theme); renderPage(); return }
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
    if (action === 'revision-answer') { memory.revisionAnswers ||= {}; memory.revisionAnswers[id] = Number(control.dataset.index); control.classList.add('selected'); return }
    if (action === 'revision-submit') {
      const item = recordsFrom(memory.revision).find((entry) => String(entry.id || entry.reviewId) === id)
      try { await api('/revision/review', { method: 'POST', body: { reviewId: item?.reviewId || item?.id, remembered: Boolean(item?.correctIndex === memory.revisionAnswers?.[id]), selectedIndex: memory.revisionAnswers?.[id] ?? -1 } }); notify('Revision response submitted.'); return navigate('revision') }
      catch (error) { notify(error.message, 'error'); return }
    }
    if (action === 'exam-feed') {
      try { memory.examFeed = await api('/exam-mode/feed'); memory.examError = null } catch (error) { memory.examError = error }
      return renderPage()
    }
    if (action === 'exam-reset') {
      try { await api('/exam-mode', { method: 'DELETE' }); memory.examPreferences = null; memory.examFeed = []; notify('Exam preferences reset.'); return navigate('exam-mode') }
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
    if (action === 'settings-save-name') { const name = document.querySelector('#setting-display-name')?.value.trim() || ''; writeLocal('contexta-display-name', name); notify(name ? 'Display name saved on this browser.' : 'Display name cleared.'); return renderPage() }
    if (action === 'settings-export') {
      const data = Object.fromEntries(['contexta-display-name', 'contexta-preferences', 'contexta-bookmarks', 'contexta-notes', 'contexta-quiz-history', 'contexta-activity', 'contexta-progress'].map((key) => [key, readLocal(key, null)]))
      const file = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(file); const link = document.createElement('a'); link.href = url; link.download = 'contexta-learning-data.json'; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); notify('Local learning data exported.'); return
    }
    if (action === 'settings-help') { notify('Help and support information is not configured yet.', 'info'); return }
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
    if (action === 'onboarding-finish' || action === 'onboarding-skip') { localStorage.setItem('contexta-onboarded', '1'); memory.page = 'home'; return renderPage() }
    if (action === 'knowledge-tab') { memory.knowledgeTab = control.dataset.tab; return navigate('knowledge') }
    if (action === 'exam') { memory.exam = id; return navigate('current-affairs') }
    if (action === 'subject') { memory.subject = id; return navigate('current-affairs') }
    if (action === 'reader-tab') { memory.readerTab = control.dataset.tab; saveReadingProgress(); return renderPage() }
    if (action === 'reader-next' || action === 'reader-prev') { const sections = ['what', 'why', 'when', 'where', 'who', 'how']; const next = sections.indexOf(memory.readerTab) + (action === 'reader-next' ? 1 : -1); if (sections[next]) memory.readerTab = sections[next]; saveReadingProgress(); return renderPage() }
    if (action === 'finish-reading') { memory.completedKnappId = memory.currentKnapp.id; memory.progress = null; localStorage.removeItem('contexta-progress'); if (memory.token) api('/reading-progress', { method: 'PUT', body: { itemType: 'knapp', itemId: memory.currentKnapp.id, tab: memory.readerTab, scrollPercent: 100, completed: true } }).catch(() => {}); return renderPage() }
    if (action === 'linked-quiz') { try { memory.quizzes = await api(`/quizzes?knappId=${encodeURIComponent(memory.currentKnapp.id)}`); if (!memory.quizzes.length) throw new Error('No quiz has been published for this topic yet.'); memory.page = 'quiz'; return startQuiz(memory.quizzes[0].id) } catch (error) { notify(error.message, 'error') } }
    if (action === 'quiz') { memory.quiz = null; memory.page = 'quiz'; memory.quizzes = await api('/quizzes').catch(() => []); return renderPage() }
    if (action === 'quiz-daily') return startQuiz('daily')
    if (action === 'quiz-open') return startQuiz(id)
    if (action === 'answer') return answerQuestion(Number(control.dataset.index))
    if (action === 'quiz-next') { if (memory.quizIndex + 1 < memory.quiz.questions.length) { memory.quizIndex += 1; memory.answer = null; return renderPage() } return finishQuiz() }
    if (action === 'quiz-retry') { memory.quizIndex = 0; memory.quizAnswers = []; memory.answer = null; return renderPage() }
    if (action === 'quiz-retry-load') return startQuiz('daily')
    if (action === 'quiz-reset') { memory.quiz = null; return renderPage() }
    if (action === 'resume') { const p = memory.progress; return p?.itemType === 'knapp' ? navigate('knapp', p.itemId) : p?.itemId ? navigate('affair-detail', p.itemId) : navigate('explore') }
    if (action === 'more-knapps') { try { const page = Math.ceil(memory.knapps.length / 20) + 1; const next = await api(`/knapps?page=${page}&limit=20`); memory.knapps.push(...next); memory.knappsHasNext = next.length === 20; renderPage() } catch (error) { notify(error.message, 'error') } }
    if (action === 'more-news') { try { const page = Math.ceil(memory.news.length / 12) + 1; const next = await api(`/news?language=${newsLanguage()}&page=${page}&limit=12`); memory.news.push(...next); memory.newsHasNext = next.length === 12; renderPage() } catch (error) { notify(error.message, 'error') } }
    if (action === 'more-affairs') { await loadAffairs((memory.affairPage || 1) + 1); return renderPage() }
    if (action === 'save-note') return saveNote()
    if (action === 'delete-note') { const notes = readLocal('contexta-notes'); notes.splice(Number(control.dataset.index), 1); writeLocal('contexta-notes', notes); notify('Note deleted.'); return renderPage() }
    if (action === 'sync') { try { await refreshAccountData(); notify('Account data refreshed.') } catch (error) { notify(error.message, 'error') }; return renderPage() }
    if (action === 'signout') return signOut()
    if (action === 'delete-account') {
      if (!window.confirm('Permanently delete your Contexta account? This cannot be undone.')) return
      try { await api('/auth/me', { method: 'DELETE' }); localStorage.removeItem('contexta-token'); localStorage.removeItem('contexta-user'); memory.token = null; memory.user = null; notify('Your account was deleted.'); return navigate('home') }
      catch (error) { notify(error.message, 'error'); return }
    }
  })
  document.addEventListener('change', (event) => {
    if (event.target.id === 'auth-mode') document.querySelector('#name-field').hidden = event.target.value !== 'register'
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
      api('/exam-mode', { method: 'PUT', body: preferences }).then((result) => { memory.examPreferences = result || preferences; notify('Exam preferences saved.'); return navigate('exam-mode') }).catch((error) => { memory.examError = error; notify(error.message, 'error'); renderPage() })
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
})()
