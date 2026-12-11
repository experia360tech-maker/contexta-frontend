# Knowledge Hub (Contexta) Mobile · Phase 1

**KNOW MORE. UNDERSTAND BETTER.**

Contexta is an Expo / React Native frontend for a structured knowledge platform. Topics are presented as Knapps: a short introduction followed by WHAT, WHY, WHEN, WHERE, WHO and HOW, with references and related topics.

## Run the app

- Install Node.js 22.13+ and npm.
- Run `npm install`.
- Run `npx expo start` and open the project on an iOS or Android simulator/device.
- `npm run typecheck`, `npm test`, and `npm run lint` are the available checks.

The app uses the deployed Contexta mobile API by default. Set `EXPO_PUBLIC_API_MODE=mock` to use the bundled sample content locally.

## Screens (Knowledge Hub UI)

- **Entry flow:** Splash, 3-step Onboarding, Interest Selection (saved to preferences; shown once).
- **5 bottom tabs:** Home, Explore, Search, My Knowledge (Bookmarks / History / Collections), Profile.
- **Home:** Daily Knowledge hero, Trending Subjects, Recommended Knapps (ordered by chosen interests), Daily Quiz card.
- **Explore:** All / Popular / New filters, subject tiles, Learning Pathways.
- **Knapp feed, detail and 5W1H reader:** WHAT / WHY / WHEN / WHERE / WHO / HOW with Back / Next and progress.
- **Quiz and result:** immediate feedback, trophy result screen with score and percentage, answer review, retry.
- **News, Settings, Login/Sign up, Profile and Premium plan.** Premium unlock is a device-local demo.
- Light/dark theme, reading text size and depth preferences, all persisted on device.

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

## Mobile API and storage

The client uses `https://contexta-web-backend.onrender.com/api/mobile`. No base URL configuration is needed. Knapp and news feeds use `page`, `limit`, and optional `categoryId` filters. Search uses the server to find Knapps, news, and Current Affairs. Current Affairs supports exam and subject filters.

Signed-in accounts use server bookmarks and quiz results. On iOS and Android, Remember me stores the bearer token in SecureStore. Guest bookmarks, quiz attempts, reading history, and preferences use AsyncStorage.

Signing in imports guest bookmarks, quiz results, and read items. In Profile, **Sync bookmarks and quiz results** retries that import and reloads server records. Entries the server does not accept stay on the device. **Delete account** requires confirmation and calls the server to delete the signed-in account.

The bundled news in mock mode is illustrative. Live news links open the publisher’s article.

Home shows the unread count and the last unfinished Knapp. Reader progress saves the current 5W1H section and scroll percentage. Finishing the article clears the resume card. News and sources use a native in-app browser on iOS and Android.

Settings offers a local daily quiz reminder at 9:00 AM. Set `EXPO_PUBLIC_SUPPORT_EMAIL` and `EXPO_PUBLIC_STORE_URL` to enable the feedback and rating destinations. Password recovery uses the configured support address. Premium is a local preview because the mobile API does not expose billing or entitlement routes.
