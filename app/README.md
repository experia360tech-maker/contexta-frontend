# Contexta Mobile

The Expo / React Native mobile app for Contexta.

## Run

```sh
npm install
npx expo start
```

Use `npm run typecheck`, `npm test`, and `npm run lint` from this folder for checks. Set `EXPO_PUBLIC_API_URL` in `.env` to override the mobile API base URL.

## Structure

```text
app/                 Expo project root
  src/app/           Expo Router screens and layouts
  src/core/          Brand, theme, navigation and storage
  src/data/          API-backed repositories and models
  assets/            App assets referenced by Expo config
```

The app reads published content from the Contexta mobile API. It does not replace empty or failed API responses with bundled sample content. Test fixtures under `src/data/mock` are only used in tests.
