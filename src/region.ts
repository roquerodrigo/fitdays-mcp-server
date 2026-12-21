import type { Region } from 'fitdays-api';

const isRegion = (value: string): value is Region =>
  value === 'cn' || value === 'eu' || value === 'us';

/** Reads FITDAYS_REGION, which defaults to the US host. */
export const parseRegion = (value = ''): Region => {
  if (value === '') {
    return 'us';
  }
  if (!isRegion(value)) {
    throw new Error(`FITDAYS_REGION must be cn, eu or us, not "${value}".`);
  }

  return value;
};
