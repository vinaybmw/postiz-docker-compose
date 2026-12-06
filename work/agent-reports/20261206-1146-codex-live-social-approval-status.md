# Live social approval status — BODIQO Postiz

**Date:** 2026-12-06 11:46 IST
**Starting/audited commit:** canonical `main` `c8603057ec192240e4aa255c6b971de49f9de045`; fast-forward check was clean and equal to `origin/main`.
**Source contract:** deployed Postiz v2.26.1 provider behavior and public API as documented in `README.md` and the preceding live API report.
**Scope:** refresh external Meta and LinkedIn approval state only. No Postiz code/runtime or social content changed.

## Threads

Meta `Postiz Standalone` (`980590060876142`) now lists the saved **Access the Threads API** use case. The earlier `1349245` failure predates this save and was not retried afterward. Meta's Testing page still says **Testing not started**. The Threads permission table shows `threads_basic` as Ready for testing; `threads_content_publish`, `threads_manage_replies`, and `threads_manage_insights` remain unadded.

App Roles currently lists `bodiqo.health`, `musclemanualmagazine`, and `deadvarnish` as **Instagram tester**. The separate **Threads tester** role is available. Deadvarnish's signed-in Threads Website permissions page shows no active authorized app. Founder approved adding the three Threads tester roles and the three publishing/reply/insights permissions. The Add people dialog is open with **Threads tester** selected, but the profiles have not been submitted. Preserve existing Instagram tester roles and the working Deadvarnish Instagram Standalone connection. Each profile must accept its Threads tester invitation before OAuth can be retested.

## LinkedIn Company Pages

LinkedIn Developer is signed in to the dedicated `Postiz Page Publisher` app (client ID `77w2gdinzy3f0k`). Its Auth page displays **No permissions added**. The Community Management API Development Tier remains **Review in progress**; Share on LinkedIn displays **Request access**. Postiz has no BODIQO or Muscle Manual Company Page integration, and no organization-level publishing grant is verified.

Personal LinkedIn remains a distinct enabled integration; it does not grant organization access. Existing Page OAuth code at `549ea0f6e8dc621817430e748d6061f87fba4980` remains on canonical `main`, but deployment and both Page OAuth connections wait for LinkedIn product approval and organization scopes.

## Capability boundary

The existing provider/API review remains authoritative: Postiz provider source supports Threads publishing/replies/insights, Instagram Trial Reels and Reel covers at publish, YouTube custom thumbnails after upload, and LinkedIn PDF documents/image carousels. Provider support does not establish account permission. Public Postiz API has no published-content edit endpoint, general comment-management endpoint, or messaging inbox endpoint. Existing content was not modified and no public test post or message was sent.

## Validation and final state

- Read-only Brave state verified the saved Threads use case, available Threads tester role, Meta permission statuses, Deadvarnish Threads website authorization list, and LinkedIn app product/auth statuses. Founder action-time approval covers the tester assignments and three scopes; browser extension UI currently blocks the Meta form interaction, so no roles/scopes have yet been saved.
- No OAuth credentials, posts, drafts, schedules, existing media, or public content were changed.
- Documentation only; no code tests were added or run.
- This report is the only changed file in the Postiz repository. Canonical branch remains `main`; starting commit recorded above.
- Full infrastructure state and recovery prerequisites are in `Tech/work/bodiqo-infrastructure-operating-register.md` and local report `Tech/work/agent-reports/2026-12-06-1146-codex-bodiqo-infrastructure-social-final-followup.md`. Coolify currently has no R2 recovery variables in the n8n2 service or Bodiqo production shared-variable scope. Tech root has no Git repository, so those root workspace files remain local.
