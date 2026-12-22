import type { MenuType } from '@aurora/shared';

export interface MenuSeed {
  name: string;
  parentName: string | null;
  title: string;
  path: string;
  icon: string;
  type: MenuType;
  permission: string | null;
  sortOrder: number;
}

export interface RoleSeed {
  code: string;
  name: string;
  description: string;
}

export const ROLE_SEEDS: RoleSeed[] = [
  { code: 'ADMIN', name: '系统管理员', description: '拥有全部菜单、按钮与系统管理权限' },
  { code: 'MEMBER', name: '普通成员', description: '可访问平台概览、架构与核心业务页面' },
];

export const MENU_SEEDS: MenuSeed[] = [
  {
    name: 'dashboard',
    parentName: null,
    title: '运行总览',
    path: '/',
    icon: 'Odometer',
    type: 'MENU',
    permission: 'dashboard:view',
    sortOrder: 10,
  },
  {
    name: 'architecture',
    parentName: null,
    title: '架构地图',
    path: '/architecture',
    icon: 'Connection',
    type: 'MENU',
    permission: 'architecture:view',
    sortOrder: 20,
  },
  {
    name: 'core',
    parentName: null,
    title: '核心业务',
    path: '/core',
    icon: 'Grid',
    type: 'DIRECTORY',
    permission: 'core:view',
    sortOrder: 30,
  },
  {
    name: 'core-dashboard',
    parentName: 'core',
    title: '业务概览',
    path: '/core/dashboard',
    icon: 'DataBoard',
    type: 'MENU',
    permission: 'core:dashboard:view',
    sortOrder: 31,
  },
  {
    name: 'core-settings',
    parentName: 'core',
    title: '运行设置',
    path: '/core/settings',
    icon: 'Setting',
    type: 'MENU',
    permission: 'core:settings:view',
    sortOrder: 32,
  },
  {
    name: 'system',
    parentName: null,
    title: '系统管理',
    path: '/system',
    icon: 'Tools',
    type: 'DIRECTORY',
    permission: 'system:view',
    sortOrder: 40,
  },
  {
    name: 'system-access',
    parentName: 'system',
    title: '身份与权限',
    path: '/system/access',
    icon: 'Lock',
    type: 'DIRECTORY',
    permission: 'system:access:view',
    sortOrder: 405,
  },
  {
    name: 'system-users',
    parentName: 'system-access',
    title: '用户管理',
    path: '/system/users',
    icon: 'User',
    type: 'MENU',
    permission: 'system:user:view',
    sortOrder: 41,
  },
  {
    name: 'btn-user-create',
    parentName: 'system-users',
    title: '新增用户',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:user:create',
    sortOrder: 411,
  },
  {
    name: 'btn-user-role',
    parentName: 'system-users',
    title: '分配角色',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:user:role',
    sortOrder: 412,
  },
  {
    name: 'btn-user-status',
    parentName: 'system-users',
    title: '启停用用户',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:user:status',
    sortOrder: 413,
  },
  {
    name: 'btn-user-delete',
    parentName: 'system-users',
    title: '删除用户',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:user:delete',
    sortOrder: 414,
  },
  {
    name: 'system-roles',
    parentName: 'system-access',
    title: '角色权限',
    path: '/system/roles',
    icon: 'Key',
    type: 'MENU',
    permission: 'system:role:view',
    sortOrder: 42,
  },
  {
    name: 'btn-role-create',
    parentName: 'system-roles',
    title: '新增角色',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:role:create',
    sortOrder: 421,
  },
  {
    name: 'btn-role-edit',
    parentName: 'system-roles',
    title: '编辑角色',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:role:edit',
    sortOrder: 422,
  },
  {
    name: 'btn-role-permission',
    parentName: 'system-roles',
    title: '配置权限',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:role:permission',
    sortOrder: 423,
  },
  {
    name: 'btn-role-delete',
    parentName: 'system-roles',
    title: '删除角色',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:role:delete',
    sortOrder: 424,
  },
  {
    name: 'system-menus',
    parentName: 'system-access',
    title: '菜单管理',
    path: '/system/menus',
    icon: 'Menu',
    type: 'MENU',
    permission: 'system:menu:view',
    sortOrder: 43,
  },
  {
    name: 'btn-menu-create',
    parentName: 'system-menus',
    title: '新增菜单',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:menu:create',
    sortOrder: 431,
  },
  {
    name: 'btn-menu-edit',
    parentName: 'system-menus',
    title: '编辑菜单',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:menu:edit',
    sortOrder: 432,
  },
  {
    name: 'btn-menu-delete',
    parentName: 'system-menus',
    title: '删除菜单',
    path: '',
    icon: '',
    type: 'BUTTON',
    permission: 'system:menu:delete',
    sortOrder: 433,
  },
];

export const MEMBER_MENU_NAMES = [
  'dashboard',
  'architecture',
  'core',
  'core-dashboard',
  'core-settings',
] as const;
