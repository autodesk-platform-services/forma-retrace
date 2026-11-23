import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import http, { type IncomingHttpHeaders } from 'node:http';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAnonymousDemoServer } from '../scripts/anonymous-demo.ts';
import { loadDemoSeed } from '../scripts/demo-setup.ts';

type Result = { status: number; headers: IncomingHttpHeaders; body: Buffer; json: () => any };
const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const spoofedIdentity = { Cookie: 'recap_local=forged; aps_session=forged; role=admin', Authorization: 'Bearer forged', 'X-User-Role': 'admin', 'X-CSRF-Token': 'forged' };

function request(port: number, path: string, options: { method?: string; headers?: Record<string, string>; body?: string } = {}): Promise<Result> {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path, method: options.method ?? 'GET', headers: { Host: `localhost:${port}`, ...(options.body === undefined ? {} : { 'Content-Length': String(Buffer.byteLength(options.body)) }), ...options.headers } }, response => {
      const chunks: Buffer[] = [];
      response.on('data', chunk => chunks.push(Buffer.from(chunk)));
      response.on('end', () => { const body = Buffer.concat(chunks); resolve({ status: response.statusCode ?? 0, headers: response.headers, body, json: () => JSON.parse(body.toString()) }); });
    });
    req.on('error', reject);
    req.setTimeout(10000, () => req.destroy(new Error('Anonymous demo request timed out.')));
    req.end(options.body);
  });
}

async function serving(t: TestContext) {
  const app = createAnonymousDemoServer();
  t.after(() => app.close());
  app.server.listen(0, '127.0.0.1');
  await once(app.server, 'listening');
  const address = app.server.address();
  assert.ok(address && typeof address !== 'string');
  return { request: (path: string, options?: Parameters<typeof request>[2]) => request(address.port, path, options), port: address.port };
}

test('anonymous demo exposes only labeled fixed synthetic workspaces and saved identities without visitor sessions', async t => {
  const app = await serving(t);
  const first = await app.request('/api/bootstrap', { headers: { Origin: `http://localhost:${app.port}` } });
  assert.equal(first.status, 200);
  assert.equal(first.headers['set-cookie'], undefined);
  const base = first.json();
  assert.equal(base.mode, 'fixture');
  assert.equal(base.user.id, 'fixture-reviewer');
  assert.equal(base.csrfToken, '');
  assert.deepEqual(base.deployment, { kind: 'public_demo', read_only: true, label: 'Public synthetic demo', persistence: 'fixed_snapshot' });
  const forged = await app.request('/api/bootstrap', { headers: spoofedIdentity });
  assert.equal(forged.status, 200);
  assert.equal(forged.headers['set-cookie'], undefined);
  assert.deepEqual(forged.json(), base);
  const review = await app.request('/api/v2/fixture/bootstrap');
  assert.equal(review.status, 200);
  assert.equal(review.json().workspace, 'fixture');
  assert.equal(review.json().finding_revisions.length, 4);
  assert.equal(review.json().tasks.length, 1);
  assert.equal(review.json().deployment.read_only, true);
  const queue = await app.request('/api/v3/fixture/bootstrap');
  assert.equal(queue.status, 200);
  assert.equal(queue.json().workspace, 'fixture');
  assert.equal(queue.json().deployment.read_only, true);
  const models = await app.request('/api/model-data/fixture/bootstrap');
  assert.equal(models.status, 200);
  assert.equal(models.json().deployment.read_only, true);
  assert.equal(models.json().datasets.length, 1);
  assert.equal(models.json().datasets[0].data_mode, 'synthetic');
  assert.equal(models.json().datasets[0].element_count, 6);
  const integration = await app.request('/api/integration/status', { headers: spoofedIdentity });
  assert.equal(integration.status, 200);
  assert.equal(integration.json().configured, false);
  assert.equal(integration.json().authenticated, false);
  assert.equal(integration.json().read_only, true);
});

test('anonymous demo retains all original packet bytes and synthetic media from the published source seed', async t => {
  const app = await serving(t), bundle = loadDemoSeed();
  const expected = [...bundle.tables.legacy.exports, ...bundle.tables.review.review_exports];
  const original = (await app.request('/api/bootstrap')).json();
  const review = (await app.request('/api/v2/fixture/bootstrap')).json();
  const packets = [...original.exports, ...review.exports];
  assert.equal(packets.length, 4);
  for (const packet of packets) {
    const stored = expected.find(row => row.id === packet.id);
    assert.ok(stored, packet.id);
    const report = await app.request(packet.html_url + '?inline=1');
    assert.equal(report.status, 200);
    assert.deepEqual(report.body, Buffer.from(stored.report_html));
    const manifest = await app.request(packet.manifest_url);
    assert.equal(manifest.status, 200);
    assert.deepEqual(manifest.json(), JSON.parse(stored.manifest_json));
    assert.equal(report.headers['set-cookie'], undefined);
  }
  const capture = review.captures[0];
  const media = await app.request(capture.media_url), display = await app.request(capture.display_url);
  assert.equal(media.status, 200);
  assert.equal(display.status, 200);
  assert.equal(media.headers['content-type'], 'image/svg+xml');
  assert.equal(display.headers['content-type'], 'image/png');
  assert.equal(display.body.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(display.headers['x-source-sha256'], hash(media.body));
});

test('anonymous demo rejects every mutation method and forged identities cannot unlock private or live access', async t => {
  const app = await serving(t);
  const before = (await app.request('/api/v2/fixture/bootstrap')).json();
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'TRACE']) {
    for (const path of ['/api/assessments', '/api/exports', '/api/v2/fixture/findings', '/api/v2/fixture/photos', '/api/v3/fixture/scope/items', '/api/model-data/fixture/profiles', '/auth/logout']) {
      const result = await app.request(path, { method, headers: { ...spoofedIdentity, 'Content-Type': 'application/json', Origin: `http://localhost:${app.port}` }, body: 'not JSON' });
      assert.equal(result.status, 405, `${method} ${path}`);
      assert.match(result.json().error, /read-only/);
      assert.equal(result.headers['set-cookie'], undefined);
    }
  }
  for (const path of ['/api/v2/local/bootstrap', '/api/v3/local/bootstrap', '/api/model-data/local/bootstrap', '/api/v2/local/media/private-photo']) {
    assert.equal((await app.request(path, { headers: spoofedIdentity })).status, 409, path);
  }
  for (const path of ['/auth/login', '/auth/logout', '/api/aps/projects', '/api/model-source/projects', '/?code=forged&state=forged']) {
    assert.equal((await app.request(path, { headers: spoofedIdentity })).status, 403, path);
  }
  assert.deepEqual((await app.request('/api/v2/fixture/bootstrap')).json(), before);
});

