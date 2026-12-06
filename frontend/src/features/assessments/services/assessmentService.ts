import { apiClient } from '../../../services/apiClient.ts';

export interface AssessmentPolicyItem {
  id: string;
  version: number;
  name: string;
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  weights: Array<{
    id: string;
    weight: string;
    category: { id: string; code: string; name: string };
  }>;
}

export interface AssessmentResultItem {
  id: string;
  userId: string;
  contributionScore: string;
  contributionPercentage: string;
  awardedMarks: string;
  user: { id: string; fullName: string; email: string };
}

export interface AssessmentItem {
  id: string;
  assignmentId: string;
  groupId: string;
  status: 'DRAFT' | 'REVIEWED' | 'PUBLISHED';
  maximumMarks: string;
  reassessmentReason: string | null;
  previousAssessmentId: string | null;
  calculatedAt: string;
  publishedAt: string | null;
  assignment: { id: string; title: string };
  group: { id: string; name: string };
  policy: {
    id: string;
    name: string;
    version: number;
    weights?: Array<{
      weight: string;
      category: { code: string; name: string };
    }>;
  };
  results: AssessmentResultItem[];
}

export const assessmentService = {
  async listAssessments(): Promise<AssessmentItem[]> {
    const res = await apiClient.get<{ assessments: AssessmentItem[] }>('/assessments');
    return res.data!.assessments;
  },

  async listPolicies(assignmentId: string): Promise<AssessmentPolicyItem[]> {
    const res = await apiClient.get<{ policies: AssessmentPolicyItem[] }>(
      `/assignments/${assignmentId}/policies`
    );
    return res.data!.policies;
  },

  async createPolicy(
    assignmentId: string,
    input: { name: string; weights: Record<string, number>; activate: boolean }
  ): Promise<AssessmentPolicyItem> {
    const res = await apiClient.post<{ policy: AssessmentPolicyItem }>(
      `/assignments/${assignmentId}/policies`,
      input
    );
    return res.data!.policy;
  },

  async calculate(assignmentId: string, policyId?: string): Promise<AssessmentItem> {
    const res = await apiClient.post<{ assessment: AssessmentItem }>(
      `/assignments/${assignmentId}/assessments/calculate`,
      { policyId }
    );
    return res.data!.assessment;
  },

  async publish(assessmentId: string): Promise<AssessmentItem> {
    const res = await apiClient.post<{ assessment: AssessmentItem }>(
      `/assessments/${assessmentId}/publish`
    );
    return res.data!.assessment;
  },

  async reassess(assessmentId: string, reason: string): Promise<AssessmentItem> {
    const res = await apiClient.post<{ assessment: AssessmentItem }>(
      `/assessments/${assessmentId}/reassess`,
      { reason }
    );
    return res.data!.assessment;
  },
};
