# 开发指南

## 新增一个共享组件

以 `AuExample.vue` 为例：

1. 在 `packages/ui/src/components` 创建组件，使用 `<script setup lang="ts">`。
2. 在组件的普通 `<script lang="ts">` 块中定义并导出 Props 类型，再由 `packages/ui/src/types.ts` 集中转出；Vite 8 下不要让 `defineProps` 依赖跨文件类型解析。
3. 在 `packages/ui/src/index.ts` 注册全局组件并添加命名导出。
4. 样式使用 `au-example__element` BEM 命名和现有 CSS 变量。
5. 在 `packages/ui/tests` 添加交互、属性和可访问性测试。
6. 在 `apps/docs/components` 添加在线示例和 Props / Slots / Events 表。
7. 把文档页加入 `.vitepress/config.ts` 的组件侧栏。
8. 执行 UI 测试、类型检查、构建和文档构建。

公共组件不直接请求业务 API，不硬编码某个应用路由，不引入 Pinia 单例。

## 新增一个 Core 业务页面

1. 在 `apps/core/src/pages` 创建页面。
2. 在 `apps/core/src/router/index.ts` 注册内部业务路径与 `meta.title`；Core 路由不添加登录或认证守卫。
3. 在 `CoreLayout.vue` 添加业务页签（如产品需要）。
4. 在 `apps/node-server/src/rbac/seed.ts` 或菜单管理页面添加对应 `MENU` 节点，例如路径 `/core/your-page` 与权限码 `core:your-page:view`；需要按钮时在页面下添加 `BUTTON` 节点。
5. 在角色权限页面把新页面/按钮授权给相应角色。
6. 分别访问 Core 独立路径 `/your-page`（仅验证业务页面）和 Shell 集成路径 `/core/your-page`，确认未授权角色被 Shell 守卫拦截或导航不可见，并验证刷新、前进后退与重新进入。

Shell 不需要逐页登记业务子页面，但 `/core/*` 的访问前提是当前角色在 `/menus/navigation` 中拥有对应页面路径。

## 新增一个 Node API

1. 在 `packages/shared/src/types` 定义请求、响应和查询类型，并更新共享包导出。
2. 在 `apps/node-server/src/routes` 添加或修改路由，使用 Zod 校验所有外部输入。
3. 数据访问放在 `repository/`（用户/通知）或 `rbac/`（菜单/角色）仓储，同时实现内存与 MySQL 版本时保持 `UserStore` / `RbacStore` 契约一致。
4. 需要登录或按钮权限时，在路由或路由组上使用 `requireAuth` / `requirePermission(rbacStore, 'module:resource:action')`；`requirePermission` 依赖已注入的 `res.locals.currentUser`。
5. 成功与失败统一使用 `sendOk` / `sendError`，保留请求 traceId。
6. 涉及表结构时修改 `src/db/schema.ts` 并新增递增 Drizzle 迁移；每条 DDL 之间写 `--> statement-breakpoint`，不要修改已执行迁移。
7. 在 `apps/node-server/tests` 增加 Supertest 用例，至少覆盖成功、校验失败、匿名/未授权和资源不存在。
8. 在 `apps/shell/src/api` 添加前端函数，由 Shell 页面或 Core 业务页面消费；按钮显隐用 `navigation.can(...)`，但服务端权限校验不可省略。
9. 更新 `guide/node-server.md` 与 `reference/api.md`；权限码或页面路径变化时同步 `guide/access-control.md`。

新增持久化仓储时保留 `createApp({ repository, userStore, rbacStore })` 的注入入口，不在测试中写死数据库连接。Java `/api/v1` 仅作为独立遗留示例，不是新增前端接口的落点。

## 修改 Node 通知 API

1. 在 `packages/shared/src/types/notification.ts` 更新领域契约。
2. 在 `apps/node-server/src/routes/notifications.ts` 修改路由，使用 Zod 校验所有外部输入。
3. 通知数据访问放在 `repository/notification-repository.ts`，不要在路由里直接操作全局 Map。
4. 成功与失败统一使用 `sendOk` / `sendError`，保留请求 traceId。
5. 在 `tests/notifications.test.ts` 增加 Supertest 用例，至少覆盖成功、校验失败和资源不存在。
6. 更新 `guide/node-server.md` 与 `reference/api.md`。

## 新增一个微前端子应用

使用 `apps/core` 作为结构参考，但不要复制整个仓库配置。新应用只保留自身依赖，通过 `catalog:` 复用统一技术版本。完成后按微前端检查单验证双模式。

## 代码风格

- Vue / TypeScript 使用 2 空格，Java / SQL 使用 4 空格。
- TypeScript 开启 `strict`、未使用变量检查和 `verbatimModuleSyntax`。
- 类型导入使用 `import type`。
- 异步 UI 必须考虑 `loading`、空状态和错误状态。
- 不在提交中写入真实个人数据、账号、密钥或内部受限资料。

## 提交前检查

遵循 [GitHub Flow 与提交规范](git-workflow.md)：先创建 `<type>/<kebab-case>` 分支，提交信息使用 Conventional Commits，PR 使用仓库模板。

```bash
pnpm validate:branch
pnpm verify:quick     # format:check + lint + typecheck
pnpm test:all
pnpm build:all
```

只修改公共组件时，也必须至少构建 Shell、Core 和 Docs，因为三者都是消费方。Turbo 的依赖拓扑会自动完成这部分工作。
