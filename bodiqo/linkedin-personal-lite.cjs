'use strict';
// Build-time patch for the compiled Postiz image.
// Personal LinkedIn provider ("linkedin") only:
//   - scopes -> openid profile w_member_social (self-serve products only)
//   - profile lookup /v2/me (needs r_basicprofile) -> /v2/userinfo (OIDC)
// LinkedIn Page provider ("linkedin-page") lives in linkedin.page.provider.js,
// overrides scopes/authenticate/refreshToken itself, and is left untouched.
// Fails the image build if the expected code is not found.
const fs = require('fs');
const path = require('path');

const ROOT = process.argv[2] || '/app';
const MARKER = '/* bodiqo-linkedin-personal-lite */';
const SKIP_DIRS = new Set(['node_modules', '.next', '.git', '.pnpm-store']);

const SCOPES_RE =
  /((?:this\.)?scopes\s*=\s*)\[\s*(['"])openid\2,\s*\2profile\2,\s*\2w_member_social\2,\s*\2r_basicprofile\2,\s*\2rw_organization_admin\2,\s*\2w_organization_social\2,\s*\2r_organization_social\2,?\s*\]/g;
const ME_RE = /(['"])https:\/\/api\.linkedin\.com\/v2\/me\1/g;

function findProviders(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) findProviders(path.join(dir, entry.name), out);
    } else if (entry.name === 'linkedin.provider.js') {
      const full = path.join(dir, entry.name);
      if (full.split(path.sep).join('/').includes('integrations/social/')) out.push(full);
    }
  }
  return out;
}

const files = findProviders(ROOT);
if (!files.length) {
  console.error('[linkedin-personal-lite] no compiled linkedin.provider.js found under ' + ROOT);
  process.exit(1);
}

let patchedBackend = false;
for (const file of files) {
  let src = fs.readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file);
  if (src.includes(MARKER)) {
    console.log('[linkedin-personal-lite] already patched: ' + rel);
    if (rel.split(path.sep).join('/').includes('apps/backend/')) patchedBackend = true;
    continue;
  }

  const scopeHits = (src.match(SCOPES_RE) || []).length;
  if (scopeHits !== 1) {
    console.error('[linkedin-personal-lite] expected 1 scopes array in ' + rel + ', found ' + scopeHits);
    process.exit(1);
  }
  src = src.replace(SCOPES_RE, "$1['openid', 'profile', 'w_member_social']");

  const meHits = (src.match(ME_RE) || []).length;
  src = src.replace(ME_RE, "'https://api.linkedin.com/v2/userinfo'");

  fs.writeFileSync(file, MARKER + '\n' + src);
  console.log('[linkedin-personal-lite] patched ' + rel + ' (scopes=1, v2/me->userinfo=' + meHits + ')');
  if (rel.split(path.sep).join('/').includes('apps/backend/')) patchedBackend = true;
}

if (!patchedBackend) {
  console.error('[linkedin-personal-lite] backend copy of linkedin.provider.js was not patched; files: ' + files.join(', '));
  process.exit(1);
}
