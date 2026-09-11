'use strict';
// Container healthcheck: healthy only if the backend answers directly on :3000,
// through nginx on :5000/api, and the frontend answers through nginx.
// Unauthenticated public API calls return 401; any status < 500 means alive.
const http = require('http');

const checks = [
  { port: 3000, path: '/public/v1/integrations' },
  { port: 5000, path: '/api/public/v1/integrations' },
  { port: 5000, path: '/auth/login' },
];

function probe({ port, path }) {
  return new Promise((resolve) => {
    const req = http.get({ host: '127.0.0.1', port, path, timeout: 4000 }, (res) => {
      res.resume();
      resolve({ port, path, ok: res.statusCode < 500, status: res.statusCode });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', (e) => resolve({ port, path, ok: false, status: e.message }));
  });
}

(async () => {
  for (const check of checks) {
    const r = await probe(check);
    if (!r.ok) {
      console.error('unhealthy: 127.0.0.1:' + r.port + r.path + ' -> ' + r.status);
      process.exit(1);
    }
  }
  process.exit(0);
})();
