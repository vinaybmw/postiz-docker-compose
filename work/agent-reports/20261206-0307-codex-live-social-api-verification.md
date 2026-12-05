# Postiz live social API verification

**Date:** 2026-12-06 IST
**Starting SHA:** `d156d80cc556ab497d7c56a1b123abc2cf06792e` on canonical `main`
**Source audited:** Postiz v2.26.1 provider/API source at upstream tag commit `12e34e5bc0dde0bbdcc0f352c06ed6bee49f137`
**Credentials:** Existing Postiz API credential used for read-only requests; no credential or token recorded here.

## Verified live state

- `GET /public/v1/integrations` returned nine enabled destinations (`disabled=false`) with correct brand mapping: BODIQO Facebook, Instagram and YouTube; Muscle Manual Facebook, Instagram and YouTube; Deadvarnish Instagram Standalone and YouTube; founder Personal LinkedIn. No Company Page LinkedIn, Threads or Reddit integration was present.
- `GET /public/v1/media` returned two existing media items. This verifies listing/read access, not a new upload.
- Read-only post listing returned one existing Personal LinkedIn draft and zero scheduled posts in the queried window.
- `GET /public/v1/integrations/{id}/find-slot` returned a slot for all nine connected destinations. This verifies availability lookup, not successful authorization to publish.
- Seven-day analytics requests returned metric payloads for the two Facebook Pages and three Instagram destinations. The three YouTube integrations returned no metrics; Personal LinkedIn returned no metrics. A successful route response does not prove that provider metrics are complete or semantically comparable.
- No API create, update, delete, scheduling, upload, publish or messaging request was made. No public content was changed.

## Provider capabilities and limits

Capabilities below reflect Postiz v2.26.1 source and public API routes. They do not establish current social-account consent, provider review, or permission to publish.

- API supports integration discovery, media upload/list/status, draft creation, scheduled post creation/status, and channel/post analytics where the provider implements metrics. Only read routes were used in this verification. No scheduled time was submitted.
- Instagram Reels support choosing a cover at publish using `cover_url` or a thumbnail timestamp. The provider also supports Trial Reels (`is_trial_reel`); Meta account eligibility, account limits and publishing were not exercised.
- YouTube upload flow supports custom thumbnail upload through `thumbnails.set`; channel verification is required. The public Postiz API does not expose an edit endpoint for an existing published post. Read-only YouTube Studio inspection showed a native Thumbnail control for an existing Muscle Manual video; it was not saved.
- Instagram web editing for a published Deadvarnish Reel exposed caption, location, collaborator and AI-label fields, but no cover control. No edit was saved.
- LinkedIn provider source supports PDF document posts and image carousels. No Company Page integration or organization publishing grant is active, so those capabilities are not live-verified.
- Facebook and Instagram providers define automation actions for comment replies and private replies/DMs to commenters. The public Postiz API has no comments or messaging endpoints and no general inbox. Instagram message scopes are configured, but the current OAuth token grants were not introspected; DM permissions are unverified.
- Threads provider supports publishing, replies and insights; no Threads inbox or DM endpoint is exposed.

## External access blockers

- **Threads:** Meta app `Postiz Standalone` had Ads Manager and Instagram use cases only. The required Threads API use case and Threads Tester roles were absent. Instagram Tester invitations do not authorize Threads. Deadvarnish OAuth continues to return Meta `1349245` until the Threads-specific setup and invitation acceptance are complete.
- **LinkedIn Company Pages:** Personal LinkedIn is a separate integration. LinkedIn Community Management API access was last observed as **Review in progress**; organization scopes were not enabled and the two Company Pages were not connected. The Page OAuth code remains in the pushed fork; it cannot prove or bypass LinkedIn review.
- **Reddit:** No integration was discovered. OAuth credentials/review approval were not available to verify.

## Changed files and validation

- Added this handoff report. No Postiz runtime code or README capability contract changed.
- `git diff --check` passed. No tests were run because this is documentation-only work.
- Final branch state: canonical `main`, report pushed, worktree clean.

## Safety boundary

No public test posts, unsolicited messages, existing-content edits, account reconnects, or permissions changes were made. Publishing authorization remains unverified until an approved, owner-authorized nonpublic test path is available or a real post is explicitly approved.
