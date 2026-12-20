export type BodyTypeLabel =
  | 'Athletic'
  | 'Balanced'
  | 'Hidden Overweight'
  | 'Muscular'
  | 'Muscular Overweight'
  | 'Muscular Slim'
  | 'Obese'
  | 'Overweight'
  | 'Slightly Underweight'
  | 'Slim'
  | 'Underweight';

const BODY_TYPE_LABELS: Readonly<Record<number, BodyTypeLabel>> = {
  0: 'Underweight',
  1: 'Slightly Underweight',
  2: 'Muscular Slim',
  3: 'Slim',
  4: 'Muscular',
  5: 'Balanced',
  6: 'Athletic',
  7: 'Muscular Overweight',
  8: 'Obese',
  9: 'Overweight',
  10: 'Hidden Overweight',
};

export const bodyTypeLabel = (bodyType: number): 'unknown' | BodyTypeLabel =>
  BODY_TYPE_LABELS[bodyType] ?? 'unknown';
