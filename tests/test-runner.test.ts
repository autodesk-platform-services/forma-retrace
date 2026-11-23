import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { discoverTestFiles, testExitCode } from '../scripts/test.ts';

function fixture(t: { after: (cleanup: () => void) => void }) {
  const directory = mkdtempSync(join(tmpdir(), 'forma-retrace-runner-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const project = join(directory, 'project with spaces'), tests = join(project, 'tests');
  const scripts = join(project, 'scripts'), elsewhere = join(directory, 'unrelated working directory');
  for (const path of [tests, scripts, elsewhere]) mkdirSync(path, { recursive: true });
  writeFileSync(join(project, 'package.json'), '{"type":"module"}\n');
  const script = join(scripts, 'test.ts');
  copyFileSync(fileURLToPath(new URL('../scripts/test.ts', import.meta.url)), script);
  const env = { ...process.env };
  // These subprocesses exercise only their tiny fixture suite, outside the enclosing runner context.
  delete env.NODE_TEST_CONTEXT;
  const run = (...args: string[]) => spawnSync(process.execPath, [script, ...args], {
    cwd: elsewhere, env, shell: false, encoding: 'utf8', timeout: 15_000,
  });
  return { tests, run };
}

test('test discovery is explicit, stable and restricted to regular top-level TypeScript tests', t => {
  const { tests } = fixture(t);
  for (const file of ['z.test.ts', 'a test.test.ts', 'notes.md', 'helper.ts']) writeFileSync(join(tests, file), '');
  mkdirSync(join(tests, 'directory.test.ts'));
  assert.deepEqual(discoverTestFiles(tests), [join(tests, 'a test.test.ts'), join(tests, 'z.test.ts')]);
});

test('the test command runs from another working directory and keeps spaced paths and filter arguments intact', t => {
  const { tests, run } = fixture(t);
  writeFileSync(join(tests, 'spaced file.test.ts'), `import test from 'node:test';
import assert from 'node:assert/strict';
test('selected spaced name', () => assert.ok(true));
test('must be filtered out', () => assert.fail('Deliberate unselected failure'));
`);
  const result = run('--test-reporter=tap', '--test-name-pattern', 'selected spaced name');
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /selected spaced name/);
  assert.doesNotMatch(result.stdout + result.stderr, /Deliberate unselected failure/);
});

test('test failures and invalid Node test options retain nonzero command exits', t => {
  const { tests, run } = fixture(t);
  writeFileSync(join(tests, 'fails.test.ts'), "import test from 'node:test'; test('Deliberate failure', () => { throw new Error('fixture failure'); });\n");
  const failure = run('--test-reporter=tap');
  assert.equal(failure.error, undefined);
  assert.equal(failure.status, 1);
  assert.match(failure.stdout + failure.stderr, /fixture failure/);
  const invalidOption = run('--not-a-valid-node-test-option');
  assert.equal(invalidOption.error, undefined);
  assert.ok(invalidOption.status !== null && invalidOption.status !== 0);
  assert.match(invalidOption.stderr, /bad option/);
});

test('empty or unavailable test directories fail clearly instead of succeeding without tests', t => {
  const { tests, run } = fixture(t);
  const empty = run();
  assert.equal(empty.status, 1);
  assert.match(empty.stderr, /No \*\.test\.ts files found/);
  rmSync(tests, { recursive: true });
  const missing = run();
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Cannot read test directory/);
});

test('interrupted, unstartable and indeterminate runner processes cannot become successful exits', () => {
  assert.equal(testExitCode({ status: 23, signal: null }), 23);
  assert.notEqual(testExitCode({ status: null, signal: 'SIGTERM' }), 0);
  assert.equal(testExitCode({ status: null, signal: null }), 1);
  assert.throws(() => testExitCode({ status: null, signal: null, error: new Error('start failed') }), /Could not start.*start failed/);
});
