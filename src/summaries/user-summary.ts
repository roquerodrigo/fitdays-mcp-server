import type { AccountUser, HeightRecord } from 'fitdays-api';

import { round } from './round.js';

export interface UserSummary {
  account_user_id: string;
  height_cm: null | number;
  is_active: boolean;
  is_admin: boolean;
  nickname: string;
}

export const summarizeUser = (
  user: AccountUser,
  activeAccountUserId: string,
  heights: readonly HeightRecord[],
): UserSummary => {
  const latestHeight = heights
    .filter((record) => record.accountUserId === user.accountUserId)
    .reduce<HeightRecord | null>(
      (latest, record) => (latest === null || record.dataAt > latest.dataAt ? record : latest),
      null,
    );

  return {
    account_user_id: user.accountUserId,
    height_cm: latestHeight ? round(latestHeight.height) : null,
    is_active: user.accountUserId === activeAccountUserId,
    is_admin: user.isAdmin === 1,
    nickname: user.nickname,
  };
};
