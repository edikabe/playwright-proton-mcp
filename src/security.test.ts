import test from 'node:test';
import assert from 'node:assert/strict';
import { extractSecrets } from './secrets.js';

test('extracts resolved secret aliases and removes their environment variables', () => {
  const env = { PW_SECRET_TEAMS_USERNAME: 'fake-user', OTHER_VALUE: 'unchanged' };
  assert.deepEqual(extractSecrets(env), { TEAMS_USERNAME: 'fake-user' });
  assert.equal(env.PW_SECRET_TEAMS_USERNAME, undefined);
  assert.equal(env.OTHER_VALUE, 'unchanged');
});

test('fails closed on missing or unresolved Proton Pass references', () => {
  assert.throws(() => extractSecrets({ PW_SECRET_EMPTY: '' }), /Unresolved secret: PW_SECRET_EMPTY/);
  assert.throws(() => extractSecrets({ PW_SECRET_PASSWORD: 'pass://fake/item' }), /Unresolved secret: PW_SECRET_PASSWORD/);
});
