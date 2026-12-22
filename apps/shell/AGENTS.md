# AGENTS.md — apps/shell

先读 [根级上下文](../../AGENTS.md)。本应用是平台入口，负责认证、权限、系统管理与 Qiankun 编排；业务页面留在 Core。

## 职责边界

- 负责：登录/会话、路由守卫、动态菜单、用户管理、角色权限、菜单管理、个人信息、通知抽屉、主题、微应用装载。
- 不负责：Core 业务页面、Java API、直接操作共享数据库。
- `apps/core` 不再包含登录页、用户页、认证 store 或用户 API；不要把这些逻辑重新加回 Core。

## 关键文件

| 文件                                          | 作用                                                  |
| --------------------------------------------- | ----------------------------------------------------- |
| `src/api/*`、`src/stores/auth.ts`             | Cookie 登录、`/auth/me` 恢复、用户/角色/菜单/通知 API |
| `src/stores/navigation.ts`                    | 导航树、页面路径与按钮权限集合，按角色加载            |
| `src/router/index.ts`                         | 公共 `/login`、受保护布局、按接口菜单路径判定可访问性 |
| `src/pages/LoginPage.vue`                     | 登录表单，登录后进入目标页或首个可访问菜单            |
| `src/pages/UsersPage.vue`                     | 分页/新增/角色分配/启停用/删除，按钮按权限显示        |
| `src/pages/RolesPage.vue`                     | 角色 CRUD、目录/页面/按钮树权限配置                   |
| `src/pages/MenusPage.vue`                     | 目录/页面/按钮节点管理与排序、可见、启用状态          |
| `src/layouts/AppLayout.vue`                   | 动态递归菜单、侧栏收缩、头部用户下拉、通知抽屉        |
| `src/components/SidebarMenuItem.vue`          | 任意层级目录/菜单递归渲染                             |
| `src/micro/apps.ts`、`pages/MicroAppPage.vue` | Qiankun 3 `loadMicroApp` 装载与卸载                   |

专题资料按需读：[访问控制与菜单](../docs/guide/access-control.md)、[微前端设计](../docs/guide/micro-frontend.md)、[主题与滚动](../docs/guide/ui-preferences.md)。

## 不可破坏的约束

- `/api/node/v1` 请求必须带 Cookie；原始令牌不写入状态、localStorage 或日志。401 事件清理 auth 与 navigation。
- 未登录只能访问 `/login`；受保护页面按 `/menus/navigation` 返回的**页面路径**放行，未授权进入 `/403`，不能只看前端隐藏。
- 按钮通过 `navigation.can(permission)` 控制显示；服务端仍按权限码返回 403，不能只靠隐藏按钮。
- `ADMIN` 固定全部权限；内置角色/菜单不可删除，内置菜单不可改路由路径或结构。权限码与路径变更必须同步菜单种子、Shell 路由与 Node 权限校验。
- 菜单 API 只返回目录/页面；按钮权限放在 `permissions` 集合。递归菜单至少保持三级兼容，收缩状态持久化在 `aurora-menu-collapsed`。
- Shell 是唯一认证来源；`GlobalState.user` 由登录状态同步给 Core，退出/失效恢复为访客。
- Qiankun 3 必须使用真实 `HTMLElement` 与 `loadMicroApp`；不恢复旧 `window.proxy` 插件。
- 窗口不滚动，纵向滚动只属于 `.workspace__main`；主题令牌来自 `@aurora/ui`。

## 验证

```bash
pnpm --filter @aurora/ui build
pnpm --filter @aurora/shell typecheck
pnpm --filter @aurora/shell build
pnpm lint
```

认证、权限或菜单变更必须启动真实 Node 与 Shell/Core，至少验证：匿名拦截、登录回跳、多级导航、收起/展开、受限角色只有对应菜单与按钮、角色授权保存、个人信息、通知、退出。真实 MySQL 路径需同时跑 `npm run dev` in `apps/node-server`，不能仅以内存测试代替。

完成时说明：验证了哪些角色/页面/按钮、是否执行新增迁移、真实 MySQL 是否验证、Core 是否仍不依赖认证代码。
