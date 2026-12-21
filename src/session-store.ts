import type { Session } from 'fitdays-api';

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

/**
 * Keeps the FitDays session on disk so restarts and the per-client processes
 * spawned by the HTTP gateway reuse one login: FitDays allows a single
 * session per account, and every new login signs the phone app out.
 */
export class SessionStore {
  constructor(private readonly filePath?: string) {}

  load = async (): Promise<null | Session> => {
    if (!this.filePath) {
      return null;
    }
    try {
      const parsed: unknown = JSON.parse(await readFile(this.filePath, 'utf8'));

      return isSession(parsed) ? parsed : null;
    } catch (error) {
      if (!isMissingFile(error)) {
        console.error(`[warn] Failed to read the stored FitDays session: ${String(error)}`);
      }

      return null;
    }
  };

  save = async (session: Session): Promise<void> => {
    if (!this.filePath) {
      return;
    }
    try {
      await mkdir(dirname(this.filePath), { recursive: true });
      await writeFile(this.filePath, JSON.stringify(session), { mode: 0o600 });
    } catch (error) {
      console.error(`[warn] Failed to store the FitDays session: ${String(error)}`);
    }
  };
}

const isMissingFile = (error: unknown): boolean =>
  error instanceof Error && 'code' in error && error.code === 'ENOENT';

const isSession = (value: unknown): value is Session =>
  typeof value === 'object' &&
  value !== null &&
  'accessToken' in value &&
  typeof value.accessToken === 'string' &&
  'refreshToken' in value &&
  typeof value.refreshToken === 'string' &&
  'accountId' in value &&
  typeof value.accountId === 'string';
