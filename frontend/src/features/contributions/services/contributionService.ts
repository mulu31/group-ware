import { apiClient } from '../../../services/apiClient.ts';

export interface ContributionValidationItem {
  id: string;
  decision: 'APPROVED' | 'REJECTED' | 'NEEDS_REVIEW';
  reason: string;
  createdAt: string;
  reviewer: { id: string; fullName: string };
}

export interface ProposalChangeDiff {
  id: string;
  operation: 'CREATE' | 'UPDATE' | 'DELETE';
  title: string | null;
  elementType: string | null;
  beforeContent: Record<string, unknown> | null;
  proposedContent: Record<string, unknown> | null;
}

export interface ContributionItem {
  id: string;
  userId: string;
  assignmentId: string;
  units: string;
  status: 'PENDING' | 'ELIGIBLE' | 'REJECTED' | 'NEEDS_REVIEW';
  createdAt: string;
  user?: { id: string; fullName: string; email: string };
  assignment?: {
    id: string;
    title: string;
    project?: { id: string; title: string; group?: { name: string } };
  };
  category: { id: string; code: string; name: string; defaultWeight?: string };
  activityEvent: {
    id: string;
    eventType: string;
    metadata?: Record<string, unknown> | null;
    createdAt: string;
  };
  proposal?: {
    id: string;
    title: string;
    status: string;
    baseProjectVersion: number;
    changes: ProposalChangeDiff[];
  } | null;
  validations: ContributionValidationItem[];
}

export interface StudentChangelogEntry {
  id: string;
  title: string;
  description: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CONFLICTED';
  baseProjectVersion: number;
  createdAt: string;
  decidedAt: string | null;
  createdBy: { id: string; fullName: string; email: string };
  project: { id: string; title: string; group: { id: string; name: string } };
  changes: ProposalChangeDiff[];
  projectVersion: { id: string; versionNumber: number; createdAt: string } | null;
  votes: Array<{
    id: string;
    decision: 'APPROVE' | 'REJECT';
    voter: { id: string; fullName: string };
  }>;
}

export const contributionService = {
  async listByUser(userId: string): Promise<ContributionItem[]> {
    const res = await apiClient.get<{ contributions: ContributionItem[] }>(
      `/users/${userId}/contributions`
    );
    return res.data!.contributions;
  },

  async listReviewQueue(status?: string): Promise<ContributionItem[]> {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await apiClient.get<{ contributions: ContributionItem[] }>(
      `/contributions/queue${qs}`
    );
    return res.data!.contributions;
  },

  async listChangelog(): Promise<StudentChangelogEntry[]> {
    const res = await apiClient.get<{ entries: StudentChangelogEntry[] }>(
      '/contributions/changelog'
    );
    return res.data!.entries;
  },

  async validateContribution(
    id: string,
    input: { decision: 'APPROVED' | 'REJECTED' | 'NEEDS_REVIEW'; reason: string }
  ): Promise<void> {
    await apiClient.post(`/contributions/${id}/validate`, input);
  },
};
