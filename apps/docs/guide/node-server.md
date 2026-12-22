# Node / Express 服务

`apps/node-server` 是 Aurora 前端当前唯一使用的后端 API 服务，使用 **Node.js 24、Express 5.3、TypeScript 6、Drizzle ORM、MySQL 8.4、Zod、Pino**。Shell 与 Core 的所有业务数据请求均走 `/api/node/v1`。

Java / Spring Boot 仍保留在 `apps/server` 作为独立遗留示例，但前端不再调用它，也不要求启动 Java 才能运行页面。

## 服务边界

| 服务               | 端口 | 路由前缀       | 与前端关系                                                         |
| ------------------ | ---- | -------------- | ------------------------------------------------------------------ |
| Node / Express     | 8081 | `/api/node/v1` | 登录、按钮级 RBAC（菜单/角色）、用户、通知、健康检查，前端唯一 API |
| Java / Spring Boot | 8080 | `/api/v1`      | 独立遗留示例，不被前端调用                                         |

## 启动与演示账号

```bash
docker compose up -d mysql
cp .env.example .env
pnpm dev:node
```

默认使用 MySQL，自动执行 Node 迁移并写入 4 个虚构用户、2 个内置角色与初始菜单。根 `.env` 中的 `NODE_DB_URL` 必须是标准 `mysql://USER:PASSWORD@HOST:3306/DATABASE`，不能使用 Java 的 `jdbc:mysql://`，且必须包含用户名和数据库名。密码含 `@`、`:`、`/` 等字符时要做 URL 编码，真实凭据只写本地 `.env`。

管理员登录：

```text
admin / Aurora@2026
```

这只是本地演示凭据，不得用于共享或生产环境。

配置优先级：**系统环境变量 > `apps/node-server/.env` > 仓库根 `.env`**。`apps/node-server/src/env.ts` 的 `loadNodeEnvironment()` 同时供启动入口与迁移 CLI 使用。真实凭据只写本地 `.env`，不要提交到仓库。

无 MySQL 时可显式运行：

```bash
NODE_DATA_DRIVER=memory pnpm dev:node
```

该模式只用于测试和页面验收，重启后用户、会话与角色/菜单重置。

## 登录会话流程

```text
POST /auth/login
  → Zod 校验
  → 查询启用用户
  → scrypt 校验密码
  → 创建随机会话令牌
  → 数据库仅保存令牌 SHA-256 哈希
  → 写入 HttpOnly Cookie

后续请求
  → 读取 Cookie
  → 对令牌做哈希并查询会话
  → 校验过期时间、用户状态与逻辑删除
  → 注入当前用户，继续路由与按钮权限校验
```

会话有效期 8 小时。`/auth/logout` 删除服务端会话并清理 Cookie；重复退出仍成功。停用用户后，其已有会话不能继续访问受保护接口。Pino 日志必须保留 `authorization`、`cookie`、`set-cookie` 的脱敏规则，不得输出原始令牌。

## 用户模块

| 方法   | 路径                | 权限                 | 说明                                             |
| ------ | ------------------- | -------------------- | ------------------------------------------------ |
| GET    | `/users`            | 登录用户             | 分页与登录名、姓名、邮箱搜索                     |
| POST   | `/users`            | `system:user:create` | 创建成员，需初始密码；可选 `role`，默认 `MEMBER` |
| PATCH  | `/users/:id/role`   | `system:user:role`   | 分配已存在角色；禁止修改当前登录账号自己的角色   |
| PATCH  | `/users/:id/status` | `system:user:status` | 启停用；禁止停用当前登录账号自己                 |
| DELETE | `/users/:id`        | `system:user:delete` | 逻辑删除并停用；禁止删除当前账号                 |

密码使用 Node 原生 scrypt、16 字节随机盐和 64 字节派生值，并以恒定时间比较校验。任何响应都不返回密码、密码哈希或原始会话令牌。

## RBAC 与菜单

