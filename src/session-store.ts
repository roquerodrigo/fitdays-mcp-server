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
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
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

const isSession = (value: unknown): value is Session => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.accessToken === 'string' &&
    typeof candidate.refreshToken === 'string' &&
    typeof candidate.accountId === 'string'
  );
};
