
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

Configure OAuth values only in Coolify runtime settings, never in Git. Empty optional values leave unconfigured channels unavailable. Callbacks below are from v2.26.1 provider source. Provider permissions and app review requirements still apply.

| Channel | Redirect URI | Configuration |
|---|---|---|
| LinkedIn Personal | https://postiz.bodiqo.com/integrations/social/linkedin | LINKEDIN_CLIENT_ID / LINKEDIN_CLIENT_SECRET |
| LinkedIn Pages | https://postiz.bodiqo.com/integrations/social/linkedin-page | Dedicated Community Management app: LINKEDIN_PAGE_CLIENT_ID / LINKEDIN_PAGE_CLIENT_SECRET; organization permissions and product access required |
| Facebook Pages | https://postiz.bodiqo.com/integrations/social/facebook | FACEBOOK_APP_ID / FACEBOOK_APP_SECRET |
| Instagram (Facebook Business) | https://postiz.bodiqo.com/integrations/social/instagram | Same Facebook credentials |
| Instagram (Standalone) | https://postiz.bodiqo.com/integrations/social/instagram-standalone | INSTAGRAM_APP_ID / INSTAGRAM_APP_SECRET |
| Threads | https://postiz.bodiqo.com/integrations/social/threads | THREADS_APP_ID / THREADS_APP_SECRET |
| YouTube | https://postiz.bodiqo.com/integrations/social/youtube | YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET |
| Reddit | https://postiz.bodiqo.com/integrations/social/reddit | REDDIT_CLIENT_ID / REDDIT_CLIENT_SECRET |

### Threads app setup

Configure `THREADS_APP_ID` and `THREADS_APP_SECRET` as a matching pair for the Meta app that contains the Threads API use case, requested permissions, and tester roles. A tester invite accepted on another Meta app does not authorize this app; a mismatched app ID can still produce error `1349245`. Instagram Tester is a separate role and does not authorize Threads OAuth. For development-mode testing, add each Threads profile as a **Threads Tester** in App roles and accept its invite from that profile’s Threads **Website permissions** (`https://www.threads.com/settings/account`). Then authorize the app through Postiz OAuth. See [Meta Threads API setup](https://developers.facebook.com/documentation/threads/get-started).

## Instagram account types and API access

- **Facebook Login:** supports Instagram professional accounts linked to a Facebook Page. Configured scopes cover profile/media access, publishing, comment moderation, insights, and Direct messages; the Meta app also needs the corresponding Page access.
- **Instagram Login (Standalone):** supports professional Business and Creator accounts without a linked Facebook Page. Its separate Instagram app is configured for `instagram_business_basic`, `instagram_business_content_publish`, `instagram_business_manage_comments`, `instagram_business_manage_insights`, and `instagram_business_manage_messages`.
- **Personal consumer accounts:** Meta's publishing APIs do not support them. Switch account to Creator or Business to connect through either professional-account path.
- **Review status:** Meta lists the Standalone scopes as Ready for testing. Production access for accounts outside app roles requires Meta advanced access/review. Configured OAuth scopes do not by themselves mean Postiz implements a DM inbox, comment moderation UI, or webhook handling; verify each Postiz feature before relying on it.

LinkedIn Pages use a separate Community Management app from LinkedIn Personal. Page OAuth uses its own client variables and organization scopes; Personal-only Share scopes stay on the existing Personal app. Community Management product approval is required. Verify real authorization, drafts, media settings and publishing before claiming completion.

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

Postiz public API exposes settings and attachment updates, but not an edit endpoint for published post text or a documented post-publish cover/thumbnail editor. Existing public content was not modified during capability verification.