- `node_menus` 统一保存 `DIRECTORY`、`MENU`、`BUTTON` 三类节点；`node_roles` 保存内置 `ADMIN`、`MEMBER` 与自定义角色；`node_role_menus` 保存角色授权。
- `GET /menus/navigation` 返回登录角色可见的目录/页面树与按钮权限码集合；按钮不进入菜单树。ADMIN 固定全量启用权限。
- `GET/POST/PATCH/DELETE /menus`（含 `/menus/:id`）需要 `system:menu:view/create/edit/delete`；按钮必须挂在页面下，页面/目录挂在目录下；有子节点或内置节点不可删除，内置菜单不可改路由路径。
- `GET /roles` 需要 `system:role:view`；`GET /roles/options` 登录即可访问，供用户角色下拉使用。
- `POST /roles` 需要 `system:role:create`；`PATCH /roles/:id` 元数据需要 `system:role:edit`，修改 `menuIds` 还需 `system:role:permission`（ADMIN 例外）；ADMIN 不可修改；删除内置角色或仍有用户占用的角色返回 409。
- 初始菜单含三级目录：`系统管理 → 身份与权限 → 用户管理/角色权限/菜单管理`，按钮节点挂在对应页面下。新增菜单后还须在 Shell 注册对应路由并给角色授权。

完整权限模型与新增按钮权限流程见 [认证与访问控制](access-control.md)，接口细节见 [REST API](../reference/api.md)。

## 前端切换点

- `packages/shared/src/types/{auth,user,rbac}.ts`：登录、用户、菜单/角色与导航契约。
- `apps/shell/src/api/http.ts`：`baseURL=/api/node/v1`、`withCredentials=true`、401 失效事件。
- `apps/shell/src/stores/auth.ts`：Cookie 会话恢复、登录、退出与失效清理。
- `apps/shell/src/stores/navigation.ts`：当前角色导航树、页面路径与权限码集合。
- `apps/shell/src/router/index.ts`：公共 `/login`、受保护布局、按菜单路径放行并处理 `/403`。
- `apps/shell/src/pages/`：`LoginPage`、`UsersPage`、`RolesPage`、`MenusPage`、`ProfilePage` 与业务总览。
- `apps/shell/src/layouts/AppLayout.vue`：递归多级菜单、侧栏收缩、头部个人信息/通知/退出。
- `apps/core`：只保留业务页面，不包含登录、用户或认证 API。

Shell 通过全局状态把当前用户/角色同步给 Core，退出或会话失效后恢复为访客。Vite 与 Nginx 都把 `/api/node` 分流到 8081。

## 数据库与迁移

Node 使用独立表 `node_users`、`node_auth_sessions`、`node_menus`、`node_roles`、`node_role_menus`，不与 Java 的 `users` 表混用。`0001_create_rbac.sql` 添加 RBAC 表；启动时每次增量补齐缺失内置菜单并修正内置节点层级，不覆盖已有自定义角色授权。

```bash
pnpm --filter @aurora/node-server db:generate
pnpm --filter @aurora/node-server db:migrate
```

开发默认 `NODE_DB_AUTO_MIGRATE=true`。生产建议关闭自动迁移，由发布任务先执行 `db:migrate`，成功后再部署应用。迁移使用单独连接，业务查询使用连接池。

Drizzle MySQL migrator 以 `--> statement-breakpoint` 为语句分隔符，而不是只靠分号。手写迁移时，每条 `CREATE TABLE`、`CREATE INDEX` 等语句之间都要加该标记；否则多条 SQL 会作为一个片段发送，在 `mysql2` 默认配置下触发语法错误。

## 配置与验收

```bash
pnpm --filter @aurora/node-server typecheck
LOG_LEVEL=silent pnpm --filter @aurora/node-server test
pnpm --filter @aurora/node-server build
```

测试使用内存仓储，覆盖认证、用户、按钮权限、导航与菜单/角色 CRUD、迁移文件、环境加载、通知和系统接口。内存测试不能替代真实数据库验证；当前迁移与 RBAC 初始化已在本机 **MySQL 8.0.29** 上实测，发布前仍应在目标 MySQL 版本复验并发版本、排序规则与字符集。

生产还需配置 HTTPS、`AUTH_COOKIE_SECURE=true`、登录限流、审计、密钥管理和最小权限数据库账号。通知模块当前仍使用内存仓储，需要持久化通知时应增加独立表和迁移。
