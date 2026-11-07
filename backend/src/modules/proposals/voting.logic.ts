export type VotingOutcome = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface VotingEvaluationInput {
  eligibleVoters: number;
  approvals: number;
  rejections: number;
}

export interface VotingEvaluationResult {
  outcome: VotingOutcome;
  requiredApprovals: number;
  remainingVotes: number;
}

/**
 * Evaluates strict-majority voting (approvals > eligibleVoters / 2),
 * where the proposal creator is excluded from eligibleVoters.
 */
export function evaluateVotingOutcome(input: VotingEvaluationInput): VotingEvaluationResult {
  const { eligibleVoters, approvals, rejections } = input;

  if (eligibleVoters <= 0) {
    return {
      outcome: 'REJECTED',
      requiredApprovals: 1,
      remainingVotes: 0,
    };
  }

  const requiredApprovals = Math.floor(eligibleVoters / 2) + 1;
  const remainingVotes = Math.max(0, eligibleVoters - approvals - rejections);

  if (approvals >= requiredApprovals) {
    return {
      outcome: 'APPROVED',
      requiredApprovals,
      remainingVotes,
    };
  }

  if (approvals + remainingVotes < requiredApprovals) {
    return {
      outcome: 'REJECTED',
      requiredApprovals,
      remainingVotes,
    };
  }

  return {
    outcome: 'PENDING',
    requiredApprovals,
    remainingVotes,
  };
}
