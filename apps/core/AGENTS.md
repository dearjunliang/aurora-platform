# AGENTS.md — apps/core

先读 [根级上下文](../../AGENTS.md)。Core 是纯业务子应用；登录、用户、角色权限、菜单、个人信息与通知全部属于 Shell。

## 职责边界

- 只负责：业务概览、运行设置，以及未来的领域业务页面。
- `src` 中不应再出现登录页、用户管理页、认证 store、用户/认证 API 或路由守卫；这些代码已迁出。
- 不调用 Java `/api/v1`。未来业务接口继续走 Node `/api/node/v1`；认证和页面访问由 Shell 负责。

## 关键文件

| 文件                          | 作用                                                 |
| ----------------------------- | ---------------------------------------------------- |
| `src/router/index.ts`         | 仅注册业务页面 `/dashboard`、`/settings`，无认证守卫 |
| `src/pages/DashboardPage.vue` | 业务概览                                             |
| `src/pages/SettingsPage.vue`  | 运行参数与微前端契约                                 |
| `src/micro/lifecycle.ts`      | 独立/集成 base、Pinia、全局主题、`core-standalone`   |
| `src/micro/context.ts`        | 读取 Shell 注入的全局状态 Actions                    |
| `src/layouts/CoreLayout.vue`  | 业务页签与独立主题控件，无登录/用户/退出             |

专题资料按需读：[访问控制与菜单](../docs/guide/access-control.md)、[主题与滚动](../docs/guide/ui-preferences.md)。

## 不可破坏的约束

- Core 路由只保留业务页；新增业务页面由 Shell `/menus/navigation` 对应 MENU 节点和角色授权决定是否出现在导航中。Shell 守卫会按页面路径校验 `/core/*`。
- 集成模式下 Core 不应重复提供登录、退出、用户下拉或全局认证守卫。
- 不自行请求 `/users`、`/roles`、`/menus` 平台管理接口；业务 API 如需权限，由 Node 使用 Cookie 会话与权限码校验。
- 主题只读 `GlobalStateActions.theme` 并应用，不自行改变 Shell 的认证状态；独立模式保留主题切换，但不实现登录。
- 集成模式不创建纵向滚动容器，由 Shell `.workspace__main` 承担；独立模式仅 `.core-app__main` 滚动。
- 不 import Shell 私有源码；继续直接导出 ESM 生命周期并保留生产全局兜底。

## 新增业务页面

1. 在 `src/pages` 创建页面，`src/router` 注册路径。
2. 在 `CoreLayout` 增加业务页签（如产品需要）。
3. 在 Node 菜单种子/管理页配置对应 `/core/...` 路径与权限，并分配给角色。
4. 从 Shell `/core/...` 验证授权、刷新、主题、滚动；未授权角色应被 Shell 守卫拦截或看不到菜单。

## 验证

```bash
pnpm --filter @aurora/ui build
pnpm --filter @aurora/core typecheck
pnpm --filter @aurora/core build
pnpm lint
```

检查 Core 源码不含 `LoginPage`、`UsersPage`、`useAuthStore`、`api/auth`、`api/user`。涉及微前端时启动 Shell 与 Core，验证管理员可通过菜单进入且 Core 内无登录/退出控件。完成时注明业务变更、菜单/权限配置需求与验证结果。
