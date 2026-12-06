# Threads OAuth App Mismatch — Live Follow-up

**Date:** 2026-12-06 12:26 IST  
**Starting/audited Postiz SHA:** canonical `main` `7eeed9646fb3b2fda7f4ebcb14fbbbc902d1d288`; `git fetch` + `git pull --ff-only` confirmed clean and equal to `origin/main`.  
**Scope:** Diagnose the continuing Threads tester error against live Meta and Coolify state; update the Threads OAuth setup contract. No Postiz runtime configuration was changed.

## Verified state

- Meta Developer app **Postiz Standalone**, ID `980590060876142`, has the **Access the Threads API** use case saved. `threads_basic`, `threads_content_publish`, `threads_manage_replies`, and `threads_manage_insights` all show **Ready for testing**.
- Meta App Roles lists `deadvarnish` as a Threads Tester without a Pending marker. `bodiqo.health` and `musclemanualmagazine` are Threads Testers marked Pending.
- Deadvarnish's Threads Website Permissions page has no active authorized apps and lists Postiz Standalone under Invites.
- Coolify's live Postiz app is configured with `THREADS_APP_ID=1432255582125518`. The paired secret remained masked and was not read or copied. Coolify Git Source confirms `vinaybmw/postiz-docker-compose` on `main`.
- The signed-in Meta Developer account's four listed apps include Postiz Standalone (`980590060876142`) but not `1432255582125518`. Meta scopes and roles were therefore added to a different app than Postiz currently uses. The latest OAuth attempt still reports `1349245`.
- Founder was asked to set `THREADS_APP_ID` to `980590060876142` and replace `THREADS_APP_SECRET` with the matching secret directly in Coolify. Do not share the secret in chat. Deployment and OAuth retest await that action.

## Changes and validation

- Updated the Postiz README Threads setup contract to require a matching app ID/secret and matching app roles/scopes.
- Verified via signed-in Brave UI: Meta permissions and roles, Deadvarnish Website Permissions, Coolify Postiz environment variable names (secret stayed masked), and Git Source.
- No tests were run; docs-only change. No public post, message, OAuth grant, existing-content change, or production deployment occurred.

## Limitations and final branch state

- Only Deadvarnish's Threads Tester row lacks the Pending marker; BODIQO and Muscle Manual still show Pending. No Threads OAuth connection is active.
- Founder must set the paired secret directly in Coolify. Tech root has no `.git`; its operating register and local handoff report cannot be pushed from this checkout.
- Postiz canonical branch is `main`; this is a documentation-only change. Final verification must confirm `main` matches `origin/main` and the worktree is clean.
