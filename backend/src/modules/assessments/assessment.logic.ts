import { Decimal } from 'decimal.js';

export interface ContributionInput {
  id: string;
  userId: string;
  categoryCode: string;
  units: string | number | Decimal;
  status: string;
}

export interface AssessmentCalculationInput {
  memberIds: string[];
  contributions: ContributionInput[];
  weights: Record<string, string | number | Decimal>;
  maximumMarks: string | number | Decimal;
}

export interface CalculatedMemberResult {
  userId: string;
  contributionScore: string;
  contributionPercentage: string;
  awardedMarks: string;
}

export interface AssessmentCalculationOutput {
  status: 'CALCULATED' | 'REQUIRES_REVIEW';
  totalScore: string;
  results: CalculatedMemberResult[];
}

/**
 * Pure, deterministic, decimal-safe assessment calculation engine.
 * - Filters strictly to ELIGIBLE contributions.
 * - Computes S_i = sum(units * weight), P_i = (S_i / sum(S)) * 100, M_i = (P_i / 100) * maxMarks.
 * - Applies largest-remainder rounding to 2 decimal places so awardedMarks sum exactly to maximumMarks.
 */
export function calculateAssessmentMath(
  input: AssessmentCalculationInput
): AssessmentCalculationOutput {
  const maxMarks = new Decimal(input.maximumMarks);
  if (maxMarks.lte(0)) {
    throw new Error('Maximum marks must be positive.');
  }

  if (input.memberIds.length === 0) {
    return {
      status: 'REQUIRES_REVIEW',
      totalScore: '0.0000',
      results: [],
    };
  }

  const scoreByUser = new Map<string, Decimal>();
  for (const memberId of input.memberIds) {
    scoreByUser.set(memberId, new Decimal(0));
  }

  for (const contrib of input.contributions) {
    if (contrib.status !== 'ELIGIBLE') {
      continue;
    }

    const rawWeight = input.weights[contrib.categoryCode];
    if (rawWeight === undefined) {
      throw new Error(`Missing assessment weight for category: ${contrib.categoryCode}`);
    }

    const units = new Decimal(contrib.units);
    const weight = new Decimal(rawWeight);
    const prev = scoreByUser.get(contrib.userId) ?? new Decimal(0);
    scoreByUser.set(contrib.userId, prev.plus(units.times(weight)));
  }

  let totalScore = new Decimal(0);
  for (const score of scoreByUser.values()) {
    totalScore = totalScore.plus(score);
  }

  if (totalScore.lte(0)) {
    return {
      status: 'REQUIRES_REVIEW',
      totalScore: '0.0000',
      results: [],
    };
  }

  const totalCents = maxMarks.times(100).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toNumber();
  const hundred = new Decimal(100);

  const interim = input.memberIds.map((userId) => {
    const score = scoreByUser.get(userId) ?? new Decimal(0);
    const percentage = score.div(totalScore).times(hundred);
    const exactCents = percentage.div(hundred).times(totalCents);
    const flooredCents = exactCents.floor().toNumber();
    const remainder = exactCents.minus(flooredCents);

    return {
      userId,
      score,
      percentage,
      flooredCents,
      remainder,
    };
  });

  const allocatedCents = interim.reduce((sum, item) => sum + item.flooredCents, 0);
  const leftoverCents = totalCents - allocatedCents;

  // Largest-remainder distribution with deterministic userId tie-breaker
  const sortedForRemainder = [...interim].sort((a, b) => {
    const cmp = b.remainder.comparedTo(a.remainder);
    if (cmp !== 0) return cmp;
    return a.userId.localeCompare(b.userId);
  });

  const extraCentsByUser = new Map<string, number>();
  for (let i = 0; i < leftoverCents; i++) {
    const target = sortedForRemainder[i % sortedForRemainder.length];
    extraCentsByUser.set(target.userId, (extraCentsByUser.get(target.userId) ?? 0) + 1);
  }

  const results: CalculatedMemberResult[] = interim.map((item) => {
    const finalCents = item.flooredCents + (extraCentsByUser.get(item.userId) ?? 0);
    const awardedMarks = new Decimal(finalCents).div(100).toFixed(2);
    return {
      userId: item.userId,
      contributionScore: item.score.toFixed(4),
      contributionPercentage: item.percentage.toFixed(4),
      awardedMarks,
    };
  });

  return {
    status: 'CALCULATED',
    totalScore: totalScore.toFixed(4),
    results,
  };
}
