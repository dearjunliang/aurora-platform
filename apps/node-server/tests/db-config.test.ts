import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { requireNodeDbUrl } from '../src/db/config.js';

const VALID_URL = 'mysql://aurora:demo_pass@127.0.0.1:3306/aurora';

describe('Node MySQL connection URL', () => {
  it('accepts a standard mysql:// URL with user, host and database', () => {
    assert.equal(requireNodeDbUrl(VALID_URL), VALID_URL);
    assert.equal(requireNodeDbUrl(`  ${VALID_URL}  `), VALID_URL);
  });

  it('rejects a missing variable with an actionable example', () => {
    assert.throws(() => requireNodeDbUrl(undefined), /NODE_DB_URL.*mysql:\/\//);
    assert.throws(() => requireNodeDbUrl('   '), /NODE_DB_URL/);
  });

  it('rejects JDBC and malformed URLs without echoing credentials', () => {
    const sensitive = 'DoNotPrint_123';
    const jdbc = `jdbc:mysql://admin:${sensitive}@localhost:3306/aurora_dev`;
    assert.throws(
      () => requireNodeDbUrl(jdbc),
      (error: unknown) =>
        error instanceof Error &&
        /mysql:\/\//.test(error.message) &&
        /jdbc:mysql:\/\//.test(error.message) &&
        !error.message.includes(sensitive),
    );
    assert.throws(
      () => requireNodeDbUrl(`mysql://admin:${sensitive}@localhost:3306`),
      /缺少数据库名/,
    );
    assert.throws(() => requireNodeDbUrl('not a url'), /格式不合法/);
  });

  it('rejects URLs that would fall back to the operating-system user', () => {
    assert.throws(() => requireNodeDbUrl('mysql://localhost:3306/aurora_dev'), /缺少数据库用户名/);
  });
});
