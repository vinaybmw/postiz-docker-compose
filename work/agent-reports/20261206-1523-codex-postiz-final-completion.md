# Postiz final completion and OAuth repair

- Starting SHA: 1d5505c2aedeee45748dbb548faab21090d6deaa (main, clean, up to date with origin/main).
- Application code audited: production Postiz v2.26.1; upstream Threads provider at v2.26.1 and current main. No application code changed.
- Changed files: README.md, work/POSTIZ_PUBLISHING_AGENT.md, this report.

## Threads callback diagnosis

- Production runtime uses Threads App ID 4642930025975524 and FRONTEND_URL https://postiz.bodiqo.com. THREADS_APP_SECRET is set; its value was not displayed.
- The OAuth callback page returned HTTP 200. Postiz then returned HTTP 409 from social-connect/threads. Meta token exchange reported OAuth error 101, Invalid client_secret. The outbound Meta HTTP status was not retained in the sanitized backend logs.
- Root cause: the configured THREADS_APP_SECRET is not accepted for active Threads App ID 4642930025975524. Meta did not issue a token. Granted permissions and account eligibility cannot be verified until exchange succeeds. Since token exchange was reached, the callback path and OAuth state are not the failing stage.
- Meta Threads callback is saved as https://postiz.bodiqo.com/integrations/social/threads. Postiz requested threads_basic, threads_content_publish, threads_manage_replies, and threads_manage_insights. Granted scopes were not returned.
- Upstream v2.26.1 and current main both use THREADS_APP_ID for OAuth and the same ID with THREADS_APP_SECRET for exchange. Meta docs specify a separate Threads App ID/secret pair. The parent App ID 980590060876142 is not the Threads provider client ID; its Threads App ID is 4642930025975524.
- The v2.26.1 Threads error handler logs raw Meta response bodies. No raw logs, token, code, or secret value was copied into this report.
- Coolify has an unsaved form value from an earlier attempt that changed THREADS_APP_ID to the parent ID. Runtime remains 4642930025975524; discard that unsaved form change before saving any environment updates.
- Manual credential entry remains: in the existing Coolify app, replace only THREADS_APP_SECRET with the secret adjacent to Threads App ID 4642930025975524 in the existing Meta app. Do not send secret in chat. Redeploy only after correcting the Coolify repository source, which currently produced a duplicated GitHub URL and failed before build. Production container remains healthy on v2.26.1.
- No Threads integration was added. After secret and deployment repair, connect BODIQO, Muscle Manual, and Deadvarnish through Postiz OAuth.

## Channels and approvals

- Live CLI inventory returned nine enabled channels: BODIQO Facebook, Instagram, YouTube; Muscle Manual Facebook, Instagram, YouTube; Deadvarnish Instagram Standalone, YouTube; and personal LinkedIn.
- No Threads channel exists yet. No additional Facebook, Instagram, Instagram Standalone, YouTube, or personal LinkedIn connection was missing.
- LinkedIn Pages remain pending Community Management access. Reddit Data API access remains pending. Latest recorded checks are in the prior approval report; no repeated approval polling was done.

## CLI, API, and publishing verification

- Official CLI postiz@2.1.0 authenticated with the existing user environment key. integrations:list, provider settings, analytics:platform, upload, posts:create, posts:list, and the public API settings update route were verified.
- Two synthetic QA images uploaded; each returned status=ready. Two DRAFT items were created for BODIQO Facebook and Instagram with QA caption and hashtags. The Instagram draft settings update persisted, and posts:list confirmed it stayed DRAFT. No scheduled or public post was created; the QA draft remains in Postiz for review. No existing content was modified.
- Instagram settings expose is_trial_reel. Upstream providers support trial reels for one video where the account is eligible; the shared Instagram provider supports Reel cover URL or frame timestamp at publish.
- YouTube settings expose a thumbnail URL for new uploads; provider calls thumbnails.set after upload. Custom YouTube thumbnails require a phone-verified channel. Postiz has no existing published-post thumbnail edit route; YouTube Studio can update an existing video thumbnail.
- Analytics read succeeded for BODIQO Instagram. The CLI provides schedule creation, but no schedule was tested because scheduled content could later publish.
- Official MCP configuration is enabled at https://postiz.bodiqo.com/api/mcp with POSTIZ_API_KEY as bearer-token env. MCP discovery still requires Codex restart. The authenticated CLI/API is ready in the current process.
- Postiz CLI has no edit command. MCP/public API support updating settings and attachments on unpublished posts; the caption edit path is the dashboard. No caption edit was performed. Existing published text/cover/thumbnail edits are not exposed through Postiz API.
- Upstream issue search found no Threads secret/callback bug matching error 101. Closed issue #1794 requests threads_read_replies; it concerns reply-reading scope and does not explain authentication failure.

## Validation and final state

- git pull --ff-only: up to date.
- git diff --check: passed.
- Live CLI/API checks above passed. No build or automated tests were run; no application code or production environment was changed.
- Final branch/worktree state: main, clean, pushed to origin/main. LinkedIn and Reddit external approvals and Threads secret entry remain pending.
