import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { FitDaysSession, FitDaysSnapshot } from './fitdays.js';

import { buildServer } from './server.js';
import { accountUser, bodyComposition, snapshot, weightRecord } from './testing/fixtures.js';

interface Connection {
  call: (name: string, args?: Record<string, unknown>) => Promise<unknown>;
  client: Client;
  forced: boolean[];
}

const connect = async (data: FitDaysSnapshot): Promise<Connection> => {
  const forced: boolean[] = [];
  const session = {
    getSnapshot: (force = false) => {
      forced.push(force);

      return Promise.resolve(data);
    },
  } as unknown as FitDaysSession;
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await buildServer(session).connect(serverTransport);
  const client = new Client({
    name: 'test',
    version: '1.0.0',
  });
  await client.connect(clientTransport);
  const call = async (name: string, args: Record<string, unknown> = {}): Promise<unknown> => {
    const result = await client.callTool({
      arguments: args,
      name,
    });
    const [content] = result.content as { text: string }[];
    assert.ok(content);

    return JSON.parse(content.text);
  };

  return {
    call,
    client,
    forced,
  };
};

const weights = [
  weightRecord({
    accountUserId: 'a',
    dataAt: 100,
    recordId: 'a-old',
  }),
  weightRecord({
    accountUserId: 'b',
    bodyCompositionInfo: bodyComposition(),
    dataAt: 300,
    recordId: 'b-new',
  }),
  weightRecord({
    accountUserId: 'a',
    dataAt: 200,
    recordId: 'a-new',
  }),
];

describe('buildServer', () => {
  it('registers the five tools', async () => {
    const { client } = await connect(snapshot());
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name).toSorted(), [
      'get_latest_weight',
      'get_weight_history',
      'list_devices',
      'list_users',
      'refresh_sync',
    ]);
  });

  it('lists users and devices', async () => {
    const { call } = await connect(
      snapshot({
        users: [
          accountUser(),
          accountUser({
            accountUserId: '2000002',
            isAdmin: 0,
          }),
        ],
      }),
    );
    const users = (await call('list_users')) as { account_user_id: string; is_active: boolean }[];
    assert.deepEqual(
      users.map((user) => [user.account_user_id, user.is_active]),
      [
        ['2000001', true],
        ['2000002', false],
      ],
    );
    const devices = (await call('list_devices')) as { device_id: string }[];
    assert.equal(devices[0]?.device_id, '300');
  });

  it('filters, sorts and limits the weight history', async () => {
    const { call } = await connect(snapshot({ weights }));
    const ids = async (args: Record<string, unknown>): Promise<string[]> =>
      ((await call('get_weight_history', args)) as { record_id: string }[]).map(
        (record) => record.record_id,
      );

    assert.deepEqual(await ids({}), ['b-new', 'a-new', 'a-old']);
    assert.deepEqual(await ids({ account_user_id: 'a' }), ['a-new', 'a-old']);
    assert.deepEqual(
      await ids({
        since: 150,
        until: 250,
      }),
      ['a-new'],
    );
    assert.deepEqual(await ids({ limit: 1 }), ['b-new']);
  });

  it('returns the latest weight, per profile or null', async () => {
    const { call } = await connect(snapshot({ weights }));
    const latest = (await call('get_latest_weight')) as {
      body_composition: { body_type: string };
      record_id: string;
    };
    assert.equal(latest.record_id, 'b-new');
    assert.equal(latest.body_composition.body_type, 'Balanced');
    assert.equal(
      ((await call('get_latest_weight', { account_user_id: 'a' })) as { record_id: string })
        .record_id,
      'a-new',
    );
    assert.equal(await call('get_latest_weight', { account_user_id: 'nobody' }), null);
  });

  it('forces a refresh and reports counts', async () => {
    const { call, forced } = await connect(snapshot({ weights }));
    assert.deepEqual(await call('refresh_sync'), {
      devices: 1,
      height_records: 1,
      users: 1,
      weight_records: 3,
    });
    assert.deepEqual(forced, [true]);
  });
});
