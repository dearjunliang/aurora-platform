# AGENTS.md — apps/node-server

先读 [根级上下文](../../AGENTS.md)。本应用是 Shell/Core 当前唯一后端，不是“可选通知示例”。

## 职责与边界

- 负责：`/api/node/v1` 下的认证、RBAC、用户、通知、系统健康；MySQL 持久化和内存验收实现。
- 技术：Express 5.3、TypeScript 6、Drizzle 0.45、mysql2、Zod 4、cookie-parser、Pino。
- 不负责：页面、Qiankun 生命周期、Java 表或前端静态资源。
- `NODE_DATA_DRIVER=mysql` 是正式路径；`memory` 只用于测试/无 MySQL 验收并在日志中警告。
- `NODE_DB_URL` 只接受标准 `mysql://USER:PASSWORD@HOST:3306/DATABASE`，由 `src/db/config.ts` 校验；不要硬编码账号密码、输出 `process.env` 或使用 JDBC URL。
- 环境加载统一调用 `src/env.ts` 的 `loadNodeEnvironment()`，优先级为系统环境变量 > 应用本地 `.env` > 根 `.env`；启动与迁移 CLI 不要各自重复实现路径。

## 关键文件

| 文件                               | 作用                                                                              |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| `src/app.ts`                       | 中间件顺序、Pino 脱敏、路由和依赖注入                                             |
| `src/routes/auth.ts`               | 登录、`me`、退出与 HttpOnly Cookie                                                |
| `src/routes/users.ts`              | 用户分页/新增/角色分配/启停用，按钮权限校验                                       |
| `src/routes/menus.ts` / `roles.ts` | 菜单树、导航与按钮权限、角色授权 CRUD                                             |
| `src/rbac/`                        | 菜单/角色种子、树构建、内存与 MySQL 仓储                                          |
| `src/middleware/auth.ts`           | Cookie 会话认证、管理员/按钮权限拦截                                              |
| `src/auth/password.ts`             | scrypt、随机盐、恒定时间比较、令牌哈希                                            |
| `src/repository/user-store.ts`     | 仓储契约；内存与 MySQL 实现共用                                                   |
| `src/db/schema.ts`                 | `node_users`、`node_auth_sessions`、`node_menus`、`node_roles`、`node_role_menus` |
| `src/db/mysql-user-store.ts`       | Drizzle 查询、版本递增、逻辑删除、会话联表                                        |
| `src/db/migrate.ts` / `drizzle/`   | 迁移执行与历史文件                                                                |
| `src/db/config.ts`                 | 标准 MySQL URL 校验，避免 JDBC 与默认系统用户误用                                 |
| `tests/auth-users.test.ts`         | 认证与用户的 API 集成测试                                                         |
| `tests/rbac.test.ts`               | 导航、菜单/角色与按钮权限测试                                                     |
| `tests/migration-files.test.ts`    | 迁移语法与 `statement-breakpoint` 检查                                            |

专题资料：[Node 服务指南](../docs/guide/node-server.md)、[REST API](../docs/reference/api.md)。

## 安全不变量

- 密码只用 Node 原生 scrypt 哈希；不得明文保存或返回 `passwordHash`。原始会话令牌只在 HttpOnly Cookie 中，数据库只存 SHA-256 哈希。
- Cookie 保持 `HttpOnly`、`SameSite=Lax`、`path=/api/node/v1`；生产 `AUTH_COOKIE_SECURE=true` 且必须 HTTPS。
- 保留 Pino `redact`：`req.headers.authorization`、`req.headers.cookie`、`res.headers.set-cookie`。新增日志不得打印请求体、密码、Cookie 或令牌。
- `GET /users` 要求登录；写操作按 `system:user:*` 权限码由 `requirePermission` 校验；用户角色分配、自身保护与角色占用校验必须在服务端。
- 导航接口只返回 DIRECTORY/MENU，按钮作为 `permissions` 集合返回；不得把按钮塞回导航树。ADMIN 固定全量，内置角色/菜单禁止删除或改结构；所有页面和按钮权限码须前后端一致。
- 登录失败统一 401 文案，不区分账号不存在或密码错误；不返回堆栈。
- 令牌归属与过期、用户禁用/删除必须实时校验；不要让被停用用户继续通过旧 Cookie。

## 数据与迁移

- 只操作 Node 自有 `node_*` 表，不改 Java `users` 或 Flyway 历史。菜单种子需增量补齐缺失内置节点，并修正内置节点的父子层级；不覆盖用户自定义角色权限。
- schema 改变用 `pnpm --filter @aurora/node-server db:generate` 或新增递增 SQL 与 journal；已发布迁移不改。
- 每条 DDL 之间必须写 `--> statement-breakpoint`（`tests/migration-files.test.ts` 会检查）；不要开启 `multipleStatements` 来掩盖错误分隔。
- 新数据访问先更新 `UserStore` 契约，再同时实现内存与 MySQL，测试至少覆盖内存实现与路由行为。
- 通知模块当前仍是内存仓储；做持久化时新增表、迁移、仓储与测试，不要声称已持久化。
- 生产建议 `NODE_DB_AUTO_MIGRATE=false`，先执行 `db:migrate` 再发布应用。

## 验证

```bash
pnpm --filter @aurora/node-server typecheck
pnpm --filter @aurora/node-server test
pnpm --filter @aurora/node-server build
NODE_DATA_DRIVER=memory pnpm dev:node
```

测试通过只证明内存契约和路由；MySQL 方言、迁移、并发版本与排序规则必须注明是否在真实 MySQL 验证。若修改共享类型，先构建 `@aurora/shared` 并检查 Core。完成时说明接口/权限变化、迁移需求、已验证环境与真实 MySQL 验证状态。
