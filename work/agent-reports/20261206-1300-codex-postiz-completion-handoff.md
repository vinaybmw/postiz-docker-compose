# Postiz automation completion handoff

**Date:** 2026-12-06 13:00 IST  
**Starting SHA:** `c778f249e61ad1d2080af281bf9881c3da9e49a8`  
**Implementation SHA:** `871822e09df934f50b9ad189da188f3094029a3c`  
**Canonical branch:** `main` on `origin`  
**Scope:** Postiz social publishing only.

## Completed and verified

- Installed official `postiz@2.1.0` CLI globally. Verified CLI version, command help and post creation flags. Set persistent user `POSTIZ_API_URL=https://postiz.bodiqo.com/api`.
- Added official Postiz streamable HTTP MCP server to Codex at `https://postiz.bodiqo.com/api/mcp`, with bearer token read from `POSTIZ_API_KEY`. `codex mcp get postiz` confirms enabled endpoint and env-var binding. No API key was written to Codex config.
- Read-only request to the self-hosted MCP route returned `Missing Authorization header`; route is reachable. MCP tools were not invoked because no `POSTIZ_API_KEY` is set in the founder’s Windows user environment. Added a hidden-input setup script; it stores the existing key in the user environment without echoing it or placing it in shell history.
- Existing live integration inventory remains nine enabled channels, as recorded in `20261206-0307-codex-live-social-api-verification.md`: BODIQO Facebook/Instagram/YouTube; Muscle Manual Facebook/Instagram/YouTube; Deadvarnish Instagram Standalone/YouTube; personal LinkedIn. No existing channel was reconnected or changed. No extra Instagram Standalone connection is outstanding.
- Meta app roles now show Deadvarnish accepted Threads Tester; BODIQO and Muscle Manual invitations remain Pending. Threads use case is saved; `threads_basic`, `threads_content_publish`, `threads_manage_replies`, and `threads_manage_insights` are Ready for testing.
- Meta Basic Settings distinguishes parent Meta App ID `980590060876142` from Threads App ID `4642930025975524` and separate secrets. Meta’s [Threads API guide](https://developers.facebook.com/documentation/threads/get-started) says Threads API implementations must use the Threads App ID and matching Threads app secret. Postiz source uses `THREADS_APP_ID` as OAuth `client_id`. The old Coolify value was last observed as `1432255582125518`; the secret was never read or exposed. Credentials have not been changed yet.
- LinkedIn Page Publisher app still shows Community Management API **Review in progress** and Share on LinkedIn **Request access**. No Company Page connection or organization-level permission is verified; personal LinkedIn remains separate.
- Reddit email confirmed receipt of BODIQO’s Data API access request on 2026-12-05 and said it will be reviewed if eligible. No decision or Reddit Postiz connection exists.
- Capability review: CLI handles captions, drafts, schedules, one-file-per-call uploads, platform settings and analytics. Repeated uploads provide batch operation; CLI `postiz@2.1.0` has no `media:status` command. Official MCP docs describe integration/schema, media, post, analytics and publishing tools; comment reading/replies and DM inbox are unsupported. Trial Reels use the provider’s `is_trial_reel`/trial settings for eligible Instagram accounts; Reel covers can be selected at publish; YouTube thumbnails can be set after upload; LinkedIn documents and image carousels are supported by provider code.
- Existing published Reel covers: Postiz API has no published-post edit route; inspected Instagram browser editing exposed no cover control. Existing published YouTube thumbnails: Postiz has no existing-post thumbnail action, but YouTube Studio exposes a Thumbnail control. No public content was edited. No public test post or message was sent.
- No media upload, draft, schedule, publish or analytics mutation was sent during this turn. Analytics read evidence remains in the prior live API report. Providers may reject unsupported settings or accounts; current OAuth tokens were not exercised after the Threads app mismatch was discovered.

## Founder actions needed

1. In Meta Postiz Standalone → App settings → Basic, use the **Threads App ID** `4642930025975524` and its adjacent **Threads app secret**. In Coolify, set `THREADS_APP_ID` and `THREADS_APP_SECRET` to that matching pair. Do not use the parent App ID `980590060876142` or parent App Secret for these provider variables. Save; agent can redeploy and verify.
2. Accept the pending Threads Tester invitations while signed into `bodiqo.health` and `musclemanualmagazine` at Threads Settings → Website permissions. Deadvarnish is already accepted. After this, agent can complete the Postiz OAuth connections for all three profiles.
3. Run `work/configure-postiz-api-key.ps1` from PowerShell and enter the existing Postiz API key at the hidden prompt. Do not create or rotate a key. Restart Codex so the configured MCP server inherits it; then agent can verify integrations, media/status, analytics and Postiz tool discovery.

## External dependencies

- LinkedIn approval remains with LinkedIn; defer until decision arrives.
- Reddit Data API request is acknowledged and awaiting review; defer until response arrives.

## Changed files and validation

- `README.md`: corrected Threads credential pairing; recorded current integrations/approval status, official CLI/MCP setup, capability boundaries, and reusable draft-first workflow.
- `work/configure-postiz-api-key.ps1`: secure hidden-entry setup for the existing user API key.
- This handoff report.
- `git diff --check` passed. PowerShell parser reported no syntax errors. CLI `--help`, `auth:status`, and unauthenticated MCP route were checked. No tests were added or run.
- Implementation commit `871822e09df934f50b9ad189da188f3094029a3c` is pushed. After this report is pushed, branch `main` and worktree will be clean and equal to `origin/main`.

