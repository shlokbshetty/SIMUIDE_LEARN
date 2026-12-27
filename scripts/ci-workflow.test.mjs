import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORKFLOW_PATH = path.join(ROOT, '.github', 'workflows', 'ci.yml');

test('GitHub Actions CI workflow exists and covers all required verification checks', () => {
  assert.ok(fs.existsSync(WORKFLOW_PATH), '.github/workflows/ci.yml must exist');
  const yaml = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  for (const snippet of [
    'push:',
    'pull_request:',
    'npm ci',
    'npm ci --prefix server',
    'tsc -b --noEmit',
    'npm run lint',
    'npm test',
    'npm test --prefix server',
    'curriculum/scripts/*.test.mjs',
    'scripts/*.test.mjs',
    'npm run validate:lessons',
    'npm run build',
    'playwright test',
  ]) {
    assert.ok(yaml.includes(snippet), `ci.yml is missing expected step: ${snippet}`);
  }
});
