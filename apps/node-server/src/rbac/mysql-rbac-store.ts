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
import { asc, eq, sql } from 'drizzle-orm';
import { drizzle, type MySql2Database } from 'drizzle-orm/mysql2';
import type { Pool } from 'mysql2/promise';
import { buildMenuTree, createNavigation } from './menu-utils.js';
import {
  DuplicateMenuError,
  DuplicateRoleError,
  type MenuDeleteResult,
  type RbacStore,
  type RoleDeleteResult,
} from './rbac-store.js';
import { MEMBER_MENU_NAMES, MENU_SEEDS, ROLE_SEEDS } from './seed.js';
import { nodeMenus, nodeRoleMenus, nodeRoles } from '../db/schema.js';

type MenuRow = typeof nodeMenus.$inferSelect;
type RoleRow = typeof nodeRoles.$inferSelect;

function toMenu(row: MenuRow): MenuItem {
  return {
    id: row.id,
    parentId: row.parentId ?? null,
    name: row.name,
    title: row.title,
    path: row.path,
    icon: row.icon,
    type: row.type,
    permission: row.permission ?? null,
    sortOrder: row.sortOrder,
    visible: row.visible,
    enabled: row.enabled,
    builtIn: row.builtIn,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function isDuplicate(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'code' in error && error.code === 'ER_DUP_ENTRY'
  );
}

export class MysqlRbacStore implements RbacStore {
  private readonly db: MySql2Database;

  constructor(pool: Pool) {
    this.db = drizzle({ client: pool });
  }

  async initialize(): Promise<void> {
    await this.seedMenus();
    const roleCount = await this.db.select({ count: sql<number>`count(*)` }).from(nodeRoles);
    if (Number(roleCount[0]?.count ?? 0) === 0) await this.seedRoles();
  }

  private async seedMenus(): Promise<Map<string, number>> {
    const byName = new Map<string, number>();
    for (const seed of MENU_SEEDS) {
      const parentId = seed.parentName ? (byName.get(seed.parentName) ?? null) : null;
      const existing = await this.db
        .select({ id: nodeMenus.id })
        .from(nodeMenus)
        .where(eq(nodeMenus.name, seed.name))
        .limit(1);
      if (existing[0]) {
        byName.set(seed.name, existing[0].id);
        await this.db.update(nodeMenus).set({ parentId }).where(eq(nodeMenus.id, existing[0].id));
        continue;
      }
      await this.db.insert(nodeMenus).values({
        parentId,
        name: seed.name,
        title: seed.title,
        path: seed.path,
        icon: seed.icon,
        type: seed.type,
        permission: seed.permission,
        sortOrder: seed.sortOrder,
        builtIn: true,
      });
      const rows = await this.db
        .select({ id: nodeMenus.id })
        .from(nodeMenus)
        .where(eq(nodeMenus.name, seed.name))
        .limit(1);
      if (rows[0]) byName.set(seed.name, rows[0].id);
    }
    return byName;
  }

  private async seedRoles(): Promise<void> {
    const menus = await this.allMenuRows();
    const byName = new Map(menus.map((menu) => [menu.name, menu.id]));
    for (const seed of ROLE_SEEDS) {
      await this.db.insert(nodeRoles).values({ ...seed, builtIn: true });
      const roleRows = await this.db
        .select()
        .from(nodeRoles)
        .where(eq(nodeRoles.code, seed.code))
        .limit(1);
      const role = roleRows[0];
      if (!role) continue;
      const menuIds =
        seed.code === 'ADMIN'
          ? menus.map((menu) => menu.id)
          : MEMBER_MENU_NAMES.map((name) => byName.get(name)).filter(
              (id): id is number => id !== undefined,
            );
      if (menuIds.length > 0) {
        await this.db
          .insert(nodeRoleMenus)
          .values(menuIds.map((menuId) => ({ roleId: role.id, menuId })));
      }
    }
  }

  private async allMenuRows(): Promise<MenuRow[]> {
    return this.db.select().from(nodeMenus).orderBy(asc(nodeMenus.sortOrder), asc(nodeMenus.id));
  }

  private async allMenus(): Promise<MenuItem[]> {
    return (await this.allMenuRows()).map(toMenu);
  }

  private async assignedMenuIds(role: RoleRow): Promise<number[]> {
    if (role.code === 'ADMIN') return (await this.allMenuRows()).map((menu) => menu.id);
    const rows = await this.db
      .select({ menuId: nodeRoleMenus.menuId })
      .from(nodeRoleMenus)
      .where(eq(nodeRoleMenus.roleId, role.id));
    return rows.map((row) => row.menuId);
  }

  private async toRole(role: RoleRow): Promise<Role> {
    return {
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      builtIn: role.builtIn,
      menuIds: await this.assignedMenuIds(role),
      createdAt: role.createdAt.toISOString(),
      updatedAt: role.updatedAt.toISOString(),
    };
  }

  async listMenus(): Promise<MenuItem[]> {
    return buildMenuTree(await this.allMenus());
  }

  async getNavigation(roleCode: string): Promise<NavigationResponse> {
    const rows = await this.db
      .select()
      .from(nodeRoles)
      .where(eq(nodeRoles.code, roleCode))
      .limit(1);
    const role = rows[0];
    const menus = await this.allMenus();
    if (!role) return { menus: [], permissions: [] };
    return createNavigation(menus, role.code, new Set(await this.assignedMenuIds(role)));
  }

  async createMenu(input: CreateMenuRequest): Promise<MenuItem> {
    try {
      await this.db.insert(nodeMenus).values({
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
      });
    } catch (error) {
      if (isDuplicate(error)) throw new DuplicateMenuError();
      throw error;
    }
    const rows = await this.db
      .select()
      .from(nodeMenus)
      .where(eq(nodeMenus.name, input.name))
      .limit(1);
    if (!rows[0]) throw new Error('Created menu could not be reloaded');
    return toMenu(rows[0]);
  }

  async updateMenu(id: number, input: UpdateMenuRequest): Promise<MenuItem | null> {
    const changes: Partial<typeof nodeMenus.$inferInsert> = { updatedAt: new Date() };
    if (input.title !== undefined) changes.title = input.title;
    if (input.path !== undefined) changes.path = input.path;
    if (input.icon !== undefined) changes.icon = input.icon;
    if (input.permission !== undefined) changes.permission = input.permission || null;
    if (input.sortOrder !== undefined) changes.sortOrder = input.sortOrder;
    if (input.visible !== undefined) changes.visible = input.visible;
    if (input.enabled !== undefined) changes.enabled = input.enabled;
    const result = await this.db.update(nodeMenus).set(changes).where(eq(nodeMenus.id, id));
    if (Number((result[0] as { affectedRows?: number }).affectedRows ?? 0) !== 1) return null;
    const rows = await this.db.select().from(nodeMenus).where(eq(nodeMenus.id, id)).limit(1);
    return rows[0] ? toMenu(rows[0]) : null;
  }

  async deleteMenu(id: number): Promise<MenuDeleteResult> {
    const rows = await this.db.select().from(nodeMenus).where(eq(nodeMenus.id, id)).limit(1);
    const menu = rows[0];
    if (!menu) return 'not_found';
    if (menu.builtIn) return 'built_in';
    const children = await this.db
      .select({ id: nodeMenus.id })
      .from(nodeMenus)
      .where(eq(nodeMenus.parentId, id))
      .limit(1);
    if (children[0]) return 'has_children';
    await this.db.delete(nodeRoleMenus).where(eq(nodeRoleMenus.menuId, id));
    await this.db.delete(nodeMenus).where(eq(nodeMenus.id, id));
    return 'ok';
  }

  async listRoles(): Promise<Role[]> {
    const rows = await this.db.select().from(nodeRoles).orderBy(asc(nodeRoles.id));
    return Promise.all(rows.map((role) => this.toRole(role)));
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
    const rows = await this.db.select().from(nodeRoles).where(eq(nodeRoles.code, code)).limit(1);
    return rows[0] ? this.toRole(rows[0]) : null;
  }

  async createRole(input: CreateRoleRequest): Promise<Role> {
    try {
      await this.db.insert(nodeRoles).values({
        code: input.code,
        name: input.name,
        description: input.description ?? '',
        builtIn: false,
      });
    } catch (error) {
      if (isDuplicate(error)) throw new DuplicateRoleError();
      throw error;
    }
    const role = await this.findRoleByCode(input.code);
    if (!role) throw new Error('Created role could not be reloaded');
    if (input.menuIds?.length) {
      const validIds = new Set((await this.allMenuRows()).map((menu) => menu.id));
      const rows = [...new Set(input.menuIds)].filter((id) => validIds.has(id));
      if (rows.length > 0)
        await this.db
          .insert(nodeRoleMenus)
          .values(rows.map((menuId) => ({ roleId: role.id, menuId })));
    }
    return (await this.findRoleByCode(input.code)) ?? role;
  }

  async updateRole(id: number, input: UpdateRoleRequest): Promise<Role | null> {
    const rows = await this.db.select().from(nodeRoles).where(eq(nodeRoles.id, id)).limit(1);
    const current = rows[0];
    if (!current) return null;
    const changes: Partial<typeof nodeRoles.$inferInsert> = { updatedAt: new Date() };
    if (input.name !== undefined) changes.name = input.name;
    if (input.description !== undefined) changes.description = input.description;
    await this.db.update(nodeRoles).set(changes).where(eq(nodeRoles.id, id));
    if (input.menuIds !== undefined && current.code !== 'ADMIN') {
      const validIds = new Set((await this.allMenuRows()).map((menu) => menu.id));
      const nextIds = [...new Set(input.menuIds)].filter((menuId) => validIds.has(menuId));
      await this.db.delete(nodeRoleMenus).where(eq(nodeRoleMenus.roleId, id));
      if (nextIds.length > 0)
        await this.db
          .insert(nodeRoleMenus)
          .values(nextIds.map((menuId) => ({ roleId: id, menuId })));
    }
    const updated = await this.db.select().from(nodeRoles).where(eq(nodeRoles.id, id)).limit(1);
    return updated[0] ? this.toRole(updated[0]) : null;
  }

  async deleteRole(id: number): Promise<RoleDeleteResult> {
    const rows = await this.db.select().from(nodeRoles).where(eq(nodeRoles.id, id)).limit(1);
    const role = rows[0];
    if (!role) return 'not_found';
    if (role.builtIn) return 'built_in';
    await this.db.delete(nodeRoleMenus).where(eq(nodeRoleMenus.roleId, id));
    await this.db.delete(nodeRoles).where(eq(nodeRoles.id, id));
    return 'ok';
  }
}
