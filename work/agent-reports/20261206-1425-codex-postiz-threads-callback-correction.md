# Postiz Threads OAuth Callback Correction

- Starting SHA: `849fb3b06df447b103cf4418312828dae645cef2`
- Implementation/audited SHA: `4c06863b26f9955de7ff608d7710ac29f75cb587`
- Changed implementation file: `README.md`
- Verified runtime: Coolify Postiz app has `FRONTEND_URL=https://postiz.bodiqo.com` and `THREADS_APP_ID=4642930025975524`; secret was not displayed. Postiz provider source constructs callback as `FRONTEND_URL + /integrations/social/threads`.
- Root cause: The exact URI was present in Meta Facebook Login for Business → Settings and Meta's validator accepted it, but Threads OAuth still returned `1349168`. Meta Threads API use case → Customize → Settings had a separate, blank `Redirect Callback URLs` field.
- Fix: Added only `https://postiz.bodiqo.com/integrations/social/threads` to that Threads API field. Meta showed “Changes saved”. No other app settings changed. No Postiz redeploy needed; runtime values were already correct.
- Validation: Visual verification of the saved callback and success toast. `git diff --check` passed. No OAuth consent accepted, no Threads connection retried, and no public content changed; founder is handling account authorization.
- Limitations: Connection success remains unverified until founder starts a fresh Threads connection in Postiz. LinkedIn and Reddit were untouched.
- Final branch/worktree state at implementation commit: `main`, pushed to `origin/main`; report commit follows.
