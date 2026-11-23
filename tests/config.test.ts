import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ApsError, createAps, normalizeApsHubId } from '../server/aps.ts';
import { createApp, loadConfig } from '../server/index.ts';

const HUB = '11111111-2222-4333-8444-555555555555';

test('APS hub configuration accepts bare and b.-prefixed UUIDs and trims pasted whitespace', () => {
  for (const value of [HUB, `b.${HUB}`, `  b.${HUB}\n`]) {
    assert.equal(normalizeApsHubId(value), HUB);
    const config = loadConfig({ APS_HUB_ID: value });
    assert.equal(config.hubId, HUB);
    const aps = createAps({ mode: 'live', hubId: value });
    assert.equal(aps.status().hub_id, HUB);
    assert.equal(aps.status().data_management_hub_id, `b.${HUB}`);
    assert.equal(aps.status().configured, false);
    assert.equal(aps.status().authenticated, false);
  }
  for (const value of [undefined, '', '  \n']) {
    assert.equal(normalizeApsHubId(value), '');
    assert.equal(loadConfig({ APS_HUB_ID: value }).hubId, '');
  }
});

test('invalid hub formats fail with a safe, actionable configuration message', () => {
  for (const value of ['b.', `b.b.${HUB}`, '../../private-value', 'not-a-hub', `https://example.com/hubs/b.${HUB}`, HUB.replaceAll('-', '')]) {
    for (const create of [() => loadConfig({ APS_HUB_ID: value }), () => createAps({ mode: 'live', hubId: value })]) {
      assert.throws(create, (error: unknown) => {
        assert.ok(error instanceof ApsError);
        assert.equal(error.status, 400);
        assert.match(error.message, /Invalid APS_HUB_ID/);
        assert.match(error.message, /\.env/);
        assert.match(error.message, /project-bearing Forma\/ACC data hub UUID/);
        assert.match(error.message, /b\.00000000-0000-0000-0000-000000000000/);
        assert.match(error.message, /docs\/DEVELOPMENT\.md#optional-aps-connection/);
        if (value !== 'b.') assert.equal(error.message.includes(value), false);
        return true;
      });
    }
  }
});

test('direct app configuration rejects an invalid hub before creating its data directory', t => {
  const directory = mkdtempSync(join(tmpdir(), 'forma-retrace config '));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const dataDir = join(directory, 'not-created');
  assert.throws(() => createApp({ ...loadConfig({ DATA_DIR: dataDir }), hubId: 'invalid-private-hub' }), /Invalid APS_HUB_ID/);
  assert.equal(existsSync(dataDir), false);
});

test('server startup reports malformed hub configuration without a stack trace or credential disclosure', t => {
  const directory = mkdtempSync(join(tmpdir(), 'forma-retrace startup '));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const dataDir = join(directory, 'not-created');
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('../server/index.ts', import.meta.url))], {
    shell: false,
    encoding: 'utf8',
    timeout: 10000,
    env: { ...process.env, APP_MODE: 'live', PORT: '0', DATA_DIR: dataDir, APS_HUB_ID: 'invalid-private-hub', APS_CLIENT_ID: 'private-test-client', APS_CLIENT_SECRET: 'private-test-secret', APS_CALLBACK_URL: 'http://localhost:8080/' },
  });
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.equal(result.signal, null);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /^Forma ReTrace could not start: Invalid APS_HUB_ID\./);
  assert.match(result.stderr, /docs\/DEVELOPMENT\.md#optional-aps-connection/);
  assert.doesNotMatch(result.stderr, /\bat (?:file:|createAps|loadConfig)|ApsError:|invalid-private-hub|private-test-client|private-test-secret/);
  assert.equal(existsSync(dataDir), false);
});
