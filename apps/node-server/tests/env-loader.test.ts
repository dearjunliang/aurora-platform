import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import { loadNodeEnvironment } from '../src/env.js';

describe('Node environment file loading', () => {
  it('prefers app-local .env, uses root as fallback, and preserves process env', () => {
    const dir = mkdtempSync(join(tmpdir(), 'aurora-env-'));
    const localFile = join(dir, 'local.env');
    const rootFile = join(dir, 'root.env');
    writeFileSync(localFile, 'AURORA_TEST_ORDER=local\nAURORA_TEST_LOCAL=yes\n');
    writeFileSync(
      rootFile,
      'AURORA_TEST_ORDER=root\nAURORA_TEST_ROOT=yes\nAURORA_TEST_BLOCKED=root\n',
    );
    process.env.AURORA_TEST_ORDER = 'process';
    process.env.AURORA_TEST_BLOCKED = 'process';

    try {
      loadNodeEnvironment([localFile, rootFile]);
      assert.equal(process.env.AURORA_TEST_ORDER, 'process');
      assert.equal(process.env.AURORA_TEST_LOCAL, 'yes');
      assert.equal(process.env.AURORA_TEST_ROOT, 'yes');
      assert.equal(process.env.AURORA_TEST_BLOCKED, 'process');
    } finally {
      delete process.env.AURORA_TEST_ORDER;
      delete process.env.AURORA_TEST_LOCAL;
      delete process.env.AURORA_TEST_ROOT;
      delete process.env.AURORA_TEST_BLOCKED;
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('ignores missing files and surfaces non-missing read errors', () => {
    assert.doesNotThrow(() => loadNodeEnvironment(['/definitely-missing/.env']));
    assert.throws(
      () => loadNodeEnvironment([fileURLToPath(new URL('..', import.meta.url))]),
      /should be a valid string|EISDIR|illegal operation/,
    );
  });
});
