import type { FitDaysClient, Session } from 'fitdays-api';

import { FitDaysApiError, REFRESH_TOKEN_INVALID_CODE } from 'fitdays-api';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FitDaysSession } from './fitdays.js';
import { SessionStore } from './session-store.js';
import {
  accountInfo,
  accountUser,
  device,
  heightRecord,
  weightRecord,
} from './testing/fixtures.js';

const session = (refreshToken: string): Session => ({
  accessToken: `access-${refreshToken}`,
  accessTokenExpiresAt: 1,
  accountId: '1000001',
  refreshToken,
  refreshTokenExpiresAt: 2,
});

interface FakeClient {
  calls: string[];
  client: FakeFitDaysClient;
  typedClient: FitDaysClient;
}

interface FakeFitDaysClient {
  getAccountInfo: () => Promise<unknown>;
  listAccountUsers: () => Promise<unknown>;
  listAllHeightRecords: () => Promise<unknown>;
  listAllWeightRecords: (opts: { includeBodyComposition?: boolean }) => Promise<unknown>;
  listDevices: () => Promise<unknown>;
  login: () => Promise<Session>;
  session: null | Session;
}

const fakeClient = (options: { failUntilSession?: string } = {}): FakeClient => {
  const calls: string[] = [];
  const guard = async <T>(name: string, value: T): Promise<T> => {
    calls.push(name);
    await Promise.resolve();
    if (options.failUntilSession && client.session?.refreshToken !== options.failUntilSession) {
      throw new FitDaysApiError(REFRESH_TOKEN_INVALID_CODE, null, 'RefreshToken 无效或过期');
    }

    return value;
  };
  const client: FakeFitDaysClient = {
    getAccountInfo: () => guard('getAccountInfo', accountInfo()),
    listAccountUsers: () => guard('listAccountUsers', [accountUser()]),
    listAllHeightRecords: () => guard('listAllHeightRecords', [heightRecord()]),
    listAllWeightRecords: (opts: { includeBodyComposition?: boolean }) => {
      assert.equal(opts.includeBodyComposition, true);

      return guard('listAllWeightRecords', [weightRecord()]);
    },
    listDevices: () => guard('listDevices', [device()]),
    login: () => {
      calls.push('login');
      const loggedIn = session('logged-in');
      client.session = loggedIn;

      return Promise.resolve(loggedIn);
    },
    session: null,
  };

  return {
    calls,
    client,
    typedClient: client as unknown as FitDaysClient,
  };
};

const fakeStore = (stored: null | Session): SessionStore => {
  const store = new SessionStore();
  store.load = () => Promise.resolve(stored);

  return store;
};

describe('FitDaysSession', () => {
  it('reuses the stored session instead of logging in', async () => {
    const { calls, client, typedClient } = fakeClient();
    const snapshot = await new FitDaysSession(
      'a@b.com',
      'pw',
      typedClient,
      fakeStore(session('stored')),
    ).getSnapshot();

    assert.equal(client.session?.refreshToken, 'stored');
    assert.ok(!calls.includes('login'));
    assert.deepEqual(calls, [
      'getAccountInfo',
      'listAccountUsers',
      'listDevices',
      'listAllHeightRecords',
      'listAllWeightRecords',
    ]);
    assert.equal(snapshot.weights.length, 1);
    assert.equal(snapshot.account.accountId, '1000001');
  });

  it('logs in when there is no stored session', async () => {
    const { calls, typedClient } = fakeClient();
    await new FitDaysSession('a@b.com', 'pw', typedClient, fakeStore(null)).getSnapshot();
    assert.equal(calls[0], 'login');
  });

  it('serves the cache until forced, and shares one fetch between concurrent calls', async () => {
    const { calls, typedClient } = fakeClient();
    const fitdays = new FitDaysSession('a@b.com', 'pw', typedClient, fakeStore(session('stored')));

    const [first, second] = await Promise.all([fitdays.getSnapshot(), fitdays.getSnapshot()]);
    assert.equal(first, second);
    assert.equal(await fitdays.getSnapshot(), first);
    assert.equal(calls.length, 5);

    assert.notEqual(await fitdays.getSnapshot(true), first);
    assert.equal(calls.length, 10);
  });

  it('adopts tokens another process rotated into the store', async () => {
    const { calls, client, typedClient } = fakeClient({ failUntilSession: 'rotated' });
    client.session = session('stale');
    await new FitDaysSession(
      'a@b.com',
      'pw',
      typedClient,
      fakeStore(session('rotated')),
    ).getSnapshot();

    assert.equal(client.session.refreshToken, 'rotated');
    assert.ok(!calls.includes('login'));
  });

  it('logs in again when the stored session was rejected too', async () => {
    const { calls, client, typedClient } = fakeClient({ failUntilSession: 'logged-in' });
    await new FitDaysSession(
      'a@b.com',
      'pw',
      typedClient,
      fakeStore(session('stale')),
    ).getSnapshot();

    assert.equal(client.session?.refreshToken, 'logged-in');
    assert.equal(calls.filter((call) => call === 'login').length, 1);
  });

  it('propagates other errors and allows a later retry', async () => {
    const { client, typedClient } = fakeClient();
    const original = client.getAccountInfo;
    client.getAccountInfo = () => Promise.reject(new FitDaysApiError(10307, null, 'API 不存在'));
    const fitdays = new FitDaysSession('a@b.com', 'pw', typedClient, fakeStore(session('stored')));

    await assert.rejects(() => fitdays.getSnapshot(), /API 不存在/);
    client.getAccountInfo = original;
    assert.equal((await fitdays.getSnapshot()).users.length, 1);
  });
});
