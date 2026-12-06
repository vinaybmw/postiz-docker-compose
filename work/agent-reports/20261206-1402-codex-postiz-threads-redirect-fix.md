# Postiz Threads OAuth Redirect Fix

- Starting SHA: `481603f892a1bea67eae24ff70dc120cca76492b`
- Implementation/audited SHA: `659dd544872ace70440aaf08898731e9b943d919`
- Changed implementation file: `README.md`
- Verification: In Meta for Postiz Standalone, Client OAuth and Web OAuth remained enabled; HTTPS enforcement and strict redirect matching remained enabled. Added only `https://postiz.bodiqo.com/integrations/social/threads` to Valid OAuth Redirect URIs. Meta Redirect URI Validator confirmed the exact URI is valid for this app. `git diff --check` passed. No public posts or existing content changed.
- Limitations: OAuth connection itself was not retried, so account connection success remains unverified. Founder should restart the Threads connection from Postiz and authorize each invited profile. No LinkedIn or Reddit settings were opened or changed.
- Deployment: No deployment required; this change updates Meta OAuth settings and documentation only.
- Final branch/worktree state at implementation commit: `main`, pushed to `origin/main`; report commit follows.
