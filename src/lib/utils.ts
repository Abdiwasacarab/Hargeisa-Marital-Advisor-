import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type MaritalStatus = 'Married' | 'Divorced' | 'Single';
export type Gender = 'Male' | 'Female';
export type EducationLevel = 0 | 1 | 2 | 3 | 4 | 5; // 0: No formal, 1: Primary, 2: Secondary, 3: Diploma, 4: University, 5: Postgraduate
export type EmploymentStatus = 0 | 1 | 2; // 0: Employed, 1: Self-Employed, 2: Unemployed
export type IncomeCategory = 0 | 1 | 2; // 0: Low, 1: Middle, 2: High
export type ClanType = 0 | 1; // 0: Different, 1: Same

export interface UserProfile {
  gender: Gender;
  age: number;
  ageAtMarriage: number;
  educationLevel: EducationLevel;
  employmentStatus: EmploymentStatus;
  incomeCategory: IncomeCategory;
  clanType: ClanType;
  autonomy: number; // 1-5
  parentalInfluence: number; // 1-5
  clanApproval: number; // 1-5
}

// Feature weights from thesis Table 17
export const FEATURE_WEIGHTS = {
  autonomy: 0.190,
  clanApproval: 0.178,
  parentalInfluence: 0.164,
  ageAtMarriage: 0.139,
  incomeCategory: 0.095,
  educationLevel: 0.079,
  employmentStatus: 0.062,
  age: 0.046,
  clanType: 0.030,
  gender: 0.020,
};

/**
 * Calculates the probability of divorce based on the weighted features.
 * This mimics the Gradient Boosting model's behavior described in the thesis.
 */
export function calculateDivorceProbability(profile: UserProfile): number {
  let score = 0.5; // Base probability

  // 1. Spouse Choice Autonomy (19.0%) - Higher autonomy reduces risk
  // Scale 1-5: 1 is low autonomy (high risk), 5 is high autonomy (low risk)
  const autonomyImpact = (3 - profile.autonomy) / 2; // -1 to 1
  score += autonomyImpact * FEATURE_WEIGHTS.autonomy;

  // 2. Clan Approval Requirement (17.8%) - Higher requirement increases risk
  const clanApprovalImpact = (profile.clanApproval - 3) / 2;
  score += clanApprovalImpact * FEATURE_WEIGHTS.clanApproval;

  // 3. Parental Influence (16.4%) - Higher influence increases risk
  const parentalImpact = (profile.parentalInfluence - 3) / 2;
  score += parentalImpact * FEATURE_WEIGHTS.parentalInfluence;

  // 4. Age at Marriage (13.9%) - Lower age increases risk (Mean in study was 23.2)
  const ageMarriageImpact = (23 - profile.ageAtMarriage) / 10; // Normalized roughly
  score += Math.max(-1, Math.min(1, ageMarriageImpact)) * FEATURE_WEIGHTS.ageAtMarriage;

  // 5. Income Category (9.5%) - Lower income increases risk
  const incomeImpact = (1 - profile.incomeCategory); // 0: Low (1), 1: Middle (0), 2: High (-1)
  score += incomeImpact * FEATURE_WEIGHTS.incomeCategory;

  // 6. Education Level (7.9%) - Lower education increases risk
  const eduImpact = (2.5 - profile.educationLevel) / 2.5;
  score += eduImpact * FEATURE_WEIGHTS.educationLevel;

  // 7. Employment Status (6.2%) - Unemployed increases risk
  const empImpact = (profile.employmentStatus === 2 ? 1 : profile.employmentStatus === 1 ? 0.2 : -0.5);
  score += empImpact * FEATURE_WEIGHTS.employmentStatus;

  // 8. Age (4.6%) - Older age slightly reduces risk in the study
  const ageImpact = (37 - profile.age) / 20;
  score += Math.max(-1, Math.min(1, ageImpact)) * FEATURE_WEIGHTS.age;

  // 9. Clan Type (3.0%) - Different clan slightly increases risk
  const clanImpact = profile.clanType === 0 ? 0.5 : -0.5;
  score += clanImpact * FEATURE_WEIGHTS.clanType;

  // Clamp probability between 0.05 and 0.95
  return Math.max(0.05, Math.min(0.95, score));
}

/**
 * Creates a synthetic couple profile based on Table 6 of the thesis.
 */
export function createSyntheticCouple(personA: UserProfile, personB: UserProfile): UserProfile {
  return {
    gender: 'Male', // Placeholder, minimal impact
    age: (personA.age + personB.age) / 2,
    ageAtMarriage: Math.min(personA.ageAtMarriage, personB.ageAtMarriage),
    educationLevel: Math.min(personA.educationLevel, personB.educationLevel) as EducationLevel,
    employmentStatus: Math.max(personA.employmentStatus, personB.employmentStatus) as EmploymentStatus,
    incomeCategory: Math.max(personA.incomeCategory, personB.incomeCategory) as IncomeCategory,
    clanType: personA.clanType === personB.clanType ? 1 : 0,
    autonomy: Math.min(personA.autonomy, personB.autonomy),
    parentalInfluence: Math.max(personA.parentalInfluence, personB.parentalInfluence),
    clanApproval: Math.max(personA.clanApproval, personB.clanApproval),
  };
}

export function calculateCompatibility(personA: UserProfile, personB: UserProfile): number {
  const syntheticCouple = createSyntheticCouple(personA, personB);
  const prob = calculateDivorceProbability(syntheticCouple);
  return Math.round(100 * (1 - prob));
}

export function getInterpretation(compatibility: number) {
  if (compatibility >= 85) return { category: 'Very High Compatibility', color: 'text-green-600', bg: 'bg-green-50' };
  if (compatibility >= 70) return { category: 'Good Compatibility', color: 'text-blue-600', bg: 'bg-blue-50' };
  if (compatibility >= 50) return { category: 'Moderate Compatibility', color: 'text-yellow-600', bg: 'bg-yellow-50' };
  return { category: 'Low Compatibility', color: 'text-red-600', bg: 'bg-red-50' };
}
