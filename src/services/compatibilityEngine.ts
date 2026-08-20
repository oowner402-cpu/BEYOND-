import { CompatibilityBreakdown, CompatibilityResult, RelationshipGoal, UserProfile } from '../types';

/**
 * BEYOND Compatibility Engine
 * Calculates multi-dimensional match score (0-100) & authentic "Why you match" insights.
 * 
 * Weighting distribution:
 * - Relationship Goal: 25%
 * - Personality: 20%
 * - Lifestyle: 15%
 * - Interests: 15%
 * - Communication: 10%
 * - Age Preference: 5%
 * - Location: 5%
 * - Languages: 5%
 */

// Helper to compute goal compatibility (0-100)
function calculateGoalScore(goalA: RelationshipGoal, goalB: RelationshipGoal): { score: number; reason?: string } {
  if (goalA === goalB) {
    const map: Record<RelationshipGoal, string> = {
      serious: 'Both looking for a serious long-term relationship',
      open_to_relationship: 'Both open to seeing where genuine connection leads',
      casual: 'Both aligned on casual dating & open vibes',
      friendship: 'Both looking for genuine friendships & community',
      travel_buddy: 'Both seeking travel companions to explore the world',
      not_sure: 'Both exploring connections at a natural pace',
    };
    return { score: 100, reason: map[goalA] };
  }

  // Compatible complementary pairings
  if (
    (goalA === 'serious' && goalB === 'open_to_relationship') ||
    (goalA === 'open_to_relationship' && goalB === 'serious')
  ) {
    return { score: 85, reason: 'High relationship intention alignment' };
  }

  if (
    (goalA === 'friendship' && goalB === 'travel_buddy') ||
    (goalA === 'travel_buddy' && goalB === 'friendship')
  ) {
    return { score: 85, reason: 'Shared excitement for new friends & travel' };
  }

  if (
    (goalA === 'casual' && goalB === 'open_to_relationship') ||
    (goalA === 'open_to_relationship' && goalB === 'casual')
  ) {
    return { score: 70, reason: 'Flexible mindset towards dating' };
  }

  return { score: 45 };
}

// Helper to compute personality compatibility (0-100)
function calculatePersonalityScore(userA: UserProfile, userB: UserProfile): { score: number; reasons: string[] } {
  const pA = userA.personalityTraits || { social: 50, spontaneity: 50, communication: 50, adventure: 50, depth: 50 };
  const pB = userB.personalityTraits || { social: 50, spontaneity: 50, communication: 50, adventure: 50, depth: 50 };

  const reasons: string[] = [];

  // Social energy (complementary or similar)
  const socialDiff = Math.abs(pA.social - pB.social);
  const socialScore = Math.max(0, 100 - socialDiff * 0.8);
  if (pA.social > 70 && pB.social > 70) {
    reasons.push('Both share vibrant, outgoing social energy');
  } else if (pA.social < 40 && pB.social < 40) {
    reasons.push('Both appreciate calm, cozy, low-key downtime');
  }

  // Adventure & Travel
  const advDiff = Math.abs(pA.adventure - pB.adventure);
  const advScore = Math.max(0, 100 - advDiff * 0.8);
  if (pA.adventure > 65 && pB.adventure > 65) {
    reasons.push('Both love discovering new cultures and spontaneous adventures');
  }

  // Emotional depth & values
  const depthDiff = Math.abs(pA.depth - pB.depth);
  const depthScore = Math.max(0, 100 - depthDiff * 0.8);
  if (pA.depth > 70 && pB.depth > 70) {
    reasons.push('Both value deep, meaningful, heart-to-heart conversations');
  }

  // Spontaneity vs planning balance
  const sponDiff = Math.abs(pA.spontaneity - pB.spontaneity);
  const sponScore = Math.max(0, 100 - sponDiff * 0.7);

  const avgPersonality = Math.round((socialScore + advScore + depthScore + sponScore) / 4);
  return { score: avgPersonality, reasons };
}

// Helper to compute lifestyle score (0-100)
function calculateLifestyleScore(userA: UserProfile, userB: UserProfile): { score: number; reasons: string[] } {
  const lA = userA.lifestyle || {};
  const lB = userB.lifestyle || {};
  let matchedCriteria = 0;
  let totalCriteria = 0;
  const reasons: string[] = [];

  if (lA.workout && lB.workout) {
    totalCriteria++;
    if (lA.workout === lB.workout) {
      matchedCriteria++;
      if (lA.workout === 'daily' || lA.workout === 'often') {
        reasons.push('Shared passion for fitness and active lifestyle');
      }
    } else {
      matchedCriteria += 0.5;
    }
  }

  if (lA.drinking && lB.drinking) {
    totalCriteria++;
    if (lA.drinking === lB.drinking) {
      matchedCriteria++;
    } else if (
      (lA.drinking === 'socially' && lB.drinking === 'rarely') ||
      (lA.drinking === 'rarely' && lB.drinking === 'socially')
    ) {
      matchedCriteria += 0.8;
    }
  }

  if (lA.smoking && lB.smoking) {
    totalCriteria++;
    if (lA.smoking === lB.smoking) {
      matchedCriteria++;
    } else {
      matchedCriteria += 0.3;
    }
  }

  if (lA.pets && lB.pets && lA.pets.length > 0 && lB.pets.length > 0) {
    const sharedPets = lA.pets.filter(p => lB.pets?.includes(p));
    if (sharedPets.length > 0) {
      reasons.push(`Mutual pet lovers (${sharedPets.join(', ')})`);
    }
  }

  const score = totalCriteria === 0 ? 85 : Math.round((matchedCriteria / totalCriteria) * 100);
  return { score: Math.min(100, Math.max(50, score)), reasons };
}

