# Contexta website

A standalone React website frontend in the `website/` folder. The separate Expo mobile project is in `app/`. The website uses the existing Contexta mobile API and does not include bundled sample content.

## Run locally

From the website folder, install dependencies and start Vite:

```sh
npm install
npm run dev
```

Then open the local URL printed by Vite. Run `npm run build` to create a production build in `website/dist/`.

The API origin defaults to `https://contexta-web-backend.onrender.com/api/mobile`. Override it by setting `window.CONTEXTA_API_BASE` before loading `app.js` if you need to use another backend. The site supports published Knapps, news, search, current affairs, daily and linked quizzes, account login/register, bookmarks, reading progress, and unread items. Guest notes, guest bookmarks, and guest quiz scores stay in browser local storage.

Contexta AI is shown as unavailable because the backend has no AI endpoint yet. No AI answers or sample content are fabricated.
