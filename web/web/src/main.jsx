import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles.css'
import '../theme.css'
import './motion.js'

function ContextaWebsite() {
  const [markup, setMarkup] = useState('<div class="boot"><span class="brand-mark">C</span><p>Opening Contexta…</p></div>')

  useEffect(() => {
    window.__contextaRender = setMarkup
    window.CONTEXTA_API_BASE = import.meta.env.VITE_CONTEXTA_API_BASE || (import.meta.env.DEV ? '/api/mobile' : 'https://contexta-web-backend.onrender.com/api/mobile')
    import('../app.js').catch((error) => {
      setMarkup(`<div class="error-state">Could not open Contexta: ${String(error.message || error)}</div>`)
    })
    return () => { delete window.__contextaRender }
  }, [])

  return <div className="react-app-root" dangerouslySetInnerHTML={{ __html: markup }} />
}

createRoot(document.getElementById('app')).render(<ContextaWebsite />)
