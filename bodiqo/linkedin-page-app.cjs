'use strict';
// Keep LinkedIn Page OAuth isolated from the existing Personal LinkedIn app.
// The Community Management API app owns organization scopes; use OIDC profile
// lookup and avoid Personal-only Share scopes and retired r_basicprofile.
const fs = require('fs');
const path = require('path');

const ROOT = process.argv[2] || '/app';
const MARKER = '/* bodiqo-linkedin-page-app */';
const SKIP_DIRS = new Set(['node_modules', '.next', '.git', '.pnpm-store']);
const REQUIRED_SCOPES = [
  'openid',
  'profile',
  'rw_organization_admin',
  'w_organization_social',
  'r_organization_social',
];

function findProviders(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) findProviders(full, out);
    } else if (
      entry.name === 'linkedin.page.provider.js' &&
      full.split(path.sep).join('/').includes('integrations/social/')
    ) {
      out.push(full);
    }
  }
  return out;
}

const files = findProviders(ROOT);
const backend = files.filter((file) =>
  path.relative(ROOT, file).split(path.sep).join('/').includes('apps/backend/'),
);
const orchestrator = files.filter((file) =>
  path.relative(ROOT, file).split(path.sep).join('/').includes('apps/orchestrator/'),
);

if (backend.length !== 1 || orchestrator.length !== 1) {
  console.error(
    `[linkedin-page-app] expected one backend and one orchestrator provider; found ${backend.length}/${orchestrator.length}`,
  );
  process.exit(1);
}

for (const file of files) {
  let src = fs.readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file);
  if (src.includes(MARKER)) {
    console.log('[linkedin-page-app] already patched: ' + rel);
    continue;
  }

  const idRe = /process\.env\.LINKEDIN_CLIENT_ID/g;
  const secretRe = /process\.env\.LINKEDIN_CLIENT_SECRET/g;
  const idHits = (src.match(idRe) || []).length;
  const secretHits = (src.match(secretRe) || []).length;
  if (idHits < 3 || secretHits < 2) {
    console.error(`[linkedin-page-app] unexpected client credential references in ${rel}: ${idHits}/${secretHits}`);
    process.exit(1);
  }

  const scopesRe = /this\.scopes\s*=\s*\[([\s\S]*?)\];/g;
  const scopeMatches = [...src.matchAll(scopesRe)];
  if (scopeMatches.length !== 1) {
    console.error(`[linkedin-page-app] expected one scopes array in ${rel}, found ${scopeMatches.length}`);
    process.exit(1);
  }
  const currentScopes = [...scopeMatches[0][1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
  const hasExpectedScopes = REQUIRED_SCOPES.every((scope) => currentScopes.includes(scope));
  if (
    !hasExpectedScopes ||
    !currentScopes.includes('r_basicprofile') ||
    !currentScopes.includes('w_member_social')
  ) {
    console.error(`[linkedin-page-app] unexpected upstream scopes in ${rel}: ${currentScopes.join(',')}`);
    process.exit(1);
  }

  src = src.replace(idRe, 'process.env.LINKEDIN_PAGE_CLIENT_ID');
  src = src.replace(secretRe, 'process.env.LINKEDIN_PAGE_CLIENT_SECRET');
  src = src.replace(scopesRe, `this.scopes = ${JSON.stringify(REQUIRED_SCOPES)};`);
  const legacyProfileHits = (src.match(/https:\/\/api\.linkedin\.com\/v2\/me/g) || []).length;
  src = src.replace(/(['"])https:\/\/api\.linkedin\.com\/v2\/me\1/g, "'https://api.linkedin.com/v2/userinfo'");
  if (legacyProfileHits && src.includes('https://api.linkedin.com/v2/me')) {
    console.error(`[linkedin-page-app] could not remove legacy profile endpoint in ${rel}`);
    process.exit(1);
  }
  fs.writeFileSync(file, MARKER + '\n' + src);
  console.log('[linkedin-page-app] patched ' + rel);
}

console.log('[linkedin-page-app] backend and orchestrator ready');
