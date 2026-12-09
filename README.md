# Contexta · Know more. Understand better.

Expo SDK 58 mobile frontend prototype for structured knowledge Knapps. Mock data is the default and sits behind typed repositories for a later REST API swap.

## Run

Use Node 22.13+, run `npm install`, then `npx expo start`. Use an Expo development build on iOS or Android because MMKV is a native module. The mock catalog works without a backend.

## Structure

- `app/`: Expo Router tabs and screens
- `src/features/`: reader and quiz feature components/hooks
- `src/core/`: tokens, UI, device state, analytics
- `src/types/`: shared domain types
- `src/data/mock/knapps.json`: 12 sample Knapps with six sections, references, related IDs and quizzes
- `src/data/repositories.ts`: repository interfaces, mock repositories and fetch API stubs

Set `EXPO_PUBLIC_USE_MOCK=false` and `EXPO_PUBLIC_API_URL` for API repositories.

## Expected API

| Method    | Endpoint           | Purpose                                          |
| --------- | ------------------ | ------------------------------------------------ |
| GET       | `/categories`      | categories and subcategories                     |
| GET       | `/knapps`          | discovery feed                                   |
| GET       | `/knapps/:id`      | full Knapp                                       |
| GET       | `/knapps/:id/quiz` | quiz questions                                   |
| GET       | `/search?q=`       | search results; category/depth filters supported |
| GET/PATCH | `/me/preferences`  | read/update preferences                          |
| GET       | `/bookmarks`       | saved IDs                                        |
| POST      | `/bookmarks`       | toggle saved ID `{knappId}`                      |
| POST      | `/ai/ask`          | scoped question `{knappId, question}`            |

AI, auth, Google/Apple sign-in and subscription are mocked. API authentication, real streaming and billing are not implemented. English is active; Hindi and Marathi are scaffolded. Light theme is active. Plan prices are placeholders.
