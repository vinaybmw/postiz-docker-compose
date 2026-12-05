# Postiz Instagram and LinkedIn Page OAuth setup

- Starting SHA: `2efc9b8964ab0b479dcbe2412fbecfd6e80dc04c`
- Implementation SHA: `549ea0f6e8dc621817430e748d6061f87fba4980`
- Branch: canonical `main`; implementation commit pushed to `origin/main`.
- Changed files: `Dockerfile.postiz`, `docker-compose.yaml`, `README.md`, `bodiqo/linkedin-page-app.cjs`.
- Validation: `node --check bodiqo/linkedin-page-app.cjs`; synthetic backend/orchestrator fixture verified isolated Page client variables, organization scopes, OIDC profile endpoint, and idempotent patch; `git diff --check` passed.
- Meta configuration: Instagram Standalone app has Business/Creator scopes for basic access, publishing, comments, insights, and messages. Facebook Login app also has Instagram messaging permission; existing publishing/comment/insights and Page permissions remain configured.
- Coolify: Instagram Standalone app ID and secret were saved to the existing Postiz variables. Changes await application/redeployment. Existing Coolify Git Source still displayed upstream `srmnikhil/postiz-docker-compose`; switch to this canonical fork before deploying.
- Limits: Meta displays Standalone scopes as Ready for testing. Production use beyond app roles requires advanced access/app review. Personal consumer Instagram accounts are not eligible for Meta publishing APIs; Business and Creator are supported. DM and comment scopes do not prove Postiz has inbox/moderation UI or webhook support.
- No Docker build, deployment, public post, existing-content mutation, or database change was performed for this patch.
- Final branch state at implementation push: `main` clean and equal to `origin/main` at `549ea0f6e8dc621817430e748d6061f87fba4980`.
