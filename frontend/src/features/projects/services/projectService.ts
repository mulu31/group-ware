import { apiClient } from '../../../services/apiClient.ts';

export interface ProjectElementItem {
  id: string;
  elementType: string;
  title: string;
  content: Record<string, unknown>;
  version: number;
  updatedAt: string;
}

export interface ProjectVersionItem {
  id: string;
  versionNumber: number;
  summary: string;
  createdAt: string;
  committedBy: {
    id: string;
    fullName: string;
    email: string;
  };
  proposal?: {
    id: string;
    title: string;
  } | null;
}

export interface ProjectItem {
  id: string;
  groupId: string;
  title: string;
  description: string | null;
  status: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  currentVersion: number;
  group: {
    id: string;
    name: string;
    members?: Array<{
      id: string;
      memberRole: string;
      user: { id: string; fullName: string; email: string };
    }>;
  };
  elements?: ProjectElementItem[];
  assignments?: Array<{
    id: string;
    title: string;
    maximumMarks: string;
    status: string;
  }>;
  _count?: {
    elements: number;
    assignments: number;
    proposals: number;
  };
}

export const projectService = {
  async listProjects(): Promise<ProjectItem[]> {
    const res = await apiClient.get<{ projects: ProjectItem[] }>('/projects');
    return res.data!.projects;
  },

  async getProject(id: string): Promise<ProjectItem> {
    const res = await apiClient.get<{ project: ProjectItem }>(`/projects/${id}`);
    return res.data!.project;
  },

  async getProjectVersions(id: string): Promise<ProjectVersionItem[]> {
    const res = await apiClient.get<{ versions: ProjectVersionItem[] }>(`/projects/${id}/versions`);
    return res.data!.versions;
  },

  async createProject(input: {
    groupId: string;
    title: string;
    description?: string;
  }): Promise<ProjectItem> {
    const res = await apiClient.post<{ project: ProjectItem }>('/projects', input);
    return res.data!.project;
  },
};
