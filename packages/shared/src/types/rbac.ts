export type MenuType = 'DIRECTORY' | 'MENU' | 'BUTTON';

export interface MenuItem {
  id: number;
  parentId: number | null;
  name: string;
  title: string;
  path: string;
  icon: string;
  type: MenuType;
  permission: string | null;
  sortOrder: number;
  visible: boolean;
  enabled: boolean;
  builtIn: boolean;
  createdAt: string;
  updatedAt: string;
  children?: MenuItem[];
}

export interface NavigationResponse {
  menus: MenuItem[];
  permissions: string[];
}

export interface CreateMenuRequest {
  parentId?: number | null;
  name: string;
  title: string;
  path?: string;
  icon?: string;
  type: MenuType;
  permission?: string;
  sortOrder?: number;
  visible?: boolean;
  enabled?: boolean;
}

export interface UpdateMenuRequest {
  title?: string;
  path?: string;
  icon?: string;
  permission?: string | null;
  sortOrder?: number;
  visible?: boolean;
  enabled?: boolean;
}

export interface RoleOption {
  id: number;
  code: string;
  name: string;
  builtIn: boolean;
}

export interface Role extends RoleOption {
  description: string;
  menuIds: number[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoleRequest {
  code: string;
  name: string;
  description?: string;
  menuIds?: number[];
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  menuIds?: number[];
}
