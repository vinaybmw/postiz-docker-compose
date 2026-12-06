# Postiz Threads credential rollout and founder key handoff

**Date:** 2026-12-06 13:48 IST
**Starting SHA:** `061212d60746661af385bbdec4b8c4b13888cc00`
**Implementation SHA:** `9fc166cf7334234acca61ef0fd2f2c84274c032b`
**Production deployment:** Coolify deployment `wcl9yadptbqmqk7fyyk4nfpx`, source `4e15aa1`  
**Canonical branch:** `main` on `origin`  
**Scope:** Postiz social publishing only.

## Completed and independently verified

- Founder saved the Threads-specific App ID and matching secret in existing Coolify settings. The existing production app redeployed successfully; runtime page confirmed Postiz v2.26.1 loaded and its database was already in sync with the Prisma schema. Postiz Calendar loaded after startup.
- The Postiz sidebar still showed nine existing integrations: BODIQO Facebook, Instagram and YouTube; Muscle Manual Facebook, Instagram and YouTube; Deadvarnish Instagram Standalone and YouTube; and personal LinkedIn. No channel was reconnected.
- No Threads integration was present in the calendar when checked. Founder is accepting each Threads Tester invitation while authorizing profiles in Postiz. No public posts or messages were sent.
- Existing official Postiz CLI and Codex MCP configuration remain in place. Founder entered the existing key with the hidden-input helper. The CLI authenticated successfully; `integrations:list` returned nine enabled channels. MCP route was previously confirmed reachable, but its Codex process predates the updated user environment and still needs a Codex restart before MCP discovery is verified.
- Follow-up verification at 13:48 IST confirmed the user-scoped key was present and accepted by Postiz API. No key value is recorded here.
- LinkedIn Company Page and Reddit permissions remain external approvals, as documented in README. No Company Page publishing access was inferred from personal LinkedIn.

## Founder actions

1. Restart Codex so the configured MCP server inherits the saved `POSTIZ_API_KEY`, then verify MCP discovery.
2. Accept each profile's Threads Tester invite from its Threads Website permissions, then connect that profile in Postiz. If an invite has not been accepted, Meta returns tester error 1349245.

## Validation and limitations

- Coolify deployment reached **Success**. Build logs confirmed the existing LinkedIn patches were applied. Runtime logs showed PostgreSQL, Redis, and Temporal healthy; Postiz frontend ready; Prisma schema in sync; and the orchestrator health route mapped.
- Read-only browser verification confirmed Postiz Calendar and the nine existing channels.
- `git diff --check` passed for documentation. No tests were added or run. No content was published or edited.
- Threads authorization cannot be confirmed until founder accepts invites and completes OAuth. CLI authentication is verified; MCP discovery awaits Codex restart.
- Latest Reddit support email is an automated receipt confirmation from 2026-12-05; it requests no further information and says Reddit will respond if the request qualifies.
- This report records the Postiz deployment only; it does not change other infrastructure scope.
