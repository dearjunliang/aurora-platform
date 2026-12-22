import type { ApiResponse, AuthSessionResponse, LoginRequest } from '@aurora/shared';
import { http } from './http';

export async function login(payload: LoginRequest): Promise<AuthSessionResponse> {
  const response = await http.post<ApiResponse<AuthSessionResponse>>('/auth/login', payload);
  return response.data.data;
}

export async function getCurrentSession(): Promise<AuthSessionResponse> {
  const response = await http.get<ApiResponse<AuthSessionResponse>>('/auth/me');
  return response.data.data;
}

export async function logout(): Promise<void> {
  await http.post<ApiResponse<{ loggedOut: boolean }>>('/auth/logout');
}
