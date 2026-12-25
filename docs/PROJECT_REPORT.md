# Project Report – Ink & Ember Blog Platform

## 1. Objective
Build a complete, production-style blog platform: public reading experience, authenticated authoring, and an administrative back office, backed by a REST API and MongoDB.

## 2. Starting point
The provided starters contained a single-file Express/Mongoose API (one `Blog` model, three routes, no auth) and a Create React App + Tailwind frontend with basic pages. Both were restructured; the stack (React, Express, MongoDB, Tailwind, Axios) was retained.

## 3. Requirements → implementation
| Requirement | Implementation |
|---|---|
| Public site, categories, search, pagination | `/`, `/articles` with q/category/tag/sort/page query params |
| Article page, author info, related | `ArticlePage`, `Author`, `/articles/:slug/related` |
| Authentication & authorisation | bcrypt (cost 12), JWT, `auth` / `requireAdmin` middleware, route guards on the client |
| Author dashboard | draft/publish workflow, rich-text editor, uploads, preview, profile |
| Admin dashboard | stats, users, articles, categories, comments, messages |
| Comments / likes / bookmarks | implemented end-to-end |
| Security | Helmet, CORS allow-list, rate limits, input validation, HTML sanitising, upload signature checks, no secrets in source |
| Design & motion | custom palette, Fraunces + Inter, reveal/hover/skeleton animations, reduced-motion support |

## 4. Design decisions
- **JWT bearer tokens** instead of cookies: simplest correct option for a SPA on a different domain from the API. Trade-off: tokens in `localStorage` are exposed to XSS, mitigated by server-side sanitising and a restrictive CSP from Helmet.
- **Images stored in MongoDB** (Buffer, ≤3 MB): survives ephemeral hosting disks (Render free tier) without extra services.
- **Server-side HTML sanitising** with an allow-list, so rendered article HTML is safe.
- **Slug = title + random suffix**: stable URLs, no collisions, no rename side effects.
- **Firebase placeholder removed**: the starter's empty `firebase.js` was unused; authentication is handled by the API.

## 5. Testing summary
| Layer | Result |
|---|---|
| Backend unit + guard tests (no DB) | 13/13 pass |
| Backend DB integration tests on MongoDB Atlas (auth, RBAC, article lifecycle, search/filter/pagination, likes/bookmarks/comments, admin, uploads) | 15/15 pass |
| Live smoke test against the deployed API and frontend (38 checks incl. CORS, sanitising, ownership, admin API, cleanup) | 38/38 pass |
| Frontend component/integration tests | 8/8 pass |
| Frontend production build with `CI=true` | compiles, 0 warnings |
| `npm audit --omit=dev` (backend) | 0 vulnerabilities |

Defects found by testing and fixed: Mongoose 9 incompatibility in model hooks (caught by the Atlas test run before release); outdated sanitiser/driver dependencies flagged by `npm audit`.

## 6. Deployment
Frontend: https://ink-ember-web.onrender.com · API: https://ink-ember-api.onrender.com · Database: MongoDB Atlas (dedicated least-privilege user, separate `inkember_prod` and `inkember_test` databases) · Source: github.com/NivethaVinothiny/ink-ember-blog-frontend and ink-ember-blog-backend.

## 7. Limitations / future work
- Rich-text editing uses the browser `contentEditable` API (`execCommand`); a library such as TipTap would add richer features.
- No email verification or password-reset flow.
- Search uses regular expressions rather than a text index.
- Deep links on the static host are served via a 404.html fallback (renders correctly, HTTP 404 status); the included Blueprint uses a proper rewrite.
- The Atlas project already contained an open (0.0.0.0/0) network rule created before this project; restricting it to Render's outbound ranges is recommended.
- Responsive layouts were built mobile-first with Tailwind but not inspected in a real browser during development.
