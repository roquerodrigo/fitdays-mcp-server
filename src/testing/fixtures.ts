import type {
  AccountInfo,
  AccountUser,
  BodyComposition,
  Device,
  HeightRecord,
  WeightRecord,
} from 'fitdays-api';

import type { FitDaysSnapshot } from '../fitdays.js';

export const bodyComposition = (overrides: Partial<BodyComposition> = {}): BodyComposition => ({
  bmi: 24.49999,
  bmr: 1600,
  bodyFat: 20.29999,
  bodyScore: 80,
  bodyType: 5,
  boneMass: 3.1,
  fatMass: 14.31999,
  lbm: 56.2,
  muscle: 70.1,
  muscleMass: 53.1,
  obesityDegree: 110,
  physicalAge: 30,
  protein: 18.2,
  proteinMass: 12.8,
  skeletalMuscle: 50.4,
  skeletalMuscleMass: 35.5,
  smi: 0,
  subcutaneousFat: 17.1,
  subcutaneousFatMass: 12.06,
  visceralFat: 6.5,
  water: 55.3,
  waterMass: 39,
  whr: 0,
  ...overrides,
});

export const weightRecord = (overrides: Partial<WeightRecord> = {}): WeightRecord => ({
  accountId: '1000001',
  accountUserId: '2000001',
  appDataId: 'app-1',
  claimType: 0,
  createdAt: 1800000006,
  dataAt: 1800000000,
  dataSourceType: 0,
  displayUnit: 1,
  iotDeviceId: '300',
  recordId: '1',
  weight: 70.49999,
  weightLb: 155.39999,
  ...overrides,
});

export const heightRecord = (overrides: Partial<HeightRecord> = {}): HeightRecord => ({
  accountId: '1000001',
  accountUserId: '2000001',
  appDataId: 'app-h',
  claimType: 0,
  createdAt: '1700000000',
  dataAt: 1700000000,
  dataSourceType: 3,
  displayUnit: 2,
  height: 175,
  heightInch: 68.9,
  iotDeviceId: '0',
  recordId: 'h1',
  ...overrides,
});

export const accountUser = (overrides: Partial<AccountUser> = {}): AccountUser => ({
  accountUserId: '2000001',
  createdAt: 1700000000,
  isAdmin: 1,
  nickname: 'Alex',
  shortId: 2000001,
  type: 1,
  updatedAt: 1700000000,
  ...overrides,
});

export const device = (overrides: Partial<Device> = {}): Device => ({
  bindAt: 1700000000,
  bleName: 'HC059',
  firmwareVersion: '',
  hardwareVersion: '',
  iotDeviceId: '300',
  iotProductId: '10042',
  mac: 'AA:BB:CC:DD:EE:FF',
  model: 'HC059',
  productName: 'Scale',
  sn: 'SN1',
  subType: 4,
  type: 1,
  ...overrides,
});

export const accountInfo = (overrides: Partial<AccountInfo> = {}): AccountInfo => ({
  accountId: '1000001',
  activeAccountUserId: '2000001',
  adminAccountUserId: '2000001',
  createdAt: 1700000000,
  username: 'alex@example.com',
  ...overrides,
});

export const snapshot = (overrides: Partial<FitDaysSnapshot> = {}): FitDaysSnapshot => ({
  account: accountInfo(),
  devices: [device()],
  heights: [heightRecord()],
  users: [accountUser()],
  weights: [weightRecord()],
  ...overrides,
});
