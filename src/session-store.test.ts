import assert from 'node:assert/strict';
import { mkdtemp, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

import { SessionStore } from './session-store.js';

const session = {
  accessToken: 'access',
  accessTokenExpiresAt: 1,
  accountId: '1000001',
  refreshToken: 'refresh',
  refreshTokenExpiresAt: 2,
};

describe('SessionStore', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'fitdays-session-'));
  after(() =>
    rm(directory, {
      force: true,
      recursive: true,
    }),
  );

  it('does nothing without a file path', async () => {
    const store = new SessionStore();
    await store.save(session);
    assert.equal(await store.load(), null);
  });

  it('returns null when the file does not exist yet', async () => {
    assert.equal(await new SessionStore(join(directory, 'missing.json')).load(), null);
  });

  it('round-trips a session into a private file, creating the directory', async () => {
    const filePath = join(directory, 'nested', 'session.json');
    const store = new SessionStore(filePath);
    await store.save(session);
    assert.deepEqual(await store.load(), session);
    assert.equal((await stat(filePath)).mode & 0o777, 0o600);
  });

  it('ignores unreadable or malformed content', async () => {
    const corrupt = join(directory, 'corrupt.json');
    await writeFile(corrupt, '{not json');
    assert.equal(await new SessionStore(corrupt).load(), null);

    const wrongShape = join(directory, 'wrong.json');
    await writeFile(wrongShape, JSON.stringify({ token: 'x' }));
    assert.equal(await new SessionStore(wrongShape).load(), null);

    await writeFile(wrongShape, 'null');
    assert.equal(await new SessionStore(wrongShape).load(), null);
  });

  it('swallows write failures', async () => {
    const blocker = join(directory, 'file');
    await writeFile(blocker, '');
    await new SessionStore(join(blocker, 'session.json')).save(session);
  });
});
