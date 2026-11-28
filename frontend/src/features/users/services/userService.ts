import { apiClient } from '../../../services/apiClient.ts';
import type { AccountStatus, AuthUser, UserRole } from '../../auth/services/authService.ts';

export interface UserListResponse {
  items: AuthUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BatchCreateUsersResult {
  created: Array<{
    id: string;
    fullName: string;
    email: string;
    role: UserRole;
    initialPassword: string;
  }>;
  failed: Array<{ row: number; email: string; reason: string }>;
}

export const userService = {
  async listUsers(
    params: {
      role?: UserRole;
      status?: AccountStatus;
      search?: string;
      sortBy?: 'fullName' | 'email' | 'role' | 'status' | 'createdAt';
      sortOrder?: 'asc' | 'desc';
      page?: number;
      limit?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    if (params.role) query.set('role', params.role);
    if (params.status) query.set('status', params.status);
    if (params.search) query.set('search', params.search);
    if (params.sortBy) query.set('sortBy', params.sortBy);
    if (params.sortOrder) query.set('sortOrder', params.sortOrder);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const qs = query.toString();
    const res = await apiClient.get<UserListResponse>(`/users${qs ? `?${qs}` : ''}`);
    return res.data!;
  },

  async createUser(input: {
    fullName: string;
    email: string;
    password: string;
    role: 'INSTRUCTOR' | 'STUDENT';
  }): Promise<AuthUser> {
    const res = await apiClient.post<{ user: AuthUser }>('/users', input);
    return res.data!.user;
  },

  async batchCreateUsers(
    users: Array<{ fullName: string; email: string; role: 'INSTRUCTOR' | 'STUDENT' }>
  ): Promise<BatchCreateUsersResult> {
    const res = await apiClient.post<BatchCreateUsersResult>('/users/batch', { users });
    return res.data!;
  },

  async updateUser(
    id: string,
    input: { fullName?: string; role?: UserRole; status?: AccountStatus }
  ): Promise<AuthUser> {
    const res = await apiClient.patch<{ user: AuthUser }>(`/users/${id}`, input);
    return res.data!.user;
  },

  async deleteUser(id: string): Promise<void> {
    await apiClient.delete(`/users/${id}`);
  },

  async resetPassword(id: string): Promise<{ user: AuthUser; initialPassword: string }> {
    const res = await apiClient.post<{ user: AuthUser; initialPassword: string }>(
      `/users/${id}/reset-password`
    );
    return res.data!;
  },
};
