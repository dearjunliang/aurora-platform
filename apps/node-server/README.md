# @aurora/node-server

Aurora 前端当前唯一使用的后端服务，基于 **Node.js 24、Express 5.3、TypeScript 6、Drizzle ORM、MySQL 8.4**。承载登录会话、按钮级 RBAC（菜单与角色）、用户管理、通知与健康检查；Java 服务仅作为独立遗留示例保留，前端不再调用。

## 启动

```bash
# 仓库根目录，准备 MySQL 与环境变量
docker compose up -d mysql
cp .env.example .env

# 默认 NODE_DATA_DRIVER=mysql，自动执行 Node 表迁移与演示数据初始化
pnpm dev:node
```

配置优先级：**进程环境变量 > `apps/node-server/.env` > 仓库根 `.env`**。应用本地 `.env` 适合 Node 专属配置，根 `.env` 作为 monorepo 公共缺省；启动与迁移 CLI 使用同一加载规则。

没有 MySQL 的本地验收可显式使用内存仓储：

```bash
NODE_DATA_DRIVER=memory pnpm dev:node
```

内存模式会重置用户和会话，不用于生产。通知模块当前始终使用内存仓储。

本地虚构管理员：`admin / Aurora@2026`。该账号仅用于演示，禁止用于共享或生产环境。

## API 总览

基础路径：`/api/node/v1`。

| 模块 | 方法                        | 路径                            | 权限                                                                   |
| ---- | --------------------------- | ------------------------------- | ---------------------------------------------------------------------- |
| 认证 | POST                        | `/auth/login`                   | 公开                                                                   |
| 认证 | GET                         | `/auth/me`                      | 登录用户                                                               |
| 认证 | POST                        | `/auth/logout`                  | 公开，幂等清理 Cookie                                                  |
| 用户 | GET                         | `/users`                        | 登录用户                                                               |
| 用户 | POST                        | `/users`                        | `system:user:create`                                                   |
| 用户 | PATCH                       | `/users/:id/role`               | `system:user:role`                                                     |
| 用户 | PATCH                       | `/users/:id/status`             | `system:user:status`                                                   |
| 用户 | DELETE                      | `/users/:id`                    | `system:user:delete`                                                   |
| 菜单 | GET                         | `/menus/navigation`             | 登录用户；当前角色导航与按钮权限                                       |
| 菜单 | GET / POST / PATCH / DELETE | `/menus`、`/menus/:id`          | `system:menu:view/create/edit/delete`                                  |
| 角色 | GET / POST / PATCH / DELETE | `/roles`、`/roles/:id`          | `system:role:view/create/edit/delete`；授权需 `system:role:permission` |
| 角色 | GET                         | `/roles/options`                | 登录用户；角色下拉选项                                                 |
| 通知 | GET / POST                  | `/notifications`                | 当前示例为公开                                                         |
| 通知 | PATCH                       | `/notifications/:id/read`       | 当前示例为公开                                                         |
| 系统 | GET                         | `/system/health` `/system/info` | 公开，生产限制暴露                                                     |

新增用户必须提供至少 8 位的初始 `password`，可选 `role`（默认 `MEMBER`）。密码只用于 scrypt 哈希计算，响应不包含密码、密码哈希或原始会话令牌。

RBAC 要点：`ADMIN` 固定拥有全部启用权限；导航接口 `GET /menus/navigation` 只返回目录和页面，按钮权限码放在 `permissions` 集合；`PATCH /roles/:id` 修改 `menuIds` 时额外校验 `system:role:permission`（ADMIN 例外）；内置角色/菜单不可删除，内置菜单不可修改路由路径；有用户占用的角色拒绝删除。

## 会话与安全

