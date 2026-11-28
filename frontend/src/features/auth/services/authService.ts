import { apiClient } from '../../../services/apiClient.ts';

export type UserRole = 'SYSTEM_ADMIN' | 'INSTRUCTOR' | 'STUDENT';
export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  mustChangePassword?: boolean;
  hasSecurityQuestion?: boolean;
  securityQuestion?: string | null;
  createdAt?: string;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthUser> {
    const res = await apiClient.post<{ user: AuthUser }>('/auth/login', { email, password });
    return res.data!.user;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getMe(): Promise<AuthUser> {
    const res = await apiClient.get<{ user: AuthUser }>('/auth/me');
    return res.data!.user;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.patch('/auth/password', { currentPassword, newPassword });
  },

  async setSecurityQuestion(input: {
    currentPassword: string;
    securityQuestion: string;
    securityAnswer: string;
  }): Promise<void> {
    await apiClient.patch('/auth/security-question', input);
  },

  async getForgotPasswordQuestion(email: string): Promise<{
    question: string;
    hints: Array<{ id: string; question: string }>;
  }> {
    const res = await apiClient.post<{
      question: string;
      hints: Array<{ id: string; question: string }>;
    }>('/auth/forgot-password/question', {
      email,
    });
    return res.data!;
  },

  async resetForgotPassword(input: {
    email: string;
    hintId?: string;
    securityAnswer: string;
    newPassword: string;
  }): Promise<void> {
    await apiClient.post('/auth/forgot-password/reset', input);
  },

  async listSecurityHints(): Promise<
    Array<{ id: string; question: string; createdAt: string; updatedAt: string }>
  > {
    const res = await apiClient.get<{
      hints: Array<{ id: string; question: string; createdAt: string; updatedAt: string }>;
    }>('/auth/security-hints');
    return res.data!.hints;
  },

  async createSecurityHint(input: {
    question: string;
    answer: string;
    currentPassword: string;
  }): Promise<{ id: string; question: string; createdAt: string; updatedAt: string }> {
    const res = await apiClient.post<{
      hint: { id: string; question: string; createdAt: string; updatedAt: string };
    }>('/auth/security-hints', input);
    return res.data!.hint;
  },

  async updateSecurityHint(
    id: string,
    input: { question: string; answer?: string; currentPassword: string }
  ): Promise<{ id: string; question: string; createdAt: string; updatedAt: string }> {
    const res = await apiClient.patch<{
      hint: { id: string; question: string; createdAt: string; updatedAt: string };
    }>(`/auth/security-hints/${id}`, input);
    return res.data!.hint;
  },

  async deleteSecurityHint(id: string, currentPassword: string): Promise<void> {
    await apiClient.delete(`/auth/security-hints/${id}`, {
      body: JSON.stringify({ currentPassword }),
    });
  },
};
