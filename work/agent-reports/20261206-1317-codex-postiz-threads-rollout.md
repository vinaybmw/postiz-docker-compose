# Postiz Threads credential rollout and founder key handoff

**Date:** 2026-12-06 13:17 IST  
**Starting SHA:** `4e15aa14bbd4b0f6fe00ea0aa334cf085cc46f45`  
**Implementation SHA:** `c941e6805de491ed9ba693307fead3d276d2c33e`  
**Production deployment:** Coolify deployment `wcl9yadptbqmqk7fyyk4nfpx`, source `4e15aa1`  
**Canonical branch:** `main` on `origin`  
**Scope:** Postiz social publishing only.

## Completed and independently verified

- Founder saved the Threads-specific App ID and matching secret in existing Coolify settings. The existing production app redeployed successfully; runtime page confirmed Postiz v2.26.1 loaded and its database was already in sync with the Prisma schema. Postiz Calendar loaded after startup.
- The Postiz sidebar still showed nine existing integrations: BODIQO Facebook, Instagram and YouTube; Muscle Manual Facebook, Instagram and YouTube; Deadvarnish Instagram Standalone and YouTube; and personal LinkedIn. No channel was reconnected.
- No Threads integration was present in the calendar when checked. Founder is accepting each Threads Tester invitation while authorizing profiles in Postiz. No public posts or messages were sent.
- Existing official Postiz CLI and Codex MCP configuration remain in place. MCP route was previously confirmed reachable. The API key is still absent from the founder's user environment at this verification point, so authenticated CLI/MCP discovery and calls remain pending.
- LinkedIn Company Page and Reddit permissions remain external approvals, as documented in README. No Company Page publishing access was inferred from personal LinkedIn.

## Founder actions

1. In PowerShell, run:
   ```powershell
   cd "C:\Users\Vinay\Desktop\Work\Bodiqo\Tech\work\postiz-docker-compose"
   .\work\configure-postiz-api-key.ps1
   ```
2. Paste the existing Postiz key from Settings → Developers → Public API at the hidden prompt, then press Enter. Do not generate a new key or share it in chat.
3. In the same PowerShell window, run `postiz integrations:list`. Restart Codex so the MCP server inherits the saved `POSTIZ_API_KEY`.
4. Accept each profile's Threads Tester invite from its Threads Website permissions, then connect that profile in Postiz. If an invite has not been accepted, Meta returns tester error 1349245.

## Validation and limitations

- Coolify deployment reached **Success**. Build logs confirmed the existing LinkedIn patches were applied. Runtime logs showed PostgreSQL, Redis, and Temporal healthy; Postiz frontend ready; Prisma schema in sync; and the orchestrator health route mapped.
- Read-only browser verification confirmed Postiz Calendar and the nine existing channels.
- `git diff --check` passed for documentation. No tests were added or run. No content was published or edited.
- Threads authorization cannot be confirmed until founder accepts invites and completes OAuth; API key/MCP capabilities cannot be authenticated until the existing key is entered.
- This report records the Postiz deployment only; it does not change other infrastructure scope.