// Helper for interests (0-100)
function calculateInterestsScore(userA: UserProfile, userB: UserProfile): { score: number; reasons: string[] } {
  const intA = new Set((userA.interests || []).map(i => i.toLowerCase()));
  const intB = new Set((userB.interests || []).map(i => i.toLowerCase()));

  const shared: string[] = [];
  intA.forEach(item => {
    if (intB.has(item)) {
      shared.push(item);
    }
  });

  const reasons: string[] = [];
  if (shared.length > 0) {
    const displayShared = shared.slice(0, 3).map(s => s.charAt(0).toUpperCase() + s.slice(1));
    reasons.push(`Shared interests: ${displayShared.join(', ')}`);
  }

  const maxLen = Math.max(intA.size, intB.size, 1);
  const rawRatio = shared.length / Math.min(maxLen, 6);
  const score = Math.round(Math.min(100, Math.max(40, rawRatio * 100)));

  return { score, reasons };
}

// Helper for communication (0-100)
function calculateCommunicationScore(userA: UserProfile, userB: UserProfile): { score: number; reasons: string[] } {
  const cA = userA.personalityTraits?.communication ?? 60;
  const cB = userB.personalityTraits?.communication ?? 60;
  const diff = Math.abs(cA - cB);
  const score = Math.round(Math.max(45, 100 - diff * 0.8));

  const reasons: string[] = [];
  if (diff < 20) {
    reasons.push('Harmonious texting rhythm & communication pace');
  }
  return { score, reasons };
}

// Helper for age compatibility (0-100)
function calculateAgeScore(userA: UserProfile, userB: UserProfile): number {
  const diff = Math.abs(userA.age - userB.age);
  if (diff <= 3) return 100;
  if (diff <= 7) return 92;
  if (diff <= 12) return 82;
  if (diff <= 18) return 72;
  return 60;
}

// Helper for location & international openness (0-100)
function calculateLocationScore(userA: UserProfile, userB: UserProfile): { score: number; reason?: string } {
  if (userA.city.toLowerCase() === userB.city.toLowerCase()) {
    return { score: 100, reason: `Both living in ${userA.city}` };
  }
  if (userA.countryCode.toLowerCase() === userB.countryCode.toLowerCase()) {
    return { score: 88, reason: `Both based in ${userA.country}` };
  }
  return { score: 75, reason: 'Global match across borders' };
}

// Helper for languages (0-100)
function calculateLanguageScore(userA: UserProfile, userB: UserProfile): { score: number; reason?: string } {
  const langsA = new Set((userA.languages || ['English']).map(l => l.toLowerCase()));
  const langsB = new Set((userB.languages || ['English']).map(l => l.toLowerCase()));

  const common = [...langsA].filter(l => langsB.has(l));
  if (common.length >= 2) {
    return { score: 100, reason: `Multilingual connection (${common.map(c => c.toUpperCase()).join(', ')})` };
  }
  if (common.length === 1) {
    return { score: 95, reason: `Shared spoken language (${common[0].toUpperCase()})` };
  }
  // With BEYOND real-time translation, even different languages get 70%
  return { score: 70, reason: 'Real-time AI translation bridge enabled' };
}

/**
 * Core calculateCompatibility function
 */
export function calculateCompatibility(userA: UserProfile, userB: UserProfile): CompatibilityResult {
  const goalRes = calculateGoalScore(userA.relationshipGoal, userB.relationshipGoal);
  const personalityRes = calculatePersonalityScore(userA, userB);
  const lifestyleRes = calculateLifestyleScore(userA, userB);
  const interestsRes = calculateInterestsScore(userA, userB);
  const commRes = calculateCommunicationScore(userA, userB);
  const ageScore = calculateAgeScore(userA, userB);
  const locRes = calculateLocationScore(userA, userB);
  const langRes = calculateLanguageScore(userA, userB);

  // Exact weights specified in Section 11:
  // Relationship Goal = 25%
  // Personality = 20%
  // Lifestyle = 15%
  // Interests = 15%
  // Communication = 10%
  // Age Preference = 5%
  // Location = 5%
  // Languages = 5%
  const totalScore = Math.round(
    goalRes.score * 0.25 +
    personalityRes.score * 0.20 +
    lifestyleRes.score * 0.15 +
    interestsRes.score * 0.15 +
    commRes.score * 0.10 +
    ageScore * 0.05 +
    locRes.score * 0.05 +
    langRes.score * 0.05
  );

  // Collect authentic reasons
  const reasons: string[] = [];
  if (goalRes.reason) reasons.push(goalRes.reason);
  if (personalityRes.reasons.length > 0) reasons.push(...personalityRes.reasons);
  if (interestsRes.reasons.length > 0) reasons.push(...interestsRes.reasons);
  if (lifestyleRes.reasons.length > 0) reasons.push(...lifestyleRes.reasons);
  if (commRes.reasons.length > 0) reasons.push(...commRes.reasons);
  if (locRes.reason) reasons.push(locRes.reason);
  if (langRes.reason) reasons.push(langRes.reason);

  // Deduplicate and trim
  const uniqueReasons = Array.from(new Set(reasons)).slice(0, 5);
  if (uniqueReasons.length === 0) {
    uniqueReasons.push('Mutual interest in international dating & lifestyle');
  }

  const breakdown: CompatibilityBreakdown = {
    relationshipGoal: goalRes.score,
    personality: personalityRes.score,
    lifestyle: lifestyleRes.score,
    interests: interestsRes.score,
    communication: commRes.score,
    age: ageScore,
    location: locRes.score,
    languages: langRes.score,
  };

  return {
    score: Math.min(99, Math.max(50, totalScore)),
    breakdown,
    reasons: uniqueReasons,
  };
}
