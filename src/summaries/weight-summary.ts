import type { WeightRecord } from 'fitdays-api';

import {
  type BodyCompositionSummary,
  summarizeBodyComposition,
} from './body-composition-summary.js';
import { round } from './round.js';

export interface WeightSummary {
  account_user_id: string;
  body_composition: BodyCompositionSummary | null;
  device_id: string;
  measured_at: string;
  measured_time: number;
  record_id: string;
  weight_kg: number;
  weight_lb: number;
}

export const summarizeWeight = (record: WeightRecord): WeightSummary => ({
  account_user_id: record.accountUserId,
  body_composition: record.bodyCompositionInfo
    ? summarizeBodyComposition(record.bodyCompositionInfo)
    : null,
  device_id: record.iotDeviceId,
  measured_at: new Date(record.dataAt * 1000).toISOString(),
  measured_time: record.dataAt,
  record_id: record.recordId,
  weight_kg: round(record.weight),
  weight_lb: round(record.weightLb),
});
