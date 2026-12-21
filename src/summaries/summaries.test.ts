import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  accountUser,
  bodyComposition,
  device,
  heightRecord,
  weightRecord,
} from '../testing/fixtures.js';
import { summarizeDevice } from './device-summary.js';
import { summarizeUser } from './user-summary.js';
import { summarizeWeight } from './weight-summary.js';

describe('summarizeWeight', () => {
  it('rounds the weight and leaves body composition null for weight-only records', () => {
    assert.deepEqual(summarizeWeight(weightRecord()), {
      account_user_id: '2000001',
      body_composition: null,
      device_id: '300',
      measured_at: '2027-01-15T08:00:00.000Z',
      measured_time: 1800000000,
      record_id: '1',
      weight_kg: 70.5,
      weight_lb: 155.4,
    });
  });

  it('maps the body composition with readable names and labels', () => {
    const summary = summarizeWeight(weightRecord({ bodyCompositionInfo: bodyComposition() }));
    assert.deepEqual(summary.body_composition, {
      bmi: 24.5,
      bmr_kcal: 1600,
      body_age: 30,
      body_fat_pct: 20.3,
      body_score: 80,
      body_type: 'Balanced',
      body_water_kg: 39,
      body_water_pct: 55.3,
      bone_mass_kg: 3.1,
      fat_mass_kg: 14.32,
      lean_body_mass_kg: 56.2,
      muscle_mass_kg: 53.1,
      muscle_pct: 70.1,
      obesity_degree_pct: 110,
      protein_mass_kg: 12.8,
      protein_pct: 18.2,
      skeletal_muscle_mass_kg: 35.5,
      skeletal_muscle_pct: 50.4,
      subcutaneous_fat_mass_kg: 12.06,
      subcutaneous_fat_pct: 17.1,
      visceral_fat_index: 6.5,
    });
  });

  it('labels unknown body types', () => {
    const summary = summarizeWeight(
      weightRecord({ bodyCompositionInfo: bodyComposition({ bodyType: 42 }) }),
    );
    assert.equal(summary.body_composition?.body_type, 'unknown');
  });
});

describe('summarizeUser', () => {
  it('uses the latest height of the profile and flags the active admin', () => {
    const heights = [
      heightRecord({
        dataAt: 1,
        height: 170,
      }),
      heightRecord({
        dataAt: 2,
        height: 175.33333,
      }),
      heightRecord({
        accountUserId: 'other',
        dataAt: 3,
        height: 120,
      }),
    ];
    assert.deepEqual(summarizeUser(accountUser(), '2000001', heights), {
      account_user_id: '2000001',
      height_cm: 175.33,
      is_active: true,
      is_admin: true,
      nickname: 'Alex',
    });
  });

  it('reports no height and an inactive member profile', () => {
    const summary = summarizeUser(
      accountUser({
        accountUserId: '2000002',
        isAdmin: 0,
      }),
      '2000001',
      [heightRecord()],
    );
    assert.equal(summary.height_cm, null);
    assert.equal(summary.is_active, false);
    assert.equal(summary.is_admin, false);
  });
});

describe('summarizeDevice', () => {
  it('prefers the product name and reports a missing firmware as null', () => {
    assert.deepEqual(summarizeDevice(device()), {
      bound_at: '2023-11-14T22:13:20.000Z',
      device_id: '300',
      firmware_ver: null,
      mac: 'AA:BB:CC:DD:EE:FF',
      model: 'HC059',
      name: 'Scale',
    });
  });

  it('falls back to the Bluetooth name and keeps a known firmware', () => {
    const summary = summarizeDevice(
      device({
        firmwareVersion: '1.2',
        productName: '',
      }),
    );
    assert.equal(summary.name, 'HC059');
    assert.equal(summary.firmware_ver, '1.2');
  });
});
