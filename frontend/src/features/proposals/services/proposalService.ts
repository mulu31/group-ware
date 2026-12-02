import { apiClient } from '../../../services/apiClient.ts';

export interface ProposalChangeItem {
  id: string;
  projectElementId: string | null;
  operation: 'CREATE' | 'UPDATE' | 'DELETE';
  elementType: string | null;
  title: string | null;
  baseElementVersion: number | null;
  beforeContent: Record<string, unknown> | null;
  proposedContent: Record<string, unknown> | null;
}

export interface ProposalVoteItem {
  id: string;
  voterId: string;
  decision: 'APPROVE' | 'REJECT';
  comment: string | null;
  createdAt: string;
  voter: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface ProposalItem {
  id: string;
  projectId: string;
  createdById: string;
  baseProjectVersion: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN' | 'CONFLICTED';
  title: string;
  description: string;
  createdAt: string;
  decidedAt: string | null;
  committedAt: string | null;
  createdBy: {
    id: string;
    fullName: string;
    email: string;
  };
  project?: {
    id: string;
    title: string;
    currentVersion: number;
  };
  changes: ProposalChangeItem[];
  votes: ProposalVoteItem[];
  votingSummary: {
    eligibleVoters: number;
    approvals: number;
    rejections: number;
    requiredApprovals: number;
  };
}

export const proposalService = {
  async listByProject(projectId: string): Promise<ProposalItem[]> {
    const res = await apiClient.get<{ proposals: ProposalItem[] }>(
      `/projects/${projectId}/proposals`
    );
    return res.data!.proposals;
  },

  async getById(proposalId: string): Promise<ProposalItem> {
    const res = await apiClient.get<{ proposal: ProposalItem }>(`/proposals/${proposalId}`);
    return res.data!.proposal;
  },

  async submitProposal(
    projectId: string,
    input: {
      title: string;
      description: string;
      changes: Array<{
        operation: 'CREATE' | 'UPDATE' | 'DELETE';
        projectElementId?: string;
        elementType?: string;
        title?: string;
        proposedContent?: Record<string, unknown>;
      }>;
    }
  ): Promise<ProposalItem> {
    const res = await apiClient.post<{ proposal: ProposalItem }>(
      `/projects/${projectId}/proposals`,
      input
    );
    return res.data!.proposal;
  },

  async castVote(
    proposalId: string,
    input: { decision: 'APPROVE' | 'REJECT'; comment?: string }
  ): Promise<void> {
    await apiClient.post(`/proposals/${proposalId}/votes`, input);
  },

  async withdrawProposal(proposalId: string): Promise<void> {
    await apiClient.post(`/proposals/${proposalId}/withdraw`);
  },
};
