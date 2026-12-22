import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const drizzleDir = fileURLToPath(new URL('../drizzle', import.meta.url));
const journal = JSON.parse(readFileSync(`${drizzleDir}/meta/_journal.json`, 'utf8')) as {
  entries: Array<{ tag: string; breakpoints: boolean }>;
};

describe('Drizzle migration files', () => {
  it('registers every migration file in the journal', () => {
    assert.ok(journal.entries.length > 0);
    for (const entry of journal.entries) {
      assert.doesNotThrow(() => readFileSync(`${drizzleDir}/${entry.tag}.sql`, 'utf8'));
    }
  });

  it('splits every migration into single-statement breakpoint chunks', () => {
    for (const entry of journal.entries) {
      assert.equal(entry.breakpoints, true, `${entry.tag} must enable breakpoints`);
      const source = readFileSync(`${drizzleDir}/${entry.tag}.sql`, 'utf8');
      const chunks = source
        .split('--> statement-breakpoint')
        .map((chunk) => chunk.trim())
        .filter(Boolean);
      assert.ok(chunks.length > 1, `${entry.tag} needs statement breakpoints`);
      for (const [index, chunk] of chunks.entries()) {
        assert.ok(chunk.endsWith(';'), `${entry.tag} chunk ${index + 1} must end with a semicolon`);
        assert.equal(
          (chunk.match(/;/g) ?? []).length,
          1,
          `${entry.tag} chunk ${index + 1} contains multiple statements`,
        );
      }
    }
  });
});
