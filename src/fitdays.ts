import type {
  AccountInfo,
  AccountUser,
  Device,
  FitDaysClient,
  HeightRecord,
  WeightRecord,
} from 'fitdays-api';

import {
  ACCESS_TOKEN_INVALID_CODE,
  FitDaysApiError,
  REFRESH_TOKEN_INVALID_CODE,
} from 'fitdays-api';

import type { SessionStore } from './session-store.js';

const SNAPSHOT_TTL_MS = 5 * 60 * 1000;

export interface FitDaysSnapshot {
  readonly account: AccountInfo;
  readonly devices: readonly Device[];
  readonly heights: readonly HeightRecord[];
  readonly users: readonly AccountUser[];
  readonly weights: readonly WeightRecord[];
}

/** Loads the account data through one shared FitDays session and caches it for a few minutes. */
export class FitDaysSession {
  private cache: null | { fetchedAt: number; snapshot: FitDaysSnapshot } = null;
  private snapshotPromise: null | Promise<FitDaysSnapshot> = null;

  constructor(
    private readonly email: string,
    private readonly password: string,
    private readonly client: FitDaysClient,
    private readonly store: SessionStore,
  ) {}

  getSnapshot = async (force = false): Promise<FitDaysSnapshot> => {
    if (!force && this.cache && Date.now() - this.cache.fetchedAt < SNAPSHOT_TTL_MS) {
      return this.cache.snapshot;
    }
    this.snapshotPromise ??= this.fetchSnapshot().finally(() => {
      this.snapshotPromise = null;
    });

    return this.snapshotPromise;
  };

  private readonly fetchSnapshot = async (): Promise<FitDaysSnapshot> => {
    this.client.session ??= await this.store.load();
    if (!this.client.session) {
      await this.login();
    }

    let snapshot: FitDaysSnapshot;
    try {
      snapshot = await this.loadSnapshot();
    } catch (error) {
      if (!isSessionRejected(error)) {
        throw error;
      }
      await this.recoverSession();
      snapshot = await this.loadSnapshot();
    }
    this.cache = {
      fetchedAt: Date.now(),
      snapshot,
    };

    return snapshot;
  };

  /**
   * Requests run one after another: an expired access token makes each of
   * them refresh it, and parallel refreshes would invalidate one another.
   */
  private readonly loadSnapshot = async (): Promise<FitDaysSnapshot> => {
    const account = await this.client.getAccountInfo();
    const users = await this.client.listAccountUsers();
    const devices = await this.client.listDevices();
    const heights = await this.client.listAllHeightRecords();
    const weights = await this.client.listAllWeightRecords({ includeBodyComposition: true });

    return {
      account,
      devices,
      heights,
      users,
      weights,
    };
  };

  private readonly login = async (): Promise<void> => {
    console.error('[info] Logging in to FitDays; this signs the FitDays phone app out');
    await this.client.login(this.email, this.password);
  };

  /** Another process sharing the store may have rotated the tokens; only log in again when it has not. */
  private readonly recoverSession = async (): Promise<void> => {
    const stored = await this.store.load();
    if (stored && stored.refreshToken !== this.client.session?.refreshToken) {
      this.client.session = stored;

      return;
    }
    await this.login();
  };
}

const isSessionRejected = (error: unknown): boolean =>
  error instanceof FitDaysApiError &&
  (error.code === REFRESH_TOKEN_INVALID_CODE || error.code === ACCESS_TOKEN_INVALID_CODE);
