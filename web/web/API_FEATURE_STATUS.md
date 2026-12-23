# Contexta website API integration status

The website client is aligned to the current mobile API contract for public content, account data, quizzes, revision, Exam Mode, Daily Challenge and 360° Views. This is a source-level integration review. Route availability and authenticated workflows were not live-tested here.

## Connected to the existing API

| Feature | Website integration | Verification |
| --- | --- | --- |
| Categories, Knapps, news, current affairs and search | Loads backend responses, with loading, error and empty states | Categories, Knapps and news returned HTTP 200 through the restarted local proxy on port 5173 |
| 5W1H article reading | Loads article context and available sections | Existing API integration retained |
| Quizzes | Loads available quizzes, submits answers and displays backend results | Requires a live quiz and authenticated state for full workflow verification |
| Sign in and registration | Uses existing authentication routes and session handling | Requires user credentials for end-to-end verification |
| Bookmarks, unread items and reading progress | Uses existing account routes | Requires authentication for writes and account-specific reads |
| Story timelines and following | Uses `/stories`, `/stories/:id` and follow routes | Requires a signed-in account for following |
| Smart Revision | Handles article self-assessments and nested revision questions, and uses the revision queue, review and misses routes | Requires authenticated account state |
| Exam Mode | Reads `profile` and `options`, renders `currentAffairs`, `quizzes` and performance, and uses save, feed and reset routes | Requires authenticated account state |
| Daily Challenge | Renders missions, XP, streaks, badges, mastery and leaderboard entries from the documented response shapes | Requires authenticated account state |
| 360° Views | Renders facts, perspectives, impacts, open questions and related links | Route availability not live-tested |

The website can use `VITE_CONTEXTA_API_BASE` to select an API origin. During local development Vite proxies `/api/mobile` to the configured backend. Set `CONTEXTA_BACKEND_ORIGIN` to override the proxy target. Production hosting must allow the website origin through backend CORS or provide an equivalent reverse proxy.

## Error and empty states

The active web client shows loading, error and empty states for content requests. It does not currently load the mobile app's mock dataset as a website sample fallback. Account sync failures are surfaced after sign-in and can be retried from the account screen.

## Source audit updates

The web client now accepts array and `{ items }` response shapes for categories, Knapps, news and quiz lists, matching the checked-in mobile repositories. Quiz history sync sends `quizId`, `score`, `bestScore`, `total`, `attempts` and `lastAttemptAt`, matching the mobile client input type. Missed quiz answers use the question's `sourceQuizId`; the daily quiz ID is not used as a substitute. Current-affairs subject filters are lowercased before sending.

These checks compare source code and request construction only. The separately supplied `MOBILE_API.md` and Postman collection were not present at their referenced Downloads paths during this pass, and no live endpoint requests were made.

## Contract and verification notes

The current API contract documents Daily Challenge, leaderboard and 360° Views routes. An earlier version of this report recorded 404 responses for those paths. That observation has not been rechecked and should not be treated as current availability evidence.

No profile-edit or password-reset route was found in the available API documentation. Profile editing and password reset are therefore not represented as successful server operations. Social sign-in is not exposed because no supported provider flow was found.

## Browser-local features

Notes, theme preference, reading font size, locally recorded reading history and related learning display preferences remain in browser storage because no corresponding sync APIs were found. These values do not sync across devices. They are presented as local data rather than server-backed account records.

## Verification limits

The web production build and JavaScript syntax checks pass. Live endpoint availability, CORS and signed-in writes remain unverified. Backend availability can change independently of the website build.
