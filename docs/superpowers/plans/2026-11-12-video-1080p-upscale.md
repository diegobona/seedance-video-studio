# Video 1080P Upscale Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Add a selectable 1080P enhanced output tier using VGENV 768p generation plus 2x upscaling, with server-authoritative proportional credit costs.

**Architecture:** Keep 768P as the default and preserve its existing tariff. Accept the application resolution tier `1080p`, store it with a distinct trusted workflow, and translate it to provider `resolution:768p, upscale:2x`. All client cost previews and server reservations share the same pricing module; clients cannot supply prices or raw provider upscale settings.

**Tech Stack:** JavaScript modules, TypeScript/React/TanStack, Cloudflare Workers/D1, VGENV V3, Node test runner.

## Verified pricing and constraints

- Authenticated, non-billable VGENV quotes on 2026-11-12 confirmed Base Standard 768p costs CNY 0.03/s and 768p+2x costs CNY 0.05/s for 4, 5, 10 and 15 seconds.
- Internal credits remain integers, displayed at 10 public credits per internal credit. Enhanced cost is `ceil(duration * 5 / 3)` internal credits, never rounded down. This keeps gross margin at least the standard tier; rounding produces a small upward difference.
- Public 4/5/10/15-second enhanced examples: 70/90/170/250 credits. Standard examples: 40/50/100/150.
- 1080P is the selected enhanced quality tier; VGENV determines actual larger output dimensions by aspect ratio. Do not claim exact 1920x1080 conversion or native 1080p generation.
- No guest video allowance, new free credit grant, email auth, database migration, or image behavior changes.
- Quote-only validation confirms enhanced text, 1–9 reference images, and first-frame input are supported. First+last frames return 422 UNSUPPORTED_CONFIGURATION and are rejected before purchase or reservation.

## Tasks

- [x] Backend: tests first for 1080p validation, trusted workflow selection, 768p+2x provider body, malformed upscale rejection and old-workflow compatibility. Modify `scripts/autodl-video.mjs`, `scripts/vgenv-video.mjs`, `src/lib/video-providers.ts`, `src/routes/api/videos/generate.ts`, and workflow-based polling compatibility as needed.
- [x] Pricing: tests first for every 4–15-second tariff and invalid model/resolution/workflow pair. Modify `app/video-credit-pricing.mjs`; add enhanced workflow pricing restricted to 1080p and keep legacy workflows restricted to 768p. Verify atomic reserve/settle/refund with mocked provider in D1 integration tests.
- [x] UI: add 768P/1080P selectors to homepage and React workspace, carry selected tier in draft/handoff and generation payloads, and recompute cost/shortfall on change. Store the selected tier in task metadata; existing Creations cards do not display resolution and are left unchanged. Modify `app/home-video.mjs`, `app/studio.js`, `app/studio-controls.mjs`, `app/video-generation.mjs`, `src/routes/app.tsx`, `index.html`, `zh/index.html`, and relevant existing UI tests.
- [x] Copy: update shared credit-pack footnotes and billing descriptions to distinguish standard 768P examples from enhanced costs. Keep 4S-15S text and existing package amounts unchanged.
- [x] Review: independent plan/spec and implementation review for pricing tampering, stale cost previews, refunds, polling and native-resolution claims. Fixed the identified purchase-before-unsupported-input validation with two regression tests.
- [x] Build/typecheck and relevant tests. Exclude existing local-only verification preload using the established production build helper. Final production UI suite: 98 passed, 5 existing skips; D1 billing integration: 6 passed.
- [x] Stage from `.private/current-static-release.json`, overlay only intended assets and generated sections. Deploy Worker with `--keep-vars`, then Pages. Verify live selectors, pricing copy, assets and anonymous-video restrictions via HTTP; do not incur provider charges for smoke tests. Worker `d8947c0b-cbbe-4251-93ae-e73067dcf511`; Pages `1268f464`; live HTTP checks passed.

## Verification commands

- `node --test tests/vgenv-video.test.mjs tests/home-video.test.mjs tests/video-bonus-ui.test.mjs tests/credit-units.test.mjs`
- `node node_modules/tsx/dist/cli.mjs --test tests/video-generation-input.test.ts tests/video-providers.test.ts tests/video-bonus-routes.test.ts tests/video-signup-bonus.test.ts`
- Production build includes `tsc --noEmit`; use curated staging and task-specific live verification scripts under `.private`.
