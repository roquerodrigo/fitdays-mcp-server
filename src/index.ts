#!/usr/bin/env node
import type { Region } from 'fitdays-api';

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { FitDaysClient } from 'fitdays-api';

import { FitDaysSession } from './fitdays.js';
import { buildServer } from './server.js';
import { SessionStore } from './session-store.js';

const main = async (): Promise<void> => {
  const email = process.env.FITDAYS_EMAIL;
  const password = process.env.FITDAYS_PASSWORD;
  const region = (process.env.FITDAYS_REGION ?? 'us') as Region;

  if (!email || !password) {
    console.error('FITDAYS_EMAIL and FITDAYS_PASSWORD must be set in the environment.');
    process.exit(1);
  }

  const sessionFile = process.env.FITDAYS_SESSION_FILE;
  const store = new SessionStore(sessionFile === '' ? undefined : sessionFile);
  const client = new FitDaysClient({
    onSessionChange: (session) => {
      void store.save(session);
    },
    region,
  });
  const server = buildServer(new FitDaysSession(email, password, client, store));
  const transport = new StdioServerTransport();
  await server.connect(transport);
};

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
