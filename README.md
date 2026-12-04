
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
| LinkedIn Pages | https://postiz.bodiqo.com/integrations/social/linkedin-page | Same LinkedIn credentials; organization permissions required |
| Facebook Pages | https://postiz.bodiqo.com/integrations/social/facebook | FACEBOOK_APP_ID / FACEBOOK_APP_SECRET |
| Instagram (Facebook Business) | https://postiz.bodiqo.com/integrations/social/instagram | Same Facebook credentials |
| Instagram (Standalone) | https://postiz.bodiqo.com/integrations/social/instagram-standalone | INSTAGRAM_APP_ID / INSTAGRAM_APP_SECRET |
| Threads | https://postiz.bodiqo.com/integrations/social/threads | THREADS_APP_ID / THREADS_APP_SECRET |
| YouTube | https://postiz.bodiqo.com/integrations/social/youtube | YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET |
| Reddit | https://postiz.bodiqo.com/integrations/social/reddit | REDDIT_CLIENT_ID / REDDIT_CLIENT_SECRET |

This change prepares configuration only. Verify real authorization, drafts, media settings and publishing before claiming completion.
