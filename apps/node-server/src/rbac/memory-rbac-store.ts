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
import { buildMenuTree, createNavigation } from './menu-utils.js';
import {
  DuplicateMenuError,
  DuplicateRoleError,
  type MenuDeleteResult,
  type RbacStore,
  type RoleDeleteResult,
} from './rbac-store.js';
import { MEMBER_MENU_NAMES, MENU_SEEDS, ROLE_SEEDS } from './seed.js';

type StoredRole = Omit<Role, 'menuIds'>;

function nowIso(): string {
  return new Date().toISOString();
}

export class MemoryRbacStore implements RbacStore {
  private readonly menus = new Map<number, MenuItem>();
  private readonly roles = new Map<number, StoredRole>();
  private readonly roleMenus = new Map<number, Set<number>>();
  private nextMenuId = 1;
  private nextRoleId = 1;

  constructor() {
    const byName = new Map<string, number>();
    const timestamp = nowIso();
    for (const seed of MENU_SEEDS) {
      const id = this.nextMenuId++;
      this.menus.set(id, {
        id,
        parentId: seed.parentName ? (byName.get(seed.parentName) ?? null) : null,
        name: seed.name,
        title: seed.title,
        path: seed.path,
        icon: seed.icon,
        type: seed.type,
        permission: seed.permission,
        sortOrder: seed.sortOrder,
        visible: true,
        enabled: true,
        builtIn: true,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      byName.set(seed.name, id);
    }
    for (const seed of ROLE_SEEDS) {
      const id = this.nextRoleId++;
      this.roles.set(id, {
        id,
        ...seed,
        builtIn: true,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      const assigned =
        seed.code === 'ADMIN'
          ? [...this.menus.keys()]
          : MEMBER_MENU_NAMES.map((name) => byName.get(name)).filter(
              (id): id is number => id !== undefined,
            );
      this.roleMenus.set(id, new Set(assigned));
    }
  }

  private allMenus(): MenuItem[] {
    return [...this.menus.values()].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
  }

  private toRole(role: StoredRole): Role {
    const ids =
      role.code === 'ADMIN' ? [...this.menus.keys()] : [...(this.roleMenus.get(role.id) ?? [])];
    return { ...role, menuIds: ids.filter((id) => this.menus.has(id)) };
  }

  async listMenus(): Promise<MenuItem[]> {
    return buildMenuTree(this.allMenus());
  }

  async getNavigation(roleCode: string): Promise<NavigationResponse> {
    const role = [...this.roles.values()].find((item) => item.code === roleCode);
    if (!role) return { menus: [], permissions: [] };
    return createNavigation(
      this.allMenus(),
      role.code,
      role.code === 'ADMIN'
        ? new Set(this.menus.keys())
        : (this.roleMenus.get(role.id) ?? new Set()),
    );
  }

  async createMenu(input: CreateMenuRequest): Promise<MenuItem> {
    if ([...this.menus.values()].some((item) => item.name === input.name))
      throw new DuplicateMenuError();
    const id = this.nextMenuId++;
    const timestamp = nowIso();
    const item: MenuItem = {
      id,
      parentId: input.parentId ?? null,
      name: input.name,
      title: input.title,
      path: input.path ?? '',
      icon: input.icon ?? '',
      type: input.type,
      permission: input.permission ?? null,
      sortOrder: input.sortOrder ?? 0,
      visible: input.visible ?? true,
      enabled: input.enabled ?? true,
      builtIn: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.menus.set(id, item);
    return { ...item };
  }

  async updateMenu(id: number, input: UpdateMenuRequest): Promise<MenuItem | null> {
    const current = this.menus.get(id);
    if (!current) return null;
    const updated: MenuItem = {
      ...current,
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.path !== undefined ? { path: input.path } : {}),
      ...(input.icon !== undefined ? { icon: input.icon } : {}),
      ...(input.permission !== undefined ? { permission: input.permission || null } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(input.visible !== undefined ? { visible: input.visible } : {}),
      ...(input.enabled !== undefined ? { enabled: input.enabled } : {}),
      updatedAt: nowIso(),
    };
    this.menus.set(id, updated);
    return { ...updated };
  }

  async deleteMenu(id: number): Promise<MenuDeleteResult> {
    const current = this.menus.get(id);
    if (!current) return 'not_found';
    if (current.builtIn) return 'built_in';
    if ([...this.menus.values()].some((item) => item.parentId === id)) return 'has_children';
    this.menus.delete(id);
    for (const assigned of this.roleMenus.values()) assigned.delete(id);
    return 'ok';
  }

  async listRoles(): Promise<Role[]> {
    return [...this.roles.values()].sort((a, b) => a.id - b.id).map((role) => this.toRole(role));
  }

  async listRoleOptions(): Promise<RoleOption[]> {
    return (await this.listRoles()).map(({ id, code, name, builtIn }) => ({
      id,
      code,
      name,
      builtIn,
    }));
  }

  async findRoleByCode(code: string): Promise<Role | null> {
    const role = [...this.roles.values()].find((item) => item.code === code);
    return role ? this.toRole(role) : null;
  }

  async createRole(input: CreateRoleRequest): Promise<Role> {
    if ([...this.roles.values()].some((role) => role.code === input.code))
      throw new DuplicateRoleError();
    const id = this.nextRoleId++;
    const timestamp = nowIso();
    const role: StoredRole = {
      id,
      code: input.code,
      name: input.name,
      description: input.description ?? '',
      builtIn: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.roles.set(id, role);
    this.roleMenus.set(
      id,
      new Set((input.menuIds ?? []).filter((menuId) => this.menus.has(menuId))),
    );
    return this.toRole(role);
  }

  async updateRole(id: number, input: UpdateRoleRequest): Promise<Role | null> {
    const current = this.roles.get(id);
    if (!current) return null;
    const updated: StoredRole = {
      ...current,
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      updatedAt: nowIso(),
    };
    this.roles.set(id, updated);
    if (input.menuIds !== undefined && updated.code !== 'ADMIN') {
      this.roleMenus.set(id, new Set(input.menuIds.filter((menuId) => this.menus.has(menuId))));
    }
    return this.toRole(updated);
  }

  async deleteRole(id: number): Promise<RoleDeleteResult> {
    const current = this.roles.get(id);
    if (!current) return 'not_found';
    if (current.builtIn) return 'built_in';
    this.roles.delete(id);
    this.roleMenus.delete(id);
    return 'ok';
  }
}
