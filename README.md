
## Watch the Tutorial for docker-compose install:
[https://m.youtube.com/watch?v=A6CjAmJOWvA&t=5s](https://m.youtube.com/watch?v=A6CjAmJOWvA&t=5s)

## Warning
If you are upgrading from Postiz old version, please make sure you update your docker compose, you can read more here:
https://docs.postiz.com/installation/migration

### Configuration uses environment variables

The docker containers for Postiz are entirely configured with environment variables.

- **Option A** - environment variables in your `docker-compose.yml` file
- **Option B** - environment variables in a `postiz.env` file mounted in `/config` for the Postiz container only
- **Option C** - environment variables in a `.env` file next to your `docker-compose.yml` file (not recommended).

... or a mixture of the above options!

There is a [configuration reference](https://docs.postiz.com/configuration/reference) page with a list
of configuration settings.

Setup:
```
git clone https://github.com/gitroomhq/postiz-docker-compose
```

Then run:
```
docker compose up
```

Wait for it to load:

Open your website on https://localhost:4007


## BODIQO production deployment

Canonical deployment source: this repository, branch `main`. Reuse existing Coolify application and named volumes. Target is pinned v2.26.1 with existing boot wrapper, healthcheck and personal LinkedIn compatibility patch. Before deploying, verify patch against actual image, check upstream boot compatibility, retain current image and validated database recovery dump, and preserve existing JWT and OAuth secrets. Do not create a new application or regenerate secrets. Build must pass before replacing the running instance. Schema changes may require database recovery; image rollback alone is not sufficient.

Coolify adds a shared network to Compose services. Temporal auto-setup can bind and advertise the wrong interface when its hostname has multiple container-network IPs. Pin the Temporal network to `172.30.0.0/24`, reserve `172.30.0.2` for Temporal outside the dynamic `172.30.0.128/25` pool, bind on all interfaces, and point Postiz plus Temporal health checks and tools at the reserved address.

Configure OAuth values only in Coolify runtime settings, never in Git. Empty optional values leave unconfigured channels unavailable. Callbacks below are from v2.26.1 provider source. Provider permissions and app review requirements still apply.

| Channel | Redirect URI | Configuration |
|---|---|---|
| LinkedIn Personal | https://postiz.bodiqo.com/integrations/social/linkedin | LINKEDIN_CLIENT_ID / LINKEDIN_CLIENT_SECRET |
| LinkedIn Pages | https://postiz.bodiqo.com/integrations/social/linkedin-page | Dedicated Community Management app: LINKEDIN_PAGE_CLIENT_ID / LINKEDIN_PAGE_CLIENT_SECRET; basic-profile and organization scopes required |
| Facebook Pages | https://postiz.bodiqo.com/integrations/social/facebook | FACEBOOK_APP_ID / FACEBOOK_APP_SECRET |
| Instagram (Facebook Business) | https://postiz.bodiqo.com/integrations/social/instagram | Same Facebook credentials |
| Instagram (Standalone) | https://postiz.bodiqo.com/integrations/social/instagram-standalone | INSTAGRAM_APP_ID / INSTAGRAM_APP_SECRET |
| Threads | https://postiz.bodiqo.com/integrations/social/threads | THREADS_APP_ID / THREADS_APP_SECRET |
| YouTube | https://postiz.bodiqo.com/integrations/social/youtube | YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET |
| Reddit | https://postiz.bodiqo.com/integrations/social/reddit | REDDIT_CLIENT_ID / REDDIT_CLIENT_SECRET |

### Threads app setup

`THREADS_APP_ID` and `THREADS_APP_SECRET` must be the **Threads App ID** and its matching **Threads app secret**, not the parent Meta App ID and App Secret. Meta explicitly documents that Threads API implementations use this separate pair. The Postiz provider uses these values as the OAuth `client_id` and token-exchange secret. For the current `Postiz Standalone` Meta app (`980590060876142`), Meta Basic Settings shows Threads App ID `4642930025975524`; copy the value from that Threads-specific field and its adjacent Threads app secret into Coolify. Never put either secret in Git, shell history, or chat.

A tester invite accepted on another Meta app does not authorize this app; a mismatched Threads App ID can still produce error `1349245`. Instagram Tester is a separate role and does not authorize Threads OAuth. Add each Threads profile as a **Threads Tester** in App roles and accept its invite from that profile’s Threads **Website permissions** (`https://www.threads.com/settings/website_permissions`). Then authorize the profile through Postiz OAuth. See [Meta Threads API setup](https://developers.facebook.com/documentation/threads/get-started).

**Current status (2026-12-12):** the user confirmed Threads connections succeeded after correcting the secret and redeploying; the Threads task is closed. BODIQO and Muscle Manual LinkedIn Pages are now connected. The earlier callback failure below is historical. Do not follow its old instruction to change credentials or redeploy.

Historical callback diagnosis: Meta authorization returned to Postiz; the callback page returned HTTP 200, then Postiz’s `social-connect/threads` request returned HTTP 409. Meta token exchange returned OAuth error 101, `Invalid client_secret`. The configured secret did not match the active Threads App ID at that attempt. No token was issued, so granted scopes could not be confirmed. Upstream v2.26.1 logs raw Meta response bodies; never export or paste raw callback logs. No Postiz code patch was required after the user corrected the runtime setting.

## Instagram account types and API access

- **Facebook Login:** supports Instagram professional accounts linked to a Facebook Page. Configured scopes cover profile/media access, publishing, comment moderation, insights, and Direct messages; the Meta app also needs the corresponding Page access.
- **Instagram Login (Standalone):** supports professional Business and Creator accounts without a linked Facebook Page. Its separate Instagram app is configured for `instagram_business_basic`, `instagram_business_content_publish`, `instagram_business_manage_comments`, `instagram_business_manage_insights`, and `instagram_business_manage_messages`.
- **Personal consumer accounts:** Meta's publishing APIs do not support them. Switch account to Creator or Business to connect through either professional-account path.
- **Review status:** Meta lists the Standalone scopes as Ready for testing. Production access for accounts outside app roles requires Meta advanced access/review. Configured OAuth scopes do not by themselves mean Postiz implements a DM inbox, comment moderation UI, or webhook handling; verify each Postiz feature before relying on it.

LinkedIn Pages use a separate Community Management app from LinkedIn Personal. Page OAuth uses its own client variables and organization scopes; Personal-only Share scopes stay on the existing Personal app. LinkedIn's Community Management API Development Tier can authorize organization scopes for testing. Page OAuth uses the basic-profile endpoint; the app's Community Management product cannot be combined with LinkedIn OpenID Connect. On 2026-12-12, Postiz OAuth connected the BODIQO and Muscle Manual LinkedIn Pages. Draft creation and publishing were not tested. Development Tier remains in place; no upgrade was required for these Page connections.

## Current social connections and approvals

The latest authenticated integration inventory (2026-12-12) returned 13 enabled channels:

- **BODIQO:** Facebook Page, Instagram (`bodiqo.health`, Facebook Login), YouTube (`@bodiqo`), Threads (`bodiqo.health`), LinkedIn Page (`Bodiqo`).
- **Muscle Manual:** Facebook Page, Instagram (`musclemanualmagazine`, Facebook Login), YouTube, LinkedIn Page (`Muscle Manual Magazine`).
- **Deadvarnish:** Instagram Standalone (`Dead Varnish | Living Art`), YouTube (`@deadvarnish`), Threads (`deadvarnish`).
- **Personal LinkedIn:** connected as `Vinay Bhambwani`.

These integrations remain connected. No additional Instagram Standalone connection is outstanding: BODIQO and Muscle Manual are already connected through Facebook Login, and Deadvarnish Standalone is connected. Do not reconnect working channels. Resolve integration IDs at runtime with `postiz integrations:list`; IDs are not stable documentation values.

Post-deployment MCP verification on 2026-12-12 returned all 13 channels above. Coolify deployment `f8e6d3f` completed with healthy Postiz and Temporal containers. Temporal now binds on all interfaces, advertises its reserved `172.30.0.2` address, and uses a dynamic IP range that excludes that reservation.

On 2026-12-12 LinkedIn showed **Community Management API — Development Tier** for the dedicated Page Publisher app, with a **Request upgrade** option. LinkedIn blocked adding OpenID Connect because the existing Community Management product must be the app's only product. The repo overlay requests `r_basicprofile` plus organization scopes and reads member identity through `/v2/me`; this patch is deployed and both Company Pages are connected. Standard-tier upgrade remains optional unless LinkedIn denies a Page admin's Development Tier access.

Reddit emailed the BODIQO support address on 2026-12-05 confirming receipt of the Data API access request and stating it will be reviewed if it meets eligibility criteria. No approval decision or Reddit integration is present. Defer until Reddit responds.

## Official CLI and MCP publishing access

The official Postiz CLI package `postiz@2.1.0` is installed globally on the founder’s Windows account. `POSTIZ_API_URL` is set in that user environment to `https://postiz.bodiqo.com/api`. On 2026-12-06, the founder entered the existing key through `work/configure-postiz-api-key.ps1`; the official CLI authenticated successfully and `postiz integrations:list` returned nine enabled channels. The self-hosted MCP endpoint is `https://postiz.bodiqo.com/api/mcp`; a read-only unauthenticated request previously confirmed that the route is reachable.

Codex has the official streamable-HTTP MCP server configured at that endpoint with `POSTIZ_API_KEY` as its bearer-token environment variable. The API key is not stored in the Codex config. Restart Codex so its MCP process inherits the updated user environment, then verify MCP tool discovery. Do not generate or share a replacement key.

The [official CLI](https://docs.postiz.com/cli/introduction) supports channel discovery, provider settings schemas, media upload, drafts, scheduling, analytics, and JSON output. `postiz upload <file>` accepts one file per call; batch uploads mean repeating that command. A post can carry multiple uploaded media URLs with `-m`, and captions use `-c`. Use `postiz integrations:settings <id>` to obtain each channel’s settings schema before setting provider-specific options. The CLI’s `posts:create` requires an ISO-8601 `-s` date even for `-t draft`.

Reusable agent workflow:

See [reusable publishing instructions](work/POSTIZ_PUBLISHING_AGENT.md).

1. Run `postiz integrations:list` and map each returned integration ID to its provider, profile, and brand. Do not guess or hard-code IDs.
2. Upload each media file using `postiz upload <path>` and capture its returned `path`; repeat once per file. Wait for media processing before using adjusted media.
3. Ask for caption, brand, destination, and intended time. Read `postiz integrations:settings <id>` for platform limits and settings. Create a draft first with `postiz posts:create -c "<caption>" -m "<media-url>" -i "<integration-id>" -s "<intended-time-ISO8601>" -t draft`.
4. Review the draft in Postiz. Schedule only after approval using the same command with `-t schedule` and the approved UTC time. Immediate publishing requires separate explicit approval; never use a public test post.
5. Read channel or post results with `postiz analytics:platform <integration-id> -d 7` or `postiz analytics:post <post-id>` where the provider supplies metrics.

The [official MCP](https://docs.postiz.com/mcp/introduction) documents integration discovery/schema, media, draft/schedule/publish, and analytics tools. The Postiz API key is valid. `codex mcp get postiz` confirms the streamable-HTTP server is enabled at `/api/mcp` with `POSTIZ_API_KEY` as its bearer-token environment variable. MCP discovery is active in the current Codex session; live integration discovery, Facebook/Instagram/Instagram Standalone/YouTube/LinkedIn schemas, and Instagram analytics reads succeeded. MCP cannot read/reply to comments or manage DMs. The official CLI currently exposes one-file upload and has no `media:status` command in `postiz@2.1.0`; use Postiz’s media library/UI to confirm processing if needed. On 2026-12-06, two synthetic QA image uploads returned ready status. The CLI created DRAFT items for BODIQO Facebook and Instagram with a labeled test caption and hashtags; a settings update on the Instagram draft persisted and it remained DRAFT. A 7-day Instagram analytics read succeeded. No post was scheduled or published; the clearly labeled test draft remains in Postiz for review.

## v2.26.1 publishing and API capability boundaries

Provider behavior below was checked against the official Postiz `v2.26.1` tag. OAuth scopes and provider methods describe code support; they do not prove account approval, consent, or successful publication.

| Capability | Provider behavior | Boundary |
|---|---|---|
| Channel discovery | `GET /public/v1/integrations` returns integration ID, provider, profile, and customer/group mapping. | No integration inventory is embedded in Git; callers must query with their own API key. |
| Media, drafts, and schedules | Public API supports media upload/list/status, draft creation, post creation with a schedule time, and post status changes. | Public API uses one schedule time per request. Existing deployment UI upload/draft persistence was verified; no public post was used for validation. |
| Analytics | API has channel and post analytics reads. Providers expose analytics only where implemented. | A route does not guarantee that a connected account has metrics available. |
| Instagram Reels and Trial Reels | Shared Facebook Login and Standalone providers support the Trial Reel setting for one MP4 video; shared provider sends `trial_params`. Reel cover can be chosen at publish using a cover URL or thumbnail timestamp. | Instagram account must be eligible for Trial Reels. Meta may reject unsupported accounts or account limits. |
| YouTube thumbnails | YouTube provider calls `thumbnails.set` after the video upload finishes. | Custom thumbnails require a phone-verified YouTube channel. Postiz public API has no published-post content-edit endpoint for invoking a thumbnail change on existing content. |
| LinkedIn documents/carousels | Provider supports PDF document posts and image carousels; image carousel content can be converted to a PDF. | Company Page publishing still requires organization-level LinkedIn product access and authorization. |
| Comments and messaging | Facebook and Instagram providers define automation actions for comment replies and private replies/DMs to commenters. | These are automation actions, not a general inbox. Public API exposes no comment or messaging endpoints; granted Meta scopes alone do not create inbox functionality. |
| Threads | Provider supports publishing, replies, and insights. | No Threads inbox/DM endpoint is exposed by the public API. |

Official MCP/API can update settings and attachments on unpublished posts; the CLI has no edit command, and no API/MCP caption editor was found. Edit draft captions in the Postiz dashboard. Published posts have no supported Postiz text, Reel-cover, or thumbnail edit route. Instagram Reel covers can be selected when publishing, but the inspected browser editor for an existing Reel exposed no cover control. YouTube Studio exposes a Thumbnail control for an existing published video; this native browser path can update it, while Postiz’s public API has no existing-post thumbnail action. No existing content was modified.
