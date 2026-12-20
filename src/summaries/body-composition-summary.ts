import type { BodyComposition } from 'fitdays-api';

import { type BodyTypeLabel, bodyTypeLabel } from './body-type-label.js';
import { round } from './round.js';

export interface BodyCompositionSummary {
  bmi: number;
  bmr_kcal: number;
  body_age: number;
  body_fat_pct: number;
  body_score: number;
  body_type: 'unknown' | BodyTypeLabel;
  body_water_kg: number;
  body_water_pct: number;
  bone_mass_kg: number;
  fat_mass_kg: number;
  lean_body_mass_kg: number;
  muscle_mass_kg: number;
  muscle_pct: number;
  obesity_degree_pct: number;
  protein_mass_kg: number;
  protein_pct: number;
  skeletal_muscle_mass_kg: number;
  skeletal_muscle_pct: number;
  subcutaneous_fat_mass_kg: number;
  subcutaneous_fat_pct: number;
  visceral_fat_index: number;
}

export const summarizeBodyComposition = (composition: BodyComposition): BodyCompositionSummary => ({
  bmi: round(composition.bmi),
  bmr_kcal: round(composition.bmr),
  body_age: round(composition.physicalAge),
  body_fat_pct: round(composition.bodyFat),
  body_score: round(composition.bodyScore),
  body_type: bodyTypeLabel(composition.bodyType),
  body_water_kg: round(composition.waterMass),
  body_water_pct: round(composition.water),
  bone_mass_kg: round(composition.boneMass),
  fat_mass_kg: round(composition.fatMass),
  lean_body_mass_kg: round(composition.lbm),
  muscle_mass_kg: round(composition.muscleMass),
  muscle_pct: round(composition.muscle),
  obesity_degree_pct: round(composition.obesityDegree),
  protein_mass_kg: round(composition.proteinMass),
  protein_pct: round(composition.protein),
  skeletal_muscle_mass_kg: round(composition.skeletalMuscleMass),
  skeletal_muscle_pct: round(composition.skeletalMuscle),
  subcutaneous_fat_mass_kg: round(composition.subcutaneousFatMass),
  subcutaneous_fat_pct: round(composition.subcutaneousFat),
  visceral_fat_index: round(composition.visceralFat),
});
