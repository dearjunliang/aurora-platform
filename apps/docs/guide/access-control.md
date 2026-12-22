# 认证与访问控制

平台把身份与平台管理集中在 **Shell 主应用**，Core 只保留业务页面。Node 服务同时执行 Cookie 会话校验与按钮级权限校验，前端隐藏按钮只是体验层，不是安全边界。

## 应用边界

| 应用  | 负责                                                                               | 不负责                                |
| ----- | ---------------------------------------------------------------------------------- | ------------------------------------- |
| Shell | 登录、会话恢复、路由守卫、动态菜单、用户、角色权限、菜单管理、个人信息、通知、退出 | Core 业务页面                         |
| Core  | 业务概览、运行设置等业务页面                                                       | 登录页、用户/认证 store、平台管理 API |
| Node  | `/auth`、`/users`、`/roles`、`/menus`、通知和权限码校验                            | Vue 页面和 Qiankun 装载               |

## 认证流程

1. Shell `/login` 调用 `POST /api/node/v1/auth/login`。
2. Node 校验密码并创建 8 小时会话；原始令牌只写入 HttpOnly Cookie，数据库保存 SHA-256 哈希。
3. Shell 进入受保护布局前恢复 `/auth/me`；未登录跳转 `/login?redirect=...`。
4. 登录后加载 `/menus/navigation`，取当前角色的菜单树与权限码集合。
5. 目标地址在当前角色页面路径中存在则进入，否则登录后落到第一个可访问页面；已登录访问无权限地址进入 `/403`。
6. Header 用户菜单支持个人信息、通知信息和退出；退出清理服务端会话、认证状态、导航状态和全局用户。

## RBAC 模型

- `node_menus`：目录、页面、按钮统一节点模型；`type` 为 `DIRECTORY | MENU | BUTTON`。
- `node_roles`：角色编码、名称、内置标记。
- `node_role_menus`：角色与菜单节点多对多，按钮级权限也通过该关联表授予。
- `node_users.role` 保存角色编码，支持内置 `ADMIN`、`MEMBER` 与 2–16 位自定义编码。
- `ADMIN` 始终拥有全部启用权限；内置角色/菜单不可删除，内置菜单不可改变路径和层级结构。
- 导航接口只返回目录和页面；按钮不进入菜单树，其权限码放入 `permissions` 数组。

## 菜单与接口

| 方法   | 路径                 | 权限                                                             |
| ------ | -------------------- | ---------------------------------------------------------------- |
| GET    | `/menus/navigation`  | 登录用户；返回当前角色导航与权限码                               |
| GET    | `/menus`             | `system:menu:view`；完整树含按钮节点                             |
| POST   | `/menus`             | `system:menu:create`                                             |
| PATCH  | `/menus/{id}`        | `system:menu:edit`                                               |
| DELETE | `/menus/{id}`        | `system:menu:delete`；有子节点或内置节点拒绝                     |
| GET    | `/roles`             | `system:role:view`                                               |
| GET    | `/roles/options`     | 登录用户；角色下拉选项                                           |
| POST   | `/roles`             | `system:role:create`                                             |
| PATCH  | `/roles/{id}`        | 元数据需 `system:role:edit`，修改菜单需 `system:role:permission` |
| DELETE | `/roles/{id}`        | `system:role:delete`；仍有用户使用则拒绝                         |
| POST   | `/users`             | `system:user:create`                                             |
| PATCH  | `/users/{id}/role`   | `system:user:role`；不能改自己角色                               |
| PATCH  | `/users/{id}/status` | `system:user:status`；不能停用自己                               |
| DELETE | `/users/{id}`        | `system:user:delete`；不能删除自己                               |

## 动态菜单与收缩

Shell 的 `SidebarMenuItem.vue` 递归渲染接口菜单，支持目录嵌套任意层级。`AppLayout.vue` 使用 `el-menu` 路由模式，当前路径来自 `route.path`；收缩状态写入 `aurora-menu-collapsed`。移动端侧栏恢复完整宽度，不沿用桌面收缩状态。

初始菜单包含三级目录：`系统管理 → 身份与权限 → 用户管理/角色权限/菜单管理`，按钮节点位于页面之下。管理员可在“菜单管理”新增节点，但新路径必须在 Shell 注册对应页面，否则会进入“页面不存在”。

## 新增按钮权限

1. 在 `packages/shared` 如有需要补充契约。
2. 在 Node 菜单种子中添加 `BUTTON` 节点与唯一权限码，或通过菜单管理创建。
3. 给角色勾选该按钮并保存。
4. 在 Node 路由写操作上使用 `requirePermission(rbacStore, 'module:resource:action')`。
5. Shell 页面用 `navigation.can('module:resource:action')` 控制按钮渲染。
6. API 测试同时验证：授权角色成功、未授权角色 403、按钮不出现在导航树中。

## 验证命令与边界

```bash
LOG_LEVEL=silent pnpm --filter @aurora/node-server test
pnpm --filter @aurora/shell typecheck
pnpm --filter @aurora/shell build
pnpm --filter @aurora/core build
```

真实 MySQL 启动时默认执行 `0001_create_rbac.sql`，并增量补齐内置菜单/角色。内存模式用于自动化测试；发布前仍需在相同 MySQL 版本执行迁移并验证真实角色授权。
