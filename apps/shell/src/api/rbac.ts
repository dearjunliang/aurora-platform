import type {
  ApiResponse,
  CreateMenuRequest,
  CreateRoleRequest,
  MenuItem,
  NavigationResponse,
  Role,
  RoleOption,
  UpdateMenuRequest,
  UpdateRoleRequest,
} from '@aurora/shared';
import { http } from './http';

export { errorMessage } from './http';

export async function getNavigation(): Promise<NavigationResponse> {
  const response = await http.get<ApiResponse<NavigationResponse>>('/menus/navigation');
  return response.data.data;
}

export async function getMenus(): Promise<MenuItem[]> {
  const response = await http.get<ApiResponse<MenuItem[]>>('/menus');
  return response.data.data;
}

export async function createMenu(payload: CreateMenuRequest): Promise<MenuItem> {
  const response = await http.post<ApiResponse<MenuItem>>('/menus', payload);
  return response.data.data;
}

export async function updateMenu(id: number, payload: UpdateMenuRequest): Promise<MenuItem> {
  const response = await http.patch<ApiResponse<MenuItem>>(`/menus/${id}`, payload);
  return response.data.data;
}

export async function deleteMenu(id: number): Promise<void> {
  await http.delete<ApiResponse<null>>(`/menus/${id}`);
}

export async function getRoles(): Promise<Role[]> {
  const response = await http.get<ApiResponse<Role[]>>('/roles');
  return response.data.data;
}

export async function getRoleOptions(): Promise<RoleOption[]> {
  const response = await http.get<ApiResponse<RoleOption[]>>('/roles/options');
  return response.data.data;
}

export async function createRole(payload: CreateRoleRequest): Promise<Role> {
  const response = await http.post<ApiResponse<Role>>('/roles', payload);
  return response.data.data;
}

export async function updateRole(id: number, payload: UpdateRoleRequest): Promise<Role> {
  const response = await http.patch<ApiResponse<Role>>(`/roles/${id}`, payload);
  return response.data.data;
}

export async function deleteRole(id: number): Promise<void> {
  await http.delete<ApiResponse<null>>(`/roles/${id}`);
}
