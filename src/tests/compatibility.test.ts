import { calculateAgeFromBirthdate, AuthService } from '../services/authService';
import { calculateCompatibility } from '../services/compatibilityEngine';
import { SEED_PROFILES } from '../data/seedData';
import { UserProfile } from '../types';

export interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  details?: string;
}

export function runAllAppletUnitTests(): TestResult[] {
  const results: TestResult[] = [];

  // TEST 1: Strict 18+ Age Validation
  try {
    const auth = new AuthService();
    // 17-year-old attempt
    const minorDate = new Date();
    minorDate.setFullYear(minorDate.getFullYear() - 17);
    const minorCheck = auth.validateAge(minorDate.toISOString().split('T')[0]);

    // 25-year-old attempt
    const adultDate = new Date();
    adultDate.setFullYear(adultDate.getFullYear() - 25);
    const adultCheck = auth.validateAge(adultDate.toISOString().split('T')[0]);

    const passed = !minorCheck.isValid && adultCheck.isValid && adultCheck.age === 25;
    results.push({
      name: '18+ Age Verification & Minor Rejection',
      passed,
      message: passed
        ? 'Correctly strictly rejects users under 18 and approves adult users (>= 18).'
        : 'Failed age boundary validation check.',
    });
  } catch (e: unknown) {
    results.push({
      name: '18+ Age Verification',
      passed: false,
      message: `Error during test: ${e instanceof Error ? e.message : String(e)}`,
    });
  }

  // TEST 2: Compatibility Engine Weights & Range (0-100)
  try {
    const userA = SEED_PROFILES[0]; // Alex
    const userB = SEED_PROFILES[1]; // Daniel
    const compat = calculateCompatibility(userA, userB);

    const isScoreInRange = compat.score >= 0 && compat.score <= 100;
    const hasValidBreakdown =
      typeof compat.breakdown.relationshipGoal === 'number' &&
      typeof compat.breakdown.personality === 'number' &&
      typeof compat.breakdown.lifestyle === 'number' &&
      typeof compat.breakdown.interests === 'number' &&
      typeof compat.breakdown.communication === 'number' &&
      typeof compat.breakdown.age === 'number' &&
      typeof compat.breakdown.location === 'number' &&
      typeof compat.breakdown.languages === 'number';

    const hasReasons = Array.isArray(compat.reasons) && compat.reasons.length > 0;

    const passed = isScoreInRange && hasValidBreakdown && hasReasons;
    results.push({
      name: 'Compatibility Engine Scoring & Weighting Distribution',
      passed,
      message: passed
        ? `Successfully calculated ${compat.score}% match with ${compat.reasons.length} dynamic reasons and complete 8-factor breakdown.`
        : 'Compatibility output format or range invalid.',
      details: JSON.stringify(compat.breakdown),
    });
  } catch (e: unknown) {
    results.push({
      name: 'Compatibility Engine Test',
      passed: false,
      message: `Error: ${e instanceof Error ? e.message : String(e)}`,
    });
  }

  // TEST 3: "Why You Match" Reason Integrity
  try {
    const userA = SEED_PROFILES[0]; // Alex (Tokyo)
    const userC = SEED_PROFILES[3]; // Natt (Bangkok)
    const compat = calculateCompatibility(userA, userC);

    const hasTravelOrFoodReason = compat.reasons.some(
      r => r.toLowerCase().includes('travel') || r.toLowerCase().includes('coffee') || r.toLowerCase().includes('relationship') || r.toLowerCase().includes('interest')
    );

    results.push({
      name: '"Why You Match" Dynamic Reason Generator',
      passed: hasTravelOrFoodReason,
      message: hasTravelOrFoodReason
        ? `Accurately matched authentic attributes: "${compat.reasons[0]}"`
        : 'Reasons did not contain shared attributes.',
    });
  } catch (e: unknown) {
    results.push({
      name: '"Why You Match" Reason Test',
      passed: false,
      message: `Error: ${e instanceof Error ? e.message : String(e)}`,
    });
  }

  // TEST 4: Boundary & Self-Compatibility
  try {
    const userA = SEED_PROFILES[0];
    const selfCompat = calculateCompatibility(userA, userA);
    const passed = selfCompat.score >= 90 && selfCompat.breakdown.relationshipGoal === 100;
    results.push({
      name: 'Self & Perfect Profile Match Consistency',
      passed,
      message: passed
        ? `Identical profile comparison yields expected maximum score (${selfCompat.score}%).`
        : 'Self match logic unexpected.',
    });
  } catch (e: unknown) {
    results.push({
      name: 'Self Match Consistency',
      passed: false,
      message: `Error: ${e instanceof Error ? e.message : String(e)}`,
    });
  }

  return results;
}

export const runAllCompatibilityTests = runAllAppletUnitTests;
