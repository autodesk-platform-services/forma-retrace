import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { constants } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = fileURLToPath(new URL('../', import.meta.url));
const TEST_DIRECTORY = join(PROJECT_ROOT, 'tests');

/** Match the existing top-level test suite without depending on shell glob expansion. */
export function discoverTestFiles(directory = TEST_DIRECTORY): string[] {
  let entries;
  try { entries = readdirSync(directory, { withFileTypes: true }); }
  catch { throw new Error(`Cannot read test directory: ${directory}`); }
  const files = entries.filter(entry => entry.isFile() && entry.name.endsWith('.test.ts'))
    .map(entry => resolve(directory, entry.name)).sort();
  if (!files.length) throw new Error(`No *.test.ts files found in ${directory}.`);
  return files;
}

/** A terminated or unstartable child must never report a successful test run. */
export function testExitCode(result: Pick<SpawnSyncReturns<Buffer>, 'status' | 'signal' | 'error'>): number {
  if (result.error) throw new Error(`Could not start the Node.js test runner: ${result.error.message}`);
  if (result.status !== null) return result.status;
  if (result.signal) return 128 + (constants.signals[result.signal] ?? 1);
  return 1;
}

export function runTests(args: string[] = [], directory = TEST_DIRECTORY): number {
  const files = discoverTestFiles(directory);
  // Options precede explicit absolute paths, so npm test -- --test-name-pattern=... works.
  const result = spawnSync(process.execPath, ['--test', ...args, ...files], {
    cwd: PROJECT_ROOT, stdio: 'inherit', shell: false,
  });
  return testExitCode(result);
}

if (import.meta.main) {
  try { process.exitCode = runTests(process.argv.slice(2)); }
  catch (error) {
    process.stderr.write(`Test runner: ${error instanceof Error ? error.message : 'Unable to run tests.'}\n`);
    process.exitCode = 1;
  }
}