- 登录成功创建 8 小时会话，Cookie 名为 `aurora_session`。
- Cookie 使用 `HttpOnly`、`SameSite=Lax`，生产通过 `AUTH_COOKIE_SECURE=true` 启用 Secure。
- 原始令牌只存在于 HttpOnly Cookie；数据库只保存 SHA-256 令牌哈希。
- 密码使用 Node 原生 scrypt、随机盐和恒定时间比较。
- 日志显式脱敏 `authorization`、`cookie` 与 `set-cookie`，禁止记录原始会话令牌。
- 管理员不能停用或删除当前登录的自己。
- 停用用户后，已有会话无法继续通过认证。
- 生产仍需补充登录限流、HTTPS、审计、密码策略与密钥管理。

## 数据与迁移

Node 独立拥有 `node_users`、`node_auth_sessions`、`node_menus`、`node_roles`、`node_role_menus`，不修改 Java 的 `users` 表。`0001_create_rbac.sql` 添加 RBAC 表；启动时增量补齐缺失内置菜单并修正层级，不覆盖已有自定义角色授权。

```bash
pnpm --filter @aurora/node-server db:generate # 修改 Drizzle schema 后生成迁移
pnpm --filter @aurora/node-server db:migrate  # 手工执行迁移
```

默认 `NODE_DB_AUTO_MIGRATE=true`，启动时自动迁移。生产建议关闭自动迁移，通过发布任务先执行迁移，再启动服务。Drizzle 按 `--> statement-breakpoint` 拆分迁移，每条 `CREATE TABLE` / `CREATE INDEX` 后都必须加该标记；同一迁移片段含多条语句会在 MySQL 报语法错误。

`NODE_DB_URL` 必须是标准 `mysql://USER:PASSWORD@HOST:3306/DATABASE`：不能使用 Java 的 `jdbc:mysql://`，必须包含用户名和数据库名。密码含 `@`、`:`、`/` 等字符时要做 URL 编码。密码只写入本地 `.env`，不要写入源码或提交到仓库。

## 配置

| 变量                   | 默认              | 说明                                                                      |
| ---------------------- | ----------------- | ------------------------------------------------------------------------- |
| `NODE_SERVER_PORT`     | 8081              | HTTP 端口                                                                 |
| `NODE_DATA_DRIVER`     | `mysql`           | `mysql` 或显式 `memory`                                                   |
| `NODE_DB_URL`          | 本机示例 URL      | 标准 `mysql://USER:PASSWORD@HOST:3306/DATABASE`；不能使用 `jdbc:mysql://` |
| `NODE_DB_AUTO_MIGRATE` | `true`            | 是否启动时迁移                                                            |
| `AUTH_COOKIE_SECURE`   | `false`           | 生产必须设为 `true` 并使用 HTTPS                                          |
| `CORS_ALLOWED_ORIGINS` | Shell / Core 地址 | 精确允许来源，支持 Cookie                                                 |
| `LOG_LEVEL`            | `info`            | Pino 日志级别                                                             |

## 目录与测试

```text
src/
├── auth/                  # scrypt、会话 Cookie、令牌哈希
├── db/                    # Drizzle schema、迁移、MySQL 仓储与连接生命周期
├── middleware/            # Cookie 认证、管理员/按钮权限拦截与统一异常
├── rbac/                  # 菜单/角色种子、树构建、内存与 MySQL 仓储
├── repository/            # UserStore 契约、内存实现、通知仓储
├── routes/                # auth、users、menus、roles、notifications、system
├── app.ts                 # 中间件与路由组装，支持注入仓储
└── index.ts               # 环境、迁移、启动与资源释放
```

```bash
pnpm --filter @aurora/node-server typecheck
pnpm --filter @aurora/node-server test
pnpm --filter @aurora/node-server build
```

测试使用独立内存仓储，覆盖认证、用户、按钮权限、菜单/角色管理、迁移文件、环境加载与通知。内存测试不能替代真实 MySQL 验证；当前迁移与 RBAC 初始化已在本机 MySQL 8.0.29 上实测，发布前仍应在目标 MySQL 版本复验迁移、排序规则与字符集。
