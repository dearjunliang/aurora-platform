import type {
  ApiResponse,
  CreateUserRequest,
  PageQuery,
  PageResult,
  UpdateUserStatusRequest,
  User,
} from '@aurora/shared';
import { http } from './http';

export { errorMessage } from './http';

export async function getUsers(params: PageQuery): Promise<PageResult<User>> {
  const response = await http.get<ApiResponse<PageResult<User>>>('/users', { params });
  return response.data.data;
}

export async function createUser(payload: CreateUserRequest): Promise<User> {
  const response = await http.post<ApiResponse<User>>('/users', payload);
  return response.data.data;
}

export async function updateUserStatus(
  id: number,
  payload: UpdateUserStatusRequest,
): Promise<User> {
  const response = await http.patch<ApiResponse<User>>(`/users/${id}/status`, payload);
  return response.data.data;
}

export async function updateUserRole(id: number, role: string): Promise<User> {
  const response = await http.patch<ApiResponse<User>>(`/users/${id}/role`, { role });
  return response.data.data;
}

export async function deleteUser(id: number): Promise<void> {
  await http.delete<ApiResponse<null>>(`/users/${id}`);
}
