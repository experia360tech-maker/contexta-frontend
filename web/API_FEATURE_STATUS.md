# Contexta website API status

This report reflects the website integration and the backend checks performed during this task. A successful public `GET` confirms that the route responded at the time of testing. Authenticated workflows still need a valid account session to verify end to end.

## Connected to the existing API

| Feature | Website integration | Verification |
| --- | --- | --- |
| Categories, Knapps, news, current affairs and search | Loads backend responses, with loading, error and empty states | Categories, Knapps and news returned HTTP 200 through the restarted local proxy on port 5173 |
| 5W1H article reading | Loads article context and available sections | Existing API integration retained |
| Quizzes | Loads available quizzes, submits answers and displays backend results | Requires a live quiz and authenticated state for full workflow verification |
| Sign in and registration | Uses existing authentication routes and session handling | Requires user credentials for end-to-end verification |
| Bookmarks, unread items and reading progress | Uses existing account routes | Requires authentication for writes and account-specific reads |
| Story timelines and following | Uses `/stories`, `/stories/:id` and follow routes | Authenticated follow actions require a signed-in account |
| Smart Revision | Uses the revision queue, review and misses routes | Requires authenticated account state |
| Exam Mode | Uses exam mode configuration, feed and reset routes | Requires authenticated account state |

The website can use `VITE_CONTEXTA_API_BASE` to select an API origin. During local development Vite proxies `/api/mobile` to the configured backend. Set `CONTEXTA_BACKEND_ORIGIN` to override the proxy target. Production hosting must allow the website origin through backend CORS or provide an equivalent reverse proxy.

## Sample preview fallback

When a public content request fails, categories, Knapps, news and quizzes can fall back to the existing illustrative dataset in `app/src/data/mock`. Cards are marked `SAMPLE`, and a site-wide Sample preview banner reports the failed live request and provides a retry action. These records support local reading and quiz-preview flows. They are not submitted as live API data. Authentication, account data and server write operations do not use this fallback.

The screenshot showed failed categories, Knapps and briefing requests. The checked-in backend contains handlers for `/api/mobile/categories`, `/api/mobile/knapps` and `/api/mobile/news`. The older local Vite process was not forwarding `/api/mobile` through the proxy. Restarting the Contexta preview on port 5173 applied the current Vite configuration, after which those three requests returned HTTP 200. A 404 from a different deployment or API origin still means that server does not expose the requested path.

## Backend gaps

The following endpoints returned HTTP 404 during the backend check:

- `GET /daily-challenge`
- `GET /daily-challenge/leaderboard`
- `GET /views-360`

The website includes routes for Daily Challenge and 360° Views that expose the unavailable API state and offer a retry. It does not manufacture challenge or 360° content. 360° detail data also depends on a working `/views-360/:id` endpoint.

No profile-edit or password-reset route was found in the available API documentation. Profile editing and password reset are therefore not represented as successful server operations. Social sign-in is not exposed because no supported provider flow was found.

## Browser-local features

Notes, theme preference, reading font size, locally recorded reading history and related learning display preferences remain in browser storage because no corresponding sync APIs were found. These values do not sync across devices. They are presented as local data rather than server-backed account records.

## Verification limits

The public categories and Knapp endpoints returned HTTP 200 through the local proxy. Account-protected endpoints returned HTTP 401 without an authorization token, which is expected for an unauthenticated check. A signed-in session was not available to verify protected writes. Backend availability can change independently of the website build.
