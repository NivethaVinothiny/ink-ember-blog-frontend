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
See the repository READMEs for commands. Test layers: backend unit/guard tests, backend database integration tests, frontend component/integration tests, production build with `CI=true`.

## 6. Limitations / future work
Rich-text editing uses the browser `contentEditable` API (`execCommand`); a library such as TipTap would add richer features. No email verification or password-reset flow. Search uses regular expressions rather than a text index.
