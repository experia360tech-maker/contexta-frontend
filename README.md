# Contexta Mobile · Phase 1

**KNOW MORE. UNDERSTAND BETTER.**

Contexta is an Expo / React Native frontend for a structured knowledge platform. Topics are presented as Knapps: a short introduction followed by WHAT, WHY, WHEN, WHERE, WHO and HOW, with references and related topics. This Phase 1 build is designed for local manager demonstrations and uses mock data and device storage only.

## Run the app

- Install Node.js 22.13+ and npm.
- Run `npm install`.
- Run `npx expo start` and open the project on an iOS or Android simulator/device.
- `npm run typecheck`, `npm test`, and `npm run lint` are the available checks.

Expo SDK 58 managed workflow is used. AsyncStorage is used for device persistence and the app does not require a backend to run.

## Current functionality

- Orange and navy visual system with light, dark and system theme preference.
- Splash screen and category home with All plus the seven configured categories.
- Three bottom tabs: Unread, Bookmarks and Quiz, with local counts.
- Newest-first Knapp feeds, detail, six-section reader, references, related Knapps and search.
- Mock news briefs with category filtering, refresh, source links and local bookmarks.
- Knapp and daily quizzes with immediate feedback, explanation, retry, review and saved scores.
- Settings for theme, reading depth, font size and a local notification preference.
- Login and registration are validation-only UI demonstrations; no details are sent.

## Project structure

```text
app/                         Expo Router routes and screens
  (tabs)/                    Home, tabs, feeds, reader, quiz, settings, auth
src/core/theme/              Brand and theme tokens
src/core/ui/                 Shared Text, Screen, Card, Button, Chip, states
src/core/storage/             Zustand state persisted through AsyncStorage
src/data/mock/                categories.json, knapps.json, news.json, quizzes.json
src/data/repositories.ts      Typed repository contracts and mock/API adapters
src/types/                    Domain types shared by app and data layers
```

## Mock data and repositories

The JSON files are imported only by `src/data/mock/index.ts`. Screens use repository methods instead of importing JSON. The mock catalog contains seven categories, 20 Knapps, 20 news items and eight quizzes. Every Knapp has six direct section fields, references and related IDs; the richer optional `sections` field drives formatted reader blocks.

News is **synthetic illustrative sample content**, not live reporting. Its source links point to publisher/institution sites and do not claim to be the original article for the sample headline. The app does not fetch current news.

`src/data/repositories.ts` defines category, Knapp, news, search, user and quiz repository interfaces with mock implementations and fetch-based API stubs. Repository selection defaults to mock mode:

```sh
EXPO_PUBLIC_API_MODE=mock
EXPO_PUBLIC_API_BASE_URL=https://api.example.com
```

To use the API adapter, set `EXPO_PUBLIC_API_MODE=api` and configure the base URL. The API stubs expect JSON payloads matching the interfaces in `src/types/index.ts`. Local bookmarks, read state, quiz scores and preferences remain device-local in this phase.

## Expected future API endpoints

These are frontend contracts only; no backend routes are included.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/categories` | Configured categories |
| GET | `/knapps?page=&pageSize=&categoryId=` | Paginated Knapp feed |
| GET | `/knapps/:id` | Knapp detail and section content |
| GET | `/search?q=&categoryId=` | Search Knapps |
| GET | `/news?page=&pageSize=&categoryId=` | News feed |
| GET | `/quizzes?knappId=` | Quiz list, optionally scoped to a Knapp |
| GET | `/quizzes/:id` | Quiz questions |
| GET | `/quizzes/daily` | Mixed daily quiz |
| GET | `/me` | Optional account profile |
| PATCH | `/me/preferences` | Optional preference update |

## Phase 1 limitations and assumptions

- No backend, live news, authentication, AI assistant, subscription/payments, push notifications, offline server sync or analytics service is implemented.
- The demo login/register validates locally and makes no request.
- The notification switch stores a preference only; it does not schedule notifications.
- References and news source links are external links. Mock news is illustrative content.
- `EXPO_PUBLIC_API_MODE` selects the read API adapters; bookmark/read/quiz persistence remains local and API write/sync behavior is not implemented.
- Hindi and Marathi are represented in the language type, but the interface is currently English.
- Android and iOS share the Expo implementation. A native simulator/device build should be exercised before release; platform release signing is outside this frontend phase.
