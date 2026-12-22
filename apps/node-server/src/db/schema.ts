import {
  bigint,
  boolean,
  char,
  index,
  int,
  mysqlTable,
  primaryKey,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core';
import type { MenuType, UserRole, UserStatus } from '@aurora/shared';

export const nodeUsers = mysqlTable(
  'node_users',
  {
    id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
    username: varchar('username', { length: 32 }).notNull(),
    displayName: varchar('display_name', { length: 50 }).notNull(),
    email: varchar('email', { length: 100 }).notNull(),
    department: varchar('department', { length: 80 }).notNull(),
    role: varchar('role', { length: 16 }).$type<UserRole>().notNull().default('MEMBER'),
    status: varchar('status', { length: 16 }).$type<UserStatus>().notNull().default('ENABLED'),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    version: int('version').notNull().default(0),
    deleted: boolean('deleted').notNull().default(false),
    createdAt: timestamp('created_at', { mode: 'date', fsp: 6 }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { mode: 'date', fsp: 6 }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uk_node_users_username').on(table.username),
    uniqueIndex('uk_node_users_email').on(table.email),
    index('idx_node_users_department').on(table.department),
    index('idx_node_users_status').on(table.status),
  ],
);

export const nodeAuthSessions = mysqlTable(
  'node_auth_sessions',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: bigint('user_id', { mode: 'number' })
      .notNull()
      .references(() => nodeUsers.id, { onDelete: 'cascade' }),
    tokenHash: char('token_hash', { length: 64 }).notNull(),
    expiresAt: timestamp('expires_at', { mode: 'date', fsp: 6 }).notNull(),
    createdAt: timestamp('created_at', { mode: 'date', fsp: 6 }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uk_node_auth_sessions_token_hash').on(table.tokenHash),
    index('idx_node_auth_sessions_user_id').on(table.userId),
    index('idx_node_auth_sessions_expires_at').on(table.expiresAt),
  ],
);

export const nodeMenus = mysqlTable(
  'node_menus',
  {
    id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
    parentId: bigint('parent_id', { mode: 'number' }),
    name: varchar('name', { length: 64 }).notNull(),
    title: varchar('title', { length: 50 }).notNull(),
    path: varchar('path', { length: 160 }).notNull().default(''),
    icon: varchar('icon', { length: 50 }).notNull().default(''),
    type: varchar('type', { length: 16 }).$type<MenuType>().notNull(),
    permission: varchar('permission', { length: 100 }),
    sortOrder: int('sort_order').notNull().default(0),
    visible: boolean('visible').notNull().default(true),
    enabled: boolean('enabled').notNull().default(true),
    builtIn: boolean('built_in').notNull().default(false),
    createdAt: timestamp('created_at', { mode: 'date', fsp: 6 }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { mode: 'date', fsp: 6 }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uk_node_menus_name').on(table.name),
    index('idx_node_menus_parent_sort').on(table.parentId, table.sortOrder),
  ],
);

export const nodeRoles = mysqlTable(
  'node_roles',
  {
    id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
    code: varchar('code', { length: 32 }).notNull(),
    name: varchar('name', { length: 50 }).notNull(),
    description: varchar('description', { length: 200 }).notNull().default(''),
    builtIn: boolean('built_in').notNull().default(false),
    createdAt: timestamp('created_at', { mode: 'date', fsp: 6 }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { mode: 'date', fsp: 6 }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('uk_node_roles_code').on(table.code)],
);

export const nodeRoleMenus = mysqlTable(
  'node_role_menus',
  {
    roleId: bigint('role_id', { mode: 'number' })
      .notNull()
      .references(() => nodeRoles.id, { onDelete: 'cascade' }),
    menuId: bigint('menu_id', { mode: 'number' })
      .notNull()
      .references(() => nodeMenus.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({ columns: [table.roleId, table.menuId] }),
    index('idx_node_role_menus_menu_id').on(table.menuId),
  ],
);
