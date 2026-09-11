'use strict';
// BODIQO boot wrapper for Postiz (PID 1).
// 1. Waits until Postgres, Redis and Temporal (namespace reachable) are ready.
// 2. Starts the stock Postiz stack (nginx + pm2: backend, frontend, orchestrator).
// 3. Watchdog: if backend :3000 or frontend :4200 stop answering, exit non-zero
//    so Docker's restart policy recreates the process tree. PM2 alone reports
//    "online" when the backend caught a boot error and never bound :3000.
const net = require('net');
const http = require('http');
const { spawn, spawnSync } = require('child_process');

const env = process.env;
const num = (value, fallback) => {
  const n = Number(value);
  return value !== undefined && value !== '' && Number.isFinite(n) ? n : fallback;
};

const TEMPORAL_ADDRESS = env.TEMPORAL_ADDRESS || 'temporal:7233';
const TEMPORAL_NAMESPACE = env.TEMPORAL_NAMESPACE || 'default';
const WAIT_TIMEOUT_MS = num(env.BOOT_WAIT_TIMEOUT_SEC, 600) * 1000;
const SETTLE_MS = num(env.BOOT_SETTLE_SEC, 10) * 1000;
const WATCHDOG_ENABLED = env.WATCHDOG_ENABLED !== 'false';
const GRACE_MS = num(env.WATCHDOG_GRACE_SEC, 480) * 1000;
const INTERVAL_MS = num(env.WATCHDOG_INTERVAL_SEC, 20) * 1000;
const MAX_FAILS = num(env.WATCHDOG_MAX_FAILS, 6);

const log = (msg) => console.log('[bodiqo-boot] ' + new Date().toISOString() + ' ' + msg);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function hostPort(address, defaultPort) {
  const idx = address.lastIndexOf(':');
  if (idx === -1) return { host: address, port: defaultPort };
  return { host: address.slice(0, idx), port: Number(address.slice(idx + 1)) };
}

function fromUrl(url, defaultPort) {
  try {
    const u = new URL(url);
    return { host: u.hostname, port: Number(u.port) || defaultPort };
  } catch {
    return null;
  }
}

function tcpOpen({ host, port }, timeoutMs = 3000) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    const done = (ok) => {
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs, () => done(false));
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
  });
}

let temporalClient = null;
try {
  temporalClient = require('/app/node_modules/@temporalio/client');
} catch {
  log('@temporalio/client not resolvable, falling back to TCP check for Temporal');
}

async function temporalReady() {
  const target = hostPort(TEMPORAL_ADDRESS, 7233);
  if (!(await tcpOpen(target))) return false;
  if (!temporalClient) return true;
  let connection;
  try {
    connection = await temporalClient.Connection.connect({
      address: TEMPORAL_ADDRESS,
      connectTimeout: 5000,
      ...(env.TEMPORAL_TLS === 'true' ? { tls: true } : {}),
      ...(env.TEMPORAL_API_KEY ? { apiKey: env.TEMPORAL_API_KEY } : {}),
    });
    await Promise.race([
      connection.workflowService.describeNamespace({ namespace: TEMPORAL_NAMESPACE }),
      sleep(8000).then(() => {
        throw new Error('describeNamespace timeout');
      }),
    ]);
    return true;
  } catch (e) {
    log('Temporal not ready: ' + (e && e.message ? e.message : e));
    return false;
  } finally {
    if (connection) await connection.close().catch(() => {});
  }
}

async function waitForDependencies() {
  const checks = [];
  const db = env.DATABASE_URL && fromUrl(env.DATABASE_URL, 5432);
  if (db) checks.push({ name: 'postgres ' + db.host + ':' + db.port, run: () => tcpOpen(db) });
  const redis = env.REDIS_URL && fromUrl(env.REDIS_URL, 6379);
  if (redis) checks.push({ name: 'redis ' + redis.host + ':' + redis.port, run: () => tcpOpen(redis) });
  checks.push({ name: 'temporal ' + TEMPORAL_ADDRESS + ' ns=' + TEMPORAL_NAMESPACE, run: temporalReady });

  const deadline = Date.now() + WAIT_TIMEOUT_MS;
  for (const check of checks) {
    let attempt = 0;
    while (!(await check.run())) {
      attempt += 1;
      if (Date.now() > deadline) {
        log('TIMEOUT waiting for ' + check.name + '; exiting so Docker restarts the container');
        process.exit(1);
      }
      if (attempt % 10 === 1) log('waiting for ' + check.name + ' ...');
      await sleep(3000);
    }
    log('ready: ' + check.name);
  }
  if (SETTLE_MS > 0) await sleep(SETTLE_MS);
}

function httpAlive(port, path, timeoutMs = 5000) {
  return new Promise((resolve) => {
    const req = http.get({ host: '127.0.0.1', port, path, timeout: timeoutMs }, (res) => {
      res.resume();
      resolve(res.statusCode < 500);
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', () => resolve(false));
  });
}

async function main() {
  await waitForDependencies();

  log('starting Postiz: nginx && pnpm run pm2');
  const child = spawn('sh', ['-c', 'nginx && pnpm run pm2'], { stdio: 'inherit', cwd: '/app' });

  let stopping = false;
  const shutdown = (signal) => {
    if (stopping) return;
    stopping = true;
    log('received ' + signal + ', stopping pm2 + nginx');
    spawnSync('pm2', ['kill'], { stdio: 'inherit', timeout: 7000 });
    spawnSync('nginx', ['-s', 'quit'], { stdio: 'inherit', timeout: 2000 });
    process.exit(0);
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  child.on('exit', (code, signal) => {
    if (stopping) return;
    log('Postiz process tree exited (code=' + code + ', signal=' + signal + '); exiting');
    process.exit(code || 1);
  });

  if (!WATCHDOG_ENABLED) return;

  const startedAt = Date.now();
  let everHealthy = false;
  let fails = 0;
  setInterval(async () => {
    if (stopping) return;
    const [backend, frontend] = await Promise.all([
      httpAlive(3000, '/public/v1/integrations'),
      httpAlive(4200, '/auth/login'),
    ]);
    if (backend && frontend) {
      if (!everHealthy) log('backend :3000 and frontend :4200 are answering; watchdog armed');
      everHealthy = true;
      fails = 0;
      return;
    }
    if (!everHealthy && Date.now() - startedAt < GRACE_MS) return;
    fails += 1;
    log('watchdog check failed (' + fails + '/' + MAX_FAILS + ') backend=' + backend + ' frontend=' + frontend);
    if (fails >= MAX_FAILS) {
      log('watchdog: Postiz unhealthy, exiting so Docker restarts the container');
      process.exit(1);
    }
  }, INTERVAL_MS);
}

main().catch((e) => {
  log('fatal: ' + (e && e.stack ? e.stack : e));
  process.exit(1);
});
