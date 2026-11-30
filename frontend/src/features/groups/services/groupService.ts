import { apiClient } from '../../../services/apiClient.ts';

export interface GroupMemberItem {
  id: string;
  userId: string;
  memberRole: 'MEMBER' | 'LEADER';
  joinedAt: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
}

export interface GroupSummaryProject {
  id: string;
  title: string;
  status: string;
  currentVersion: number;
}

export interface GroupItem {
  id: string;
  name: string;
  description: string | null;
  status: 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  members: GroupMemberItem[];
  projects: GroupSummaryProject[];
}

export const groupService = {
  async listGroups(): Promise<GroupItem[]> {
    const res = await apiClient.get<{ groups: GroupItem[] }>('/groups');
    return res.data!.groups;
  },

  async createGroup(input: { name: string; description?: string }): Promise<GroupItem> {
    const res = await apiClient.post<{ group: GroupItem }>('/groups', input);
    return res.data!.group;
  },

  async addMember(
    groupId: string,
    input: { userId: string; memberRole: 'MEMBER' | 'LEADER' }
  ): Promise<void> {
    await apiClient.post(`/groups/${groupId}/members`, input);
  },

  async removeMember(groupId: string, userId: string): Promise<void> {
    await apiClient.delete(`/groups/${groupId}/members/${userId}`);
  },
};