test('anonymous local demo accepts only its actual loopback host and origin without trusting forwarded headers', async t => {
  const app = await serving(t);
  for (const hostname of ['localhost', '127.0.0.1']) {
    const host = `${hostname}:${app.port}`;
    assert.equal((await app.request('/api/bootstrap', { headers: { Host: host, Origin: `http://${host}` } })).status, 200);
  }
  for (const headers of [
    { Host: 'attacker.example' },
    { Host: `attacker.example`, 'X-Forwarded-Host': `localhost:${app.port}`, 'X-Forwarded-Proto': 'http' },
    { Host: `localhost:${app.port + 1}` },
    { Host: `localhost:${app.port}.attacker.example` },
    { Origin: 'https://attacker.example' },
    { Origin: `https://localhost:${app.port}` },
    { Origin: `http://localhost:${app.port + 1}` },
    { 'Sec-Fetch-Site': 'cross-site' },
  ] as Record<string, string>[]) {
    assert.equal((await app.request('/api/bootstrap', { headers })).status, 403, JSON.stringify(headers));
  }
  for (const path of ['/.env', '/.git/config', '/data/local-review.sqlite']) assert.equal((await app.request(path)).status, 404, path);
});

test('anonymous demo CLI ignores live credentials, data directories and a cwd .env while shutting down cleanly', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'forma-retrace demo cli '));
  const privateDirectory = join(directory, 'private data'), marker = 'private-sentinel-must-not-appear';
  mkdirSync(privateDirectory);
  writeFileSync(join(privateDirectory, 'sentinel.txt'), marker);
  writeFileSync(join(directory, '.env'), `APP_MODE=live\nAPS_CLIENT_ID=private-file-client\nAPS_CLIENT_SECRET=private-file-secret\nAPS_HUB_ID=invalid-file-hub\nDATA_DIR=${privateDirectory}\n`);
  const env: NodeJS.ProcessEnv = { ...process.env, PORT: '0', APP_MODE: 'live', APS_CLIENT_ID: 'private-env-client', APS_CLIENT_SECRET: 'private-env-secret', APS_HUB_ID: 'invalid-env-hub', APS_CALLBACK_URL: 'http://untrusted.example/', DATA_DIR: privateDirectory };
  delete env.NODE_TEST_CONTEXT;
  const child = spawn(process.execPath, [fileURLToPath(new URL('../scripts/anonymous-demo.ts', import.meta.url))], { cwd: directory, env, shell: false, stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '', stderr = '';
  child.stdout.on('data', chunk => { stdout += chunk.toString(); });
  child.stderr.on('data', chunk => { stderr += chunk.toString(); });
  const exited = once(child, 'exit');
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM');
    const timer = setTimeout(() => child.kill('SIGKILL'), 5000);
    try { await exited; } finally { clearTimeout(timer); rmSync(directory, { recursive: true, force: true }); }
  });
  const port = await new Promise<number>((resolve, reject) => {
    const timer = setTimeout(() => { cleanup(); reject(new Error(`Anonymous demo did not announce a listening URL: ${stderr}`)); }, 10000);
    const check = () => { const match = stdout.match(/http:\/\/localhost:(\d+)/); if (match) { cleanup(); resolve(Number(match[1])); } };
    const fail = () => { cleanup(); reject(new Error(`Anonymous demo exited before listening: ${stderr}`)); };
    function cleanup() { clearTimeout(timer); child.stdout.off('data', check); child.off('exit', fail); child.off('error', reject); }
    child.stdout.on('data', check); child.once('exit', fail); child.once('error', reject); check();
  });
  assert.ok(port > 0);
  const bootstrap = await request(port, '/api/bootstrap');
  assert.equal(bootstrap.status, 200);
  assert.equal(bootstrap.json().mode, 'fixture');
  assert.equal(bootstrap.json().deployment.read_only, true);
  assert.equal(bootstrap.headers['set-cookie'], undefined);
  const integration = await request(port, '/api/integration/status');
  assert.equal(integration.json().configured, false);
  assert.equal(integration.json().authenticated, false);
  assert.equal((await request(port, '/auth/login')).status, 403);
  assert.equal((await request(port, '/api/exports', { method: 'POST', body: '{}' })).status, 405);
  assert.deepEqual(readdirSync(privateDirectory), ['sentinel.txt']);
  assert.equal(readFileSync(join(privateDirectory, 'sentinel.txt'), 'utf8'), marker);
  assert.doesNotMatch(bootstrap.body.toString() + integration.body.toString() + stdout + stderr, /private-(?:env|file)-(?:client|secret)|invalid-(?:env|file)-hub|private-sentinel-must-not-appear/);
  child.kill('SIGTERM');
  const [code, signal] = await exited;
  assert.equal(code, 0);
  assert.equal(signal, null);
});
