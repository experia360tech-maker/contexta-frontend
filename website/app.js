/* Contexta web client. Published content and account data come from the mobile API. */
(() => {
  const API = (window.CONTEXTA_API_BASE || 'https://contexta-web-backend.onrender.com/api/mobile').replace(/\/+$/, '')
  const memory = {
    page: 'home', id: '', category: '', subject: '', exam: '', searchType: '', searchTerm: '',
    categories: [], knapps: [], news: [], affairs: [], progress: null, quiz: null, quizIndex: 0, knappsHasNext: false, newsHasNext: false,
    quizAnswers: [], answer: null, user: (() => { try { return JSON.parse(localStorage.getItem('contexta-user') || 'null') } catch { return null } })(),
    token: localStorage.getItem('contexta-token'), readerTab: 'what', note: null, busy: false,
  }
  const readLocal = (key, fallback = []) => { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)) } catch { return fallback } }
  const writeLocal = (key, value) => localStorage.setItem(key, JSON.stringify(value))
  const esc = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
  const dateLabel = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''
  const headers = (extra = {}) => ({ Accept: 'application/json', ...(memory.token ? { Authorization: `Bearer ${memory.token}` } : {}), ...extra })
  const newsLanguage = () => readLocal('contexta-preferences', { language: 'en' }).language || 'en'

  async function api(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      method: options.method || 'GET',
      headers: headers(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
    const value = await response.json().catch(() => null)
    if (!response.ok) throw new Error(value?.message || value?.error || `Request failed (${response.status})`)
    return value
  }

  const button = (label, action, cls = 'primary-button', attrs = '') => `<button class="${cls}" data-action="${action}" ${attrs}>${label}</button>`
  const tag = (label) => `<span class="tag">${esc(label || 'Contexta')}</span>`
  function shell(content, active = memory.page) {
    const nav = [
      ['home', '⌂', 'Home'], ['explore', '▦', 'Explore'], ['news', '▤', 'News'],
      ['current-affairs', '◷', 'Current Affairs'], ['search', '⌕', 'Search'],
      ['knowledge', '▣', 'My Knowledge'], ['quiz', '☑', 'Quizzes'], ['globe', '◎', 'News Globe'],
    ]
    const activePage = active === 'story' ? 'news' : active === 'affair-detail' ? 'current-affairs' : active === 'quiz' ? 'quiz' : active
    const initials = (memory.user?.name || 'Reader').split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
    return `<div class="shell">
      <aside class="sidebar">
        <a class="brand sidebar-brand" href="#" data-action="nav" data-page="home"><span class="brand-mark">C</span><span class="brand-word">Contexta<small>Read · Understand · Remember</small></span></a>
        <div class="sidebar-label">YOUR CONTEXT</div>
        <nav class="side-nav" aria-label="Main navigation">${nav.map(([page, icon, label]) => `<button class="${activePage === page ? 'active' : ''}" data-action="nav" data-page="${page}"><span class="side-icon">${icon}</span><span>${label}</span>${page === 'knowledge' ? '<span class="nav-chevron">›</span>' : ''}</button>`).join('')}</nav>
        <div class="sidebar-spacer"></div>
        <button class="sidebar-account" data-action="nav" data-page="${memory.user ? 'profile' : 'auth'}"><span class="account-avatar">${esc(initials)}</span><span class="account-copy"><b>${esc(memory.user?.name || 'Your profile')}</b><small>${esc(memory.user?.email || 'Sign in to sync learning')}</small></span><span class="account-chevron">⌄</span></button>
        <button class="sidebar-settings" data-action="nav" data-page="settings"><span class="side-icon">⚙</span><span>Settings</span></button>
        <div class="sidebar-glow" aria-hidden="true"></div>
      </aside>
      <div class="workspace">
        <header class="topbar">
          <button class="menu-button" aria-label="Open Home" data-action="nav" data-page="home">☰</button>
          <form class="global-search" id="global-search-form"><span aria-hidden="true">⌕</span><input name="query" aria-label="Search Contexta" placeholder="Search topics, news and current affairs…" value="${esc(memory.searchTerm)}"/><kbd>⌘ K</kbd></form>
          <div class="top-actions"><button class="icon-button notification-button" aria-label="Unread topics" data-action="knowledge-tab" data-tab="unread">♧<i></i></button><button class="icon-button help-button" aria-label="About Contexta" data-action="nav" data-page="home">?</button>${button('Daily quiz', 'quiz', 'primary-button top-quiz')}${memory.user ? `<button class="top-avatar" aria-label="Open profile" data-action="nav" data-page="profile">${esc(initials)}</button>` : button('Sign in', 'auth', 'quiet-button top-signin')}</div>
        </header>
        <main class="main">${content}<footer class="footer"><strong>Contexta</strong><span>Know more. Understand better.</span><button class="text-button" data-action="nav" data-page="settings">Settings</button></footer></main>
        <nav class="bottom-nav" aria-label="Mobile navigation">${[['home', '⌂', 'Home'], ['explore', '▦', 'Explore'], ['search', '⌕', 'Search'], ['knowledge', '▣', 'Knowledge'], ['profile', '◉', 'Profile']].map(([page, icon, label]) => `<button class="${activePage === page ? 'active' : ''}" data-action="nav" data-page="${page}"><span>${icon}</span>${label}</button>`).join('')}</nav>
      </div>
    </div>`
  }
  function render(content, active) { window.__contextaRender(shell(content, active)) }
  function empty(title, body) { return `<div class="empty-state"><span class="brand-mark">C</span><h3>${esc(title)}</h3><p>${esc(body)}</p></div>` }
  function errorBox(error, retry = '') { return `<div class="error-state"><b>Could not load this right now.</b><p>${esc(error?.message || 'Check your connection and try again.')}</p>${retry ? button('Retry', retry, 'quiet-button') : ''}</div>` }
  function pageHead(eyebrow, title, description = '') { return `<div class="page-head"><div><div class="kicker">${esc(eyebrow)}</div><h1>${esc(title)}</h1></div>${description ? `<p>${esc(description)}</p>` : ''}</div>` }
  function topicCard(item) {
    return `<article class="card topic-card"><div class="topic-top">${tag(item.categoryId)}<button class="text-button" data-action="bookmark" data-id="${esc(item.id)}">${isBookmarked('knapp', item.id) ? 'Saved ✓' : 'Save +'}</button></div><h3>${esc(item.title)}</h3><p>${esc(item.summary)}</p><div class="topic-foot"><span>${Number(item.readTimeMin) || 0} min read</span><button class="text-button" data-action="open-knapp" data-id="${esc(item.id)}">Explore 5W1H →</button></div></article>`
  }
  function newsCard(item) {
    return `<article class="card news-card"><span class="news-source">${esc(item.categoryId || 'LATEST')} · ${esc(item.source)}</span><h3>${esc(item.headline)}</h3><p>${esc(item.snippet || 'Read the original report for the full story.')}</p><div class="topic-foot"><span>${dateLabel(item.publishedAt)}</span><button class="text-button" data-action="open-news" data-id="${esc(item.id)}">Open brief →</button></div></article>`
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
    const featured = memory.knapps[0]
    const interests = readLocal('contexta-preferences', {}).interests || []
    const picks = memory.knapps.filter((item) => item.id !== featured?.id && (!interests.length || interests.includes(item.categoryId))).slice(0, 3)
    const activity = progressLabel()
    const completed = Number(activity.mission.read) + Number(activity.mission.quiz)
    const hero = featured ? `<section class="hero"><div class="hero-copy"><div class="kicker">YOUR CONTEXT, EVERY DAY</div><h1>Know the story.<br/><em>Understand more.</em></h1><p>Explore real published topics, follow today’s headlines, and learn at your own pace.</p><div class="hero-actions">${button('Explore today’s pick →', 'open-knapp', 'primary-button', `data-id="${esc(featured.id)}"`)}${button('Browse news', 'nav', 'quiet-button', 'data-page="news"')}</div></div><div class="hero-art"><div class="hero-orbit"><div class="hero-book">C</div></div><div class="hero-float one">Understand the context<small>Explore the full 5W1H</small></div><div class="hero-float two">Keep what matters<small>Save topics for later</small></div></div></section>` : `<section class="hero"><div class="hero-copy"><div class="kicker">WELCOME TO CONTEXTA</div><h1>Know more.<br/><em>Understand better.</em></h1><p>Published topics and news briefs will appear here when they are available from the Contexta library.</p>${button('Explore topics →', 'nav', 'primary-button', 'data-page="explore"')}</div><div class="hero-art"><div class="hero-orbit"><div class="hero-book">C</div></div></div></section>`
    const resume = memory.progress?.item ? `<div class="mission"><div class="mission-ring">↗</div><div><strong>Continue reading</strong><small>${esc(memory.progress.item.title || 'Your last topic')} · ${Math.round(memory.progress.scrollPercent || 0)}% complete</small></div>${button('Continue', 'resume', 'primary-button')}</div>` : ''
    const recommended = picks.length ? picks : memory.knapps.slice(0, 3)
    return `${hero}${resume}
      <div class="mission"><div class="mission-ring">${completed}/2</div><div><strong>Daily learning mission</strong><small>${completed === 2 ? 'Complete for today' : `${2 - completed} steps remaining`}</small></div>${button(activity.mission.read ? 'Take daily quiz' : 'Start learning', activity.mission.read ? 'quiz' : (featured ? 'open-knapp' : 'nav'), 'primary-button', activity.mission.read ? '' : `data-id="${featured ? esc(featured.id) : ''}" data-page="explore"`)}</div>
      <div class="card side-card" style="margin-top:12px"><div class="topic-top"><strong style="color:var(--navy)">Level ${Math.floor(activity.xp / 100) + 1} · ${activity.xp} XP</strong><span class="result-type">🔥 ${activity.streak} day streak</span></div><div style="height:6px;border-radius:99px;background:#e8ebef;margin-top:12px;overflow:hidden"><div style="width:${activity.xp % 100}%;height:100%;background:var(--orange)"></div></div></div>
      <section class="section"><div class="section-heading"><h2>Picked for you</h2>${button('See all →', 'nav', 'text-button', 'data-page="explore"')}</div><div class="card-grid">${recommended.length ? recommended.map(topicCard).join('') : empty('No published topics yet', 'New topics will appear as they are published.')}</div></section>
      <section class="section"><div class="section-heading"><h2>Daily briefing</h2>${button('All news →', 'nav', 'text-button', 'data-page="news"')}</div><div class="card-grid">${memory.news.length ? memory.news.slice(0, 3).map(newsCard).join('') : empty('No published news briefs yet', 'The briefing will update when live articles are available.')}</div></section>
      <section class="section"><div class="section-heading"><h2>Learning tools</h2><p>Features available with current published data</p></div><div class="card-grid"><article class="card topic-card"><div class="topic-top">${tag('5W1H')}<span>01</span></div><h3>Understand the whole story</h3><p>Explore the what, why, when, where, who and how behind published topics.</p><div class="topic-foot"><button class="text-button" data-action="nav" data-page="explore">Browse topics →</button></div></article><article class="card topic-card"><div class="topic-top">${tag('LEARN')}</div><h3>Learn from the news</h3><p>Open a daily quiz and check your understanding with live questions.</p><div class="topic-foot"><button class="text-button" data-action="quiz">Open daily quiz →</button></div></article><article class="card topic-card"><div class="topic-top">${tag('KNOWLEDGE VAULT')}</div><h3>Save what matters</h3><p>Keep your saved topics and stories together for another time.</p><div class="topic-foot"><button class="text-button" data-action="nav" data-page="knowledge">Open My Knowledge →</button></div></article><article class="card topic-card"><div class="topic-top">${tag('CURRENT AFFAIRS')}</div><h3>Prepare by subject</h3><p>Explore published current affairs, exam relevance and personal impact.</p><div class="topic-foot"><button class="text-button" data-action="nav" data-page="current-affairs">Open current affairs →</button></div></article><article class="card topic-card"><div class="topic-top">${tag('WORLD NEWS')}</div><h3>Discover global coverage</h3><p>Browse live news by topic while location data is unavailable.</p><div class="topic-foot"><button class="text-button" data-action="nav" data-page="globe">Open news globe →</button></div></article><article class="card topic-card"><div class="topic-top">${tag('CONTEXTA AI')}</div><h3>Ask about a story</h3><p>AI answers need a backend service that is not connected yet.</p><div class="topic-foot"><span class="callout">Unavailable</span></div></article></div></section>`
  }
  function onboardingView() {
    const selected = readLocal('contexta-preferences', {}).interests || []
    return `${pageHead('WELCOME TO CONTEXTA', 'Learn in context.', 'A calmer way to follow the news and understand the ideas behind it.')}
      <div class="content-layout"><section class="card reader-card"><div class="kicker">YOUR PERSONAL LIBRARY</div><h2 style="color:var(--navy);font-size:24px;margin:10px 0">Choose what you want to explore</h2><p style="color:var(--muted);font-size:12px">Pick a few interests to shape your recommended topics. You can change them any time.</p><div class="chip-row" style="flex-wrap:wrap">${memory.categories.map((category) => `<button class="chip ${selected.includes(category.id) ? 'active' : ''}" data-action="interest-toggle" data-id="${esc(category.id)}">${esc(category.name)} ${selected.includes(category.id) ? '✓' : '+'}</button>`).join('')}</div><div class="toolbar">${button('Continue to Contexta →', 'onboarding-finish', 'primary-button')}${button('Skip for now', 'onboarding-skip', 'quiet-button')}</div></section><aside class="card side-card"><span style="font-size:34px;color:var(--orange)">✳</span><h3>Read. Understand. Remember.</h3><p class="callout">Explore published topics, browse live news, and keep your learning together.</p></aside></div>`
  }
  function exploreView() {
    const categories = memory.categories.map((category) => `<button class="chip ${memory.category === category.id ? 'active' : ''}" data-action="category" data-id="${esc(category.id)}">${esc(category.name)}</button>`).join('')
    const topics = memory.category ? memory.knapps.filter((item) => item.categoryId === memory.category) : memory.knapps
    return `${pageHead('THE KNOWLEDGE LIBRARY', 'Explore', 'Browse published topics and read the full 5W1H context.')}
      <div class="chip-row"><button class="chip ${!memory.category ? 'active' : ''}" data-action="category" data-id="">All topics</button>${categories}</div>
      <div class="section-heading"><h2>${memory.category ? esc(memory.categories.find((x) => x.id === memory.category)?.name || 'Topics') : 'Latest topics'}</h2><p>${topics.length} loaded</p></div>
      <div class="card-grid">${topics.length ? topics.map(topicCard).join('') : empty('No topics in this subject', 'Try another category or check back after more topics are published.')}</div>
      ${memory.knappsHasNext ? `<div class="toolbar">${button('Load more topics', 'more-knapps', 'quiet-button')}</div>` : ''}`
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
  function newsView() {
    return `${pageHead('LIVE STORIES', 'News briefing', 'Published headlines, short briefs and links to original reporting.')}
      <div class="chip-row"><button class="chip ${!memory.category ? 'active' : ''}" data-action="news-category" data-id="">All</button>${memory.categories.map((item) => `<button class="chip ${memory.category === item.id ? 'active' : ''}" data-action="news-category" data-id="${esc(item.id)}">${esc(item.name)}</button>`).join('')}</div>
      <div class="card-grid">${memory.news.filter((item) => !memory.category || item.categoryId === memory.category).length ? memory.news.filter((item) => !memory.category || item.categoryId === memory.category).map(newsCard).join('') : empty('No published news in this category', 'Choose another category or check back later.')}</div>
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
    const tabs = [['bookmarks', 'Bookmarks'], ['unread', 'Unread'], ['history', 'Quiz history'], ['notes', 'My notes'], ['references', 'References']]
    let body = ''
    if (memory.knowledgeTab === 'bookmarks') {
      const saved = getGuestBookmarks()
      body = `<div class="card">${saved.length ? saved.map((entry) => { const remote = memory.remoteBookmarks?.find((x) => x.itemType === entry.type && x.itemId === entry.id)?.item; const item = remote || (entry.type === 'news' ? memory.news.find((x) => x.id === entry.id) : entry.type === 'current-affair' ? memory.currentAffair?.id === entry.id ? memory.currentAffair : memory.affairs.find((x) => x.id === entry.id) : memory.knapps.find((x) => x.id === entry.id)); const openAction = entry.type === 'news' ? 'open-news' : entry.type === 'current-affair' ? 'open-affair' : 'open-knapp'; return item ? `<div class="result-row"><div class="result-main"><span class="result-type">${entry.type}</span><h3>${esc(item.title || item.headline)}</h3><p>${esc(item.summary || item.snippet || '')}</p></div><button class="text-button" data-action="${openAction}" data-id="${esc(entry.id)}">Open →</button></div>` : `<div class="list-item">Saved item ${esc(entry.id)} <small>(content is not currently loaded)</small></div>` }).join('') : empty('Your knowledge vault is empty', 'Save a topic or news brief to find it here.')}</div>`
    } else if (memory.knowledgeTab === 'unread') {
      body = !memory.token ? `<div class="card">${empty('Sign in to see unread topics', 'Unread items are synced to your Contexta account.')}${button('Sign in', 'auth', 'quiet-button')}</div>` : `<div class="card">${memory.unread?.length ? memory.unread.map((item) => resultRow({ ...item, kind: 'knapp' })).join('') : empty('You are caught up', 'There are no unread published topics right now.')}</div>`
    } else if (memory.knowledgeTab === 'history') {
      const scores = readLocal('contexta-quiz-history')
      body = `<div class="card">${scores.length ? scores.map((result) => `<div class="list-item"><b>${esc(result.title || 'Quiz')}</b><span style="float:right">${result.score}/${result.total}</span><p>${dateLabel(result.completedAt)}</p></div>`).join('') : empty('No quiz attempts yet', 'Complete a quiz to see your history here.')}</div>`
    } else if (memory.knowledgeTab === 'notes') {
      const notes = readLocal('contexta-notes')
      body = `<div class="content-layout"><section><div class="card form"><label for="note-title">Note title</label><input id="note-title" placeholder="A concept to remember"/><label for="note-body">Your note</label><textarea id="note-body" placeholder="Write a note about what you learned"></textarea>${button('Save note', 'save-note', 'primary-button')}</div></section><aside class="card side-card"><h3>Saved notes · this browser</h3>${notes.length ? notes.map((note, i) => `<div class="list-item"><b>${esc(note.title)}</b><p>${esc(note.body)}</p><button class="text-button" data-action="delete-note" data-index="${i}">Delete</button></div>`).join('') : '<p class="callout">Notes are stored in this browser. Sign-in sync is not available in the current API.</p>'}</aside></div>`
    } else {
      const references = memory.knapps.flatMap((item) => (item.references || []).map((reference) => ({ ...reference, topic: item.title })))
      body = `<div class="card">${references.length ? references.map((reference) => `<div class="result-row"><div class="result-main"><span class="result-type">${esc(reference.topic)}</span><h3>${esc(reference.title)}</h3></div><a class="text-button" href="${esc(reference.url)}" target="_blank" rel="noreferrer">Open source ↗</a></div>`).join('') : empty('No references available', 'Published topics with references will appear here.')}</div>`
    }
    return `${pageHead('YOUR LEARNING SPACE', 'My Knowledge', 'Saved stories, reading, quiz scores and notes.')}
      <div class="chip-row">${tabs.map(([key, label]) => `<button class="chip ${memory.knowledgeTab === key ? 'active' : ''}" data-action="knowledge-tab" data-tab="${key}">${label}</button>`).join('')}</div>${memory.loadError ? errorBox(memory.loadError) : ''}${body}`
  }
  function profileView() {
    const activity = progressLabel()
    const saved = getGuestBookmarks().length
    return `${pageHead('YOUR ACCOUNT', memory.user ? `Welcome, ${memory.user.name || 'reader'}` : 'Your Contexta profile', 'Track your learning and keep your saved content together.')}
      ${!memory.user ? `<div class="card form"><p>Sign in or create an account to sync bookmarks and quiz results.</p>${button('Sign in or register', 'auth', 'primary-button')}</div>` : `<div class="content-layout"><section><div class="card side-card"><h3>${esc(memory.user.name)}</h3><p class="callout">${esc(memory.user.email)}</p><div class="toolbar">${button('Sync account data', 'sync', 'quiet-button')}${button('Sign out', 'signout', 'quiet-button')}</div></div><div class="badges"><div class="badge"><span>${activity.reads.length}</span>Topics read</div><div class="badge"><span>${activity.quizzes.length}</span>Quiz attempts</div><div class="badge"><span>${saved}</span>Saved items</div></div></section><aside class="card side-card"><h3>Preferences</h3><p class="callout">Reading preferences and notifications remain on this device. Cross-device preference sync is not in the current API.</p><button class="text-button" data-action="nav" data-page="settings">Open settings →</button></aside></div>`}`
  }
  function settingsView() {
    const prefs = readLocal('contexta-preferences', { depth: 'complete', fontSize: 18, language: 'en', interests: [] })
    return `${pageHead('MAKE IT YOURS', 'Settings', 'Reader preferences for this browser.')}
      <div class="card form"><label for="depth">Reading depth</label><select id="depth"><option value="quick" ${prefs.depth === 'quick' ? 'selected' : ''}>Quick</option><option value="complete" ${prefs.depth === 'complete' ? 'selected' : ''}>Complete</option><option value="deep" ${prefs.depth === 'deep' ? 'selected' : ''}>Deep</option></select><label for="font-size">Text size</label><select id="font-size"><option value="16">Small</option><option value="18" ${prefs.fontSize === 18 ? 'selected' : ''}>Medium</option><option value="22">Large</option></select><label for="language">News language</label><select id="language"><option value="en" ${prefs.language === 'en' ? 'selected' : ''}>English</option><option value="mr" ${prefs.language === 'mr' ? 'selected' : ''}>Marathi</option><option value="gu" ${prefs.language === 'gu' ? 'selected' : ''}>Gujarati</option></select><label>Your interests</label><div class="chip-row" style="flex-wrap:wrap">${memory.categories.map((category) => `<button class="chip ${(prefs.interests || []).includes(category.id) ? 'active' : ''}" data-action="interest-toggle" data-id="${esc(category.id)}">${esc(category.name)}</button>`).join('')}</div>${button('Save preferences', 'save-preferences', 'primary-button')}<p class="callout">News language is supported by the backend. Reader display settings and interests are saved in this browser.</p></div>`
  }
  function authView() {
    return `${pageHead('WELCOME TO CONTEXTA', 'Sign in or create an account', 'Sync your saved topics and quiz results.')}
      <form class="card form" id="auth-form"><label for="auth-mode">Account action</label><select id="auth-mode" name="mode"><option value="login">Sign in</option><option value="register">Create account</option></select><div id="name-field" hidden><label for="auth-name">Full name</label><input id="auth-name" name="name" autocomplete="name"/></div><label for="auth-email">Email</label><input id="auth-email" name="email" type="email" autocomplete="email" required/><label for="auth-password">Password</label><input id="auth-password" name="password" type="password" autocomplete="current-password" minlength="8" required/><p class="callout" id="auth-message">Passwords need at least 8 characters.</p><button class="primary-button" type="submit">Continue</button></form>`
  }
  function detailView() {
    const item = memory.currentKnapp
    if (!item) return empty('Topic unavailable', 'This topic could not be loaded from the API.')
    const sections = ['what', 'why', 'when', 'where', 'who', 'how']
    const current = item[memory.readerTab] || 'This topic has no published information in this section.'
    return `${pageHead(item.categoryId || 'KNAPP', item.title, item.summary)}
      <div class="content-layout"><section class="card reader-card"><div class="topic-top">${tag(`${item.readTimeMin} min read`)}<button class="text-button" data-action="bookmark" data-id="${esc(item.id)}">${isBookmarked('knapp', item.id) ? 'Saved ✓' : 'Save topic +'}</button></div><div class="chip-row reader-tabs">${sections.map((key) => `<button class="chip ${memory.readerTab === key ? 'active' : ''}" data-action="reader-tab" data-tab="${key}">${key.toUpperCase()}</button>`).join('')}</div><div class="reader-content"><h2>${memory.readerTab === 'why' ? 'Why it matters' : memory.readerTab[0].toUpperCase() + memory.readerTab.slice(1)}</h2><p>${esc(current)}</p></div>${memory.completedKnappId === item.id ? '<div class="callout">Topic complete. You can continue exploring or take a quiz.</div>' : ''}<div class="toolbar">${button('Previous', 'reader-prev', 'quiet-button')}${memory.readerTab === 'how' ? button('Finish reading ✓', 'finish-reading', 'primary-button') : button('Next section →', 'reader-next', 'primary-button')}</div></section><aside class="side-column"><div class="card side-card"><h3>Key concepts</h3><p class="callout">${esc(item.summary)}</p></div><div class="card side-card"><h3>References</h3>${item.references?.length ? item.references.map((reference) => `<a class="reference-link" href="${esc(reference.url)}" target="_blank" rel="noreferrer">${esc(reference.title)} ↗</a>`).join('') : '<p class="callout">No references provided for this topic.</p>'}</div><div class="card side-card"><h3>Learn from this topic</h3><p class="callout">Take a quiz linked to this topic, if one is available.</p>${button('Open topic quiz', 'linked-quiz', 'quiet-button')}</div></aside></div>`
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
    return `${pageHead('LEARN FROM NEWS', 'Quizzes', 'Use live quiz questions to check what you have learned.')}
      <div class="card-grid"><article class="card topic-card"><div class="topic-top">${tag('DAILY')}</div><h3>Daily quiz</h3><p>Questions selected from published quizzes for today.</p><div class="topic-foot">${button('Start daily quiz →', 'quiz-daily', 'primary-button')}</div></article>${memory.quizzes?.length ? memory.quizzes.map((quiz) => `<article class="card topic-card"><div class="topic-top">${tag('TOPIC QUIZ')}</div><h3>${esc(quiz.title)}</h3><p>${quiz.questions.length} questions</p><div class="topic-foot">${button('Start quiz →', 'quiz-open', 'quiet-button', `data-id="${esc(quiz.id)}"`)}</div></article>`).join('') : `<article class="card topic-card"><h3>No other published quizzes yet</h3><p>Topic quizzes appear when they have been added to published content.</p></article>`}</div>
      <section class="section"><div class="section-heading"><h2>Quiz history</h2></div><div class="card">${readLocal('contexta-quiz-history').length ? readLocal('contexta-quiz-history').map((result) => `<div class="list-item">${esc(result.title)} <span style="float:right">${result.score}/${result.total}</span></div>`).join('') : '<div class="empty-state">Complete a quiz to begin your history.</div>'}</div></section>`
  }

  async function loadBase() {
    const jobs = [
      api('/categories').then((data) => { memory.categories = data || [] }).catch(() => {}),
      api('/knapps?page=1&limit=20').then((data) => { memory.knapps = data || []; memory.knappsHasNext = memory.knapps.length === 20 }).catch(() => {}),
      api(`/news?language=${newsLanguage()}&page=1&limit=12`).then((data) => { memory.news = data || []; memory.newsHasNext = memory.news.length === 12 }).catch(() => {}),
    ]
    await Promise.all(jobs)
    memory.progress = readLocal('contexta-progress', null)
    if (memory.token) {
      api('/reading-progress').then((data) => { memory.progress = data || memory.progress; if (memory.page === 'home') renderPage() }).catch(() => {})
    }
    if (!localStorage.getItem('contexta-onboarded')) memory.page = 'onboarding'
    renderPage()
  }
  function renderPage() {
    const content = memory.page === 'home' ? homeView() : memory.page === 'onboarding' ? onboardingView() : memory.page === 'explore' ? exploreView() : memory.page === 'search' ? searchView() : memory.page === 'news' ? newsView() : memory.page === 'globe' ? globeView() : memory.page === 'current-affairs' ? affairView() : memory.page === 'knowledge' ? knowledgeView() : memory.page === 'profile' ? profileView() : memory.page === 'settings' ? settingsView() : memory.page === 'auth' ? authView() : memory.page === 'knapp' ? detailView() : memory.page === 'story' ? storyView() : memory.page === 'affair-detail' ? affairDetailView() : memory.page === 'quiz' ? quizView() : homeView()
    render(content, ['home', 'explore', 'search', 'knowledge', 'profile'].includes(memory.page) ? memory.page : '')
  }
  function isBookmarked(type, id) { return getGuestBookmarks().some((item) => item.type === type && item.id === id) }
  function getGuestBookmarks() { return readLocal('contexta-bookmarks', []) }
  async function toggleBookmark(type, id) {
    if (!id) return
    const current = isBookmarked(type, id)
    if (memory.token && type !== 'current-affair') {
      try { await api(`/bookmarks/${type}/${encodeURIComponent(id)}`, { method: current ? 'DELETE' : 'PUT' }) }
      catch (error) { alert(error.message); return }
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
    memory.page = page
    memory.id = id
    memory.category = ''
    if (page === 'knapp') {
      memory.readerTab = 'what'
      render(pageHead('LOADING', 'Loading topic…'))
      try {
        memory.currentKnapp = await api(`/knapps/${encodeURIComponent(id)}`)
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
      try { memory.quizzes = await api('/quizzes') } catch { memory.quizzes = [] }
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
    try { memory.quiz = id === 'daily' ? await api('/quizzes/daily') : memory.quizzes.find((quiz) => quiz.id === id); if (!memory.quiz?.questions?.length) throw new Error('This quiz has no published questions.'); memory.quizIndex = 0; memory.quizAnswers = []; memory.answer = null; memory.page = 'quiz'; renderPage() }
    catch (error) { memory.quizError = error; render(errorBox(error, 'quiz-retry-load')) }
  }
  function answerQuestion(index) {
    if (!memory.quiz || memory.answer !== null) return
    memory.answer = index
    memory.quizAnswers[memory.quizIndex] = index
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
    if (!title || !body) return alert('Add a note title and some text first.')
    writeLocal('contexta-notes', [{ title, body, createdAt: new Date().toISOString() }, ...readLocal('contexta-notes')])
    renderPage()
  }

  document.addEventListener('click', async (event) => {
    const control = event.target.closest('[data-action]')
    if (!control) return
    const action = control.dataset.action
    const id = control.dataset.id || ''
    if (action === 'nav') return navigate(control.dataset.page || 'home')
    if (action === 'nav-explore') return navigate('explore')
    if (action === 'auth') return navigate('auth')
    if (action === 'open-knapp') return navigate('knapp', id)
    if (action === 'open-news') return navigate('story', id)
    if (action === 'open-affair') return navigate('affair-detail', id)
    if (action === 'bookmark') return toggleBookmark('knapp', id)
    if (action === 'bookmark-news') return toggleBookmark('news', id)
    if (action === 'bookmark-affair') return toggleBookmark('current-affair', id)
    if (action === 'category') { memory.category = id; return renderPage() }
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
    if (action === 'linked-quiz') { try { memory.quizzes = await api(`/quizzes?knappId=${encodeURIComponent(memory.currentKnapp.id)}`); if (!memory.quizzes.length) throw new Error('No quiz has been published for this topic yet.'); memory.page = 'quiz'; return startQuiz(memory.quizzes[0].id) } catch (error) { alert(error.message) } }
    if (action === 'quiz') { memory.quiz = null; memory.page = 'quiz'; memory.quizzes = await api('/quizzes').catch(() => []); return renderPage() }
    if (action === 'quiz-daily') return startQuiz('daily')
    if (action === 'quiz-open') return startQuiz(id)
    if (action === 'answer') return answerQuestion(Number(control.dataset.index))
    if (action === 'quiz-next') { if (memory.quizIndex + 1 < memory.quiz.questions.length) { memory.quizIndex += 1; memory.answer = null; return renderPage() } return finishQuiz() }
    if (action === 'quiz-retry') { memory.quizIndex = 0; memory.quizAnswers = []; memory.answer = null; return renderPage() }
    if (action === 'quiz-retry-load') return startQuiz('daily')
    if (action === 'quiz-reset') { memory.quiz = null; return renderPage() }
    if (action === 'resume') { const p = memory.progress; return p?.itemType === 'knapp' ? navigate('knapp', p.itemId) : p?.itemId ? navigate('affair-detail', p.itemId) : navigate('explore') }
    if (action === 'more-knapps') { try { const page = Math.ceil(memory.knapps.length / 20) + 1; const next = await api(`/knapps?page=${page}&limit=20`); memory.knapps.push(...next); memory.knappsHasNext = next.length === 20; renderPage() } catch (error) { alert(error.message) } }
    if (action === 'more-news') { try { const page = Math.ceil(memory.news.length / 12) + 1; const next = await api(`/news?language=${newsLanguage()}&page=${page}&limit=12`); memory.news.push(...next); memory.newsHasNext = next.length === 12; renderPage() } catch (error) { alert(error.message) } }
    if (action === 'more-affairs') { await loadAffairs((memory.affairPage || 1) + 1); return renderPage() }
    if (action === 'save-note') return saveNote()
    if (action === 'delete-note') { const notes = readLocal('contexta-notes'); notes.splice(Number(control.dataset.index), 1); writeLocal('contexta-notes', notes); return renderPage() }
    if (action === 'save-preferences') { const existing = readLocal('contexta-preferences', {}); const next = { ...existing, depth: document.querySelector('#depth').value, fontSize: Number(document.querySelector('#font-size').value), language: document.querySelector('#language').value }; writeLocal('contexta-preferences', next); try { memory.news = await api(`/news?language=${next.language}&page=1&limit=12`); memory.newsHasNext = memory.news.length === 12 } catch (error) { memory.searchError = error }; alert('Preferences saved in this browser.'); return renderPage() }
    if (action === 'sync') { try { await refreshAccountData(); alert('Account data refreshed.') } catch (error) { alert(error.message) }; return renderPage() }
    if (action === 'signout') return signOut()
  })
  document.addEventListener('change', (event) => {
    if (event.target.id === 'auth-mode') document.querySelector('#name-field').hidden = event.target.value !== 'register'
  })
  document.addEventListener('submit', (event) => {
    if (event.target.id === 'auth-form') submitAuth(event)
    if (event.target.id === 'search-form') submitSearch(event)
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
