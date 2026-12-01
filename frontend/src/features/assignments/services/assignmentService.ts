import { apiClient } from '../../../services/apiClient.ts';

export interface AssignmentItem {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  maximumMarks: string;
  dueDate: string | null;
  status: 'DRAFT' | 'ACTIVE' | 'CLOSED' | 'GRADED';
  project: {
    id: string;
    title: string;
    group: { id: string; name: string };
  };
}

export const assignmentService = {
  async listAssignments(): Promise<AssignmentItem[]> {
    const res = await apiClient.get<{ assignments: AssignmentItem[] }>('/assignments');
    return res.data!.assignments;
  },

  async createAssignment(input: {
    projectId: string;
    title: string;
    description?: string;
    maximumMarks: number;
    dueDate?: string;
  }): Promise<AssignmentItem> {
    const res = await apiClient.post<{ assignment: AssignmentItem }>('/assignments', input);
    return res.data!.assignment;
  },
};
