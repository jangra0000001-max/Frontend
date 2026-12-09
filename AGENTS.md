# AGENTS.md — Engineering Standards (Frontend & Full-Stack)

All coding agents and contributors working in this repository MUST follow these permanent engineering standards.

## 1. Architecture & Code Quality
- **SOLID, DRY, KISS**: Keep components, hooks, services, and utilities small, focused, and single-purpose. Avoid unnecessary abstractions and dependencies.
- **Zero Dead Code**: Do not leave unused components, static JSON fixtures, unused imports, or unused npm dependencies in the repository.
- **API Contracts**: Preserve all existing public and admin API response contracts unless an explicit breaking change is approved.
- **UI Preservation**: Never alter existing public portal colors, spacing, typography, or responsive layouts unless explicitly requested.

## 2. Frontend Performance & SSR Discipline
- **Server-Side Rendering First**: All public routes (`/`, `/yearchart`, `/yearchart/[chart]`, `/record/[slug]`, `/blog`, `/blog/[slug]`, `/contact`, `/about-us`, `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`) MUST render server-side with dynamic `generateMetadata()` for SEO.
- **Never Expose Backend URLs or Public APIs to the Browser**:
  - Resolve the standalone backend strictly on the server via `BACKEND_API_URL` (`serverApiUrl()`).
  - Never reintroduce `NEXT_PUBLIC_API_URL` in client-side fetches.
  - Only `POST /api/auth/login` and authenticated Admin JWT requests (`/api/admin/*`, `/api/blogs*`, `/api/faqs*`, `/api/pages*`) may pass through `app/api/[...path]/route.ts`.
- **Request Deduplication**: Wrap per-request SSR fetchers (`getPublicSiteSettings`, etc.) with `React.cache()`.
- **State Handling**: Every interactive view must handle loading, empty, success, and error states cleanly.

## 3. Domain & Timezone Invariants
- **Timezone (`Asia/Kolkata` / IST)**: All daily rollovers, midnight resets, and scheduled `publish_at` reveals MUST use strict IST (`+05:30`) regardless of server UTC timezone.
- **Leading Zero Preservation**: Always store and render 2-digit numbers as strings (`"00"`–`"99"`). Never coerce `"04"` to `4` or treat missing results as `0` / `"00"`.
- **Fail-Closed Visibility**: Never render or leak scheduled/future results before `publish_at <= now` (IST).
- **Optimistic Concurrency**: Admin quick-result updates must send `expected_version` and handle `409 Conflict` gracefully without overwriting concurrent edits.

## 4. Security & Validation
- **Defense in Depth**: Validate all inputs on both frontend (real-time inline feedback) and backend (strict server-side schema validation).
- **XSS Prevention**: Always sanitize rich HTML through `sanitizeRichText()` before using `dangerouslySetInnerHTML`.
- **Secrets**: Never commit `.env`, `.env.local`, credentials, or `INTERNAL_PROXY_SECRET` values.
- **Read-Only Legal Boundary**: The public portal is strictly a read-only informational and historical records platform.

## 5. Testing & Quality Gates
Before claiming any task is complete, ALWAYS run and verify:
- `npm run typecheck`
- `npm run lint`
- `npm run format:check`
- `npm run test` (and `npm run test:coverage` when changing logic)
- `npm run build`
Never use a production database for automated testing.
