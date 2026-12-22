import type {
  CreateMenuRequest,
  CreateRoleRequest,
  MenuItem,
  NavigationResponse,
  Role,
  RoleOption,
  UpdateMenuRequest,
  UpdateRoleRequest,
} from '@aurora/shared';

export type MenuDeleteResult = 'ok' | 'not_found' | 'built_in' | 'has_children';
export type RoleDeleteResult = 'ok' | 'not_found' | 'built_in';

export class DuplicateMenuError extends Error {
  constructor() {
    super('菜单标识已存在');
    this.name = 'DuplicateMenuError';
  }
}

export class DuplicateRoleError extends Error {
  constructor() {
    super('角色编码已存在');
    this.name = 'DuplicateRoleError';
  }
}

export interface RbacStore {
  initialize?: () => Promise<void>;
  listMenus: () => Promise<MenuItem[]>;
  getNavigation: (roleCode: string) => Promise<NavigationResponse>;
  createMenu: (input: CreateMenuRequest) => Promise<MenuItem>;
  updateMenu: (id: number, input: UpdateMenuRequest) => Promise<MenuItem | null>;
  deleteMenu: (id: number) => Promise<MenuDeleteResult>;
  listRoles: () => Promise<Role[]>;
  listRoleOptions: () => Promise<RoleOption[]>;
  findRoleByCode: (code: string) => Promise<Role | null>;
  createRole: (input: CreateRoleRequest) => Promise<Role>;
  updateRole: (id: number, input: UpdateRoleRequest) => Promise<Role | null>;
  deleteRole: (id: number) => Promise<RoleDeleteResult>;
}
