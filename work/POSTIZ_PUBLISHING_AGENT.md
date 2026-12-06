# Postiz publishing agent instructions

Use the official Postiz CLI or configured MCP only. Load POSTIZ_API_KEY from the user environment; never print, paste, or commit keys, OAuth secrets, tokens, or authorization codes.

1. Discover current destinations with postiz integrations:list. Match each account to its brand and platform from the returned profile. IDs change; never hard-code them.
2. Confirm the selected accounts, source folder, caption, hashtags, timezone, and requested publish time with the user. Do not invent claims or reuse another brand’s content.
3. Upload each approved asset with postiz upload <file>, collect returned media paths, and wait for each upload to report ready. Use the returned paths in posts; do not upload videos from the Tech workspace or duplicate Creative Asset Vault videos.
4. Read postiz integrations:settings <id> for every destination. Follow caption limits and required fields. For Instagram, set the supported post type and is_trial_reel only when requested and the selected account is eligible; attach a Reel cover as an uploaded thumbnail URL or frame timestamp. For YouTube, set title, visibility/type, tags, and thumbnail URL for the new upload when requested.
5. Prepare a clearly labeled draft with postiz posts:create -c "<caption>" -m "<media-url-1>,<media-url-2>" -i "<id-1>,<id-2>" -s "<ISO-8601 UTC time>" -t draft. Use one draft per account if provider settings differ. Verify state=DRAFT with postiz posts:list; never create a scheduled post for a test. The CLI has no edit command. Official MCP/API can update settings and attachments on unpublished drafts; edit captions in the Postiz dashboard.
6. Schedule only after explicit approval of exact content, destination accounts, and UTC time. Publish immediately only after separate explicit approval. Never send a public test post or modify existing published content without a direct request and a supported provider/API operation.
7. Retrieve metrics with postiz analytics:platform <id> -d <days> or postiz analytics:post <post-id>. Report unavailable provider metrics plainly; do not infer them.

The CLI uploads one file per call; batch upload by repeating the command. Drafts require an ISO-8601 date even when -t draft is used. Postiz has no API endpoint for editing text or changing covers/thumbnails on already published posts. Check current CLI help and provider settings before each task.
