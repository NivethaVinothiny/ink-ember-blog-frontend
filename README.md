# Ink & Ember – Blog Platform (Frontend)

A premium, editorial-style blog platform in a **Rust & Powder Blue** palette. React single-page app that talks to the REST API in `blog-project-starter-backend`.

| Token | Hex |
|---|---|
| Rust | `#853F2F` |
| Powder Blue | `#9CBBCB` |
| Soft White | `#EFF3F5` |
| Warm Sand | `#E2B48B` |

## Features
**Public site** – animated homepage (featured stories, topics, latest, most read), searchable/filterable archive with pagination, article reader (reading-progress bar, author card, tags, related stories, comments), author pages, About, working Contact form.
**Accounts** – registration, login/logout, protected routes, client + server validation, token expiry handling.
**Author dashboard** – own articles with draft/published tabs, publish/unpublish, delete (with confirmation), rich-text editor (headings, bold/italic/underline, quotes, lists, links, inline images), cover upload, tags, category, live preview, bookmarks, profile + avatar + password change.
**Admin dashboard** – statistics and charts, user management (role, enable/disable, delete), article moderation (feature, unpublish, delete), category CRUD, comment moderation, contact inbox.
**Experience** – skeleton loaders, empty/error/success states, toasts, scroll-reveal, hover/press micro-interactions, page transitions, animated menus and modals, generated typographic covers for articles without images, responsive from mobile to desktop, keyboard focus styles, skip link, `prefers-reduced-motion` respected.

## Tech stack
React 18 · React Router 6 · Tailwind CSS 3 · Axios · Create React App (code-split dashboards via `React.lazy`) · Jest + React Testing Library.

## Architecture
```
src/
  lib/api.js            axios instance, token storage, helpers (asset URLs, error mapping, uploads)
  lib/hooks.js          useAsync, useDebounced, useDocumentTitle
  context/              AuthContext (session), ToastContext
  components/ui         shared UI kit (cards, covers, modals, pagination, states…)
  components/layout     Navbar, Footer, route guards, SideNav
  components/RichTextEditor.jsx
  pages/                Home, Articles, ArticlePage, Author, Static (About/Contact/404), AuthPages
  pages/dashboard/      MyArticles, Editor, Bookmarks, Profile
  pages/admin/          Overview, Manage (users, articles, categories, comments, messages)
```
Authentication uses a JWT returned by the API and stored in `localStorage`; it is attached to every request by an axios interceptor, and an `auth:expired` event logs the user out on a 401. Article HTML is sanitised on the server before storage.

## Getting started
```bash
npm install
cp .env.example .env     # REACT_APP_API_URL=http://localhost:5000
npm start                # http://localhost:3000   (start the backend first)
```
Environment variables are baked in at build time: `REACT_APP_API_URL` = base URL of the API (no `/api` suffix).

## Scripts
| Command | Purpose |
|---|---|
| `npm start` | development server |
| `npm run build` | production build in `build/` (CI-clean: no lint warnings) |
| `npm test` | component/integration tests (API layer mocked) |

## Live deployment
| | URL |
|---|---|
| Frontend | https://ink-ember-web.onrender.com |
| API | https://ink-ember-api.onrender.com |
| Backend repository | https://github.com/NivethaVinothiny/ink-ember-blog-backend |

## Deployment
The site is a static build hosted on **Render Static Sites**:
- Build command: `npm ci && npm run build && cp build/index.html build/404.html` (the copied `404.html` makes deep links such as `/articles/my-post` load the app).
- Publish directory: `build`; environment variable `REACT_APP_API_URL=https://<your-api>`.
- `render.yaml` is included as a Blueprint that uses a proper `/* → /index.html` rewrite (HTTP 200) instead of the 404 fallback. `netlify.toml` and `public/_redirects` are included for Netlify hosting.

After deploying, add the frontend URL to the backend's `CLIENT_ORIGIN` so CORS allows it.

## Testing
`npm test` runs 8 component/integration tests with the API layer mocked. `npm run build` is verified warning-free with `CI=true`. The deployed site and API are verified end to end by the backend repo's `scripts/live-smoke.js`.

## Creating the first admin
Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SEED_ON_START=1` on the API (see the backend README). Admins see an **Admin dashboard** link in the user menu.
