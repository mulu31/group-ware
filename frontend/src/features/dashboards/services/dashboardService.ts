import { apiClient } from '../../../services/apiClient.ts';

export interface StudentDashboardData {
  groups: Array<{
    id: string;
    name: string;
    projects: Array<{ id: string; title: string; currentVersion: number }>;
  }>;
  proposalStats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    conflicted: number;
  };
  leaderboard: Array<{
    userId: string;
    fullName: string;
    validatedScore: string;
    contributionPercentage: string;
  }>;
  recentActivity: Array<{
    id: string;
    eventType: string;
    createdAt: string;
    actor: { id: string; fullName: string };
  }>;
  publishedAssessments: Array<{
    id: string;
    maximumMarks: string;
    assignment: { id: string; title: string };
    results: Array<{ contributionPercentage: string; awardedMarks: string }>;
  }>;
}

export interface InstructorDashboardData {
  summary: {
    groupCount: number;
    projectCount: number;
    assignmentCount: number;
    pendingReviewCount: number;
  };
  proposalStats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    conflicted: number;
  };
  groupComparisons: Array<{
    groupId: string;
    groupName: string;
    memberCount: number;
    validatedScore: number;
  }>;
  recentPublishedAssessments: Array<{
    id: string;
    assignment: { title: string };
    group: { name: string };
    publishedAt: string | null;
  }>;
}

export interface AdminDashboardData {
  summary: {
    totalUsers: number;
    activeUsers: number;
    groupCount: number;
    projectCount: number;
  };
  roleDistribution: Array<{ role: string; count: number }>;
  recentAuditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string | null;
    createdAt: string;
    actor: { id: string; fullName: string; email: string } | null;
  }>;
}

export const dashboardService = {
  async getStudentDashboard(): Promise<StudentDashboardData> {
    const res = await apiClient.get<StudentDashboardData>('/dashboard/student');
    return res.data!;
  },

  async getInstructorDashboard(): Promise<InstructorDashboardData> {
    const res = await apiClient.get<InstructorDashboardData>('/dashboard/instructor');
    return res.data!;
  },

  async getAdminDashboard(): Promise<AdminDashboardData> {
    const res = await apiClient.get<AdminDashboardData>('/dashboard/admin');
    return res.data!;
  },
};
