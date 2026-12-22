# 快速开始

本页完成从空环境到第一个真实 API 请求的全过程。默认命令都在仓库根目录执行。

## 1. 检查工具链

```bash
node -v       # 建议 v24 LTS，最低 22.12
pnpm -v       # 12.x
java -version # 仅运行遗留 Java 示例时需要
docker version
```

没有全局 pnpm 时，可将本文中的 `pnpm` 替换为 `npx pnpm@12.29.0`。没有 Docker 时，可使用已有 MySQL 8.4，手工创建 `aurora` 数据库并配置账号。

::: warning 不要提交本地密钥
`.env` 已被 Git 忽略。示例密码仅用于本机，不要把它用于共享测试或生产环境。
:::

## 2. 安装和配置

```bash
pnpm install
cp .env.example .env
```

Node 服务环境变量优先级为 **系统环境变量 > `apps/node-server/.env` > 仓库根 `.env`**；直接运行在 `apps/node-server` 目录下时也可以使用应用本地 `.env` 覆盖公共缺省。关键变量：

| 变量                          | 默认值                  | 说明                                                               |
| ----------------------------- | ----------------------- | ------------------------------------------------------------------ |
| `VITE_CORE_ENTRY`             | `//localhost:5174`      | 主应用加载子应用的入口                                             |
| `VITE_API_BASE_URL`           | `/api/node/v1`          | 前端统一 Node API 前缀                                             |
| `VITE_API_PROXY_TARGET`       | `http://127.0.0.1:8080` | 遗留 Java 代理目标                                                 |
| `VITE_NODE_API_PROXY_TARGET`  | `http://127.0.0.1:8081` | Node API 代理目标                                                  |
| `NODE_SERVER_PORT`            | `8081`                  | Express 监听端口                                                   |
| `NODE_DATA_DRIVER`            | `mysql`                 | 正式 MySQL；测试可用 `memory`                                      |
| `NODE_DB_URL`                 | 本机示例连接串          | 标准 `mysql://USER:PASSWORD@HOST:3306/DATABASE`，不能使用 JDBC URL |
| `NODE_DB_AUTO_MIGRATE`        | `true`                  | 启动时执行 Node 迁移                                               |
| `AUTH_COOKIE_SECURE`          | `false`                 | 生产必须设为 `true` 并使用 HTTPS                                   |
| `CORS_ALLOWED_ORIGINS`        | Shell / Core 地址       | Node 允许的浏览器来源，支持 Cookie                                 |
| `DB_URL`                      | 本机 `aurora` 库        | Java 遗留示例 JDBC 地址                                            |
| `DB_USERNAME` / `DB_PASSWORD` | 本地示例账号            | Java 遗留示例数据库凭据                                            |
| `APP_CORS_ALLOWED_ORIGINS`    | `5173,5174`             | Java 遗留示例允许的前端来源                                        |

## 3. 启动依赖和应用

```bash
docker compose up -d mysql
docker compose ps
```

等 MySQL 健康后，在两个终端分别执行：

```bash
pnpm dev:node   # Express，自动迁移并初始化演示用户、角色与菜单
pnpm dev        # Shell + Core
```

首次 Node 服务启动会执行 Drizzle 迁移，创建 `node_users`、`node_auth_sessions`、`node_menus`、`node_roles`、`node_role_menus`，并写入 4 条虚构示例用户、2 个内置角色和初始菜单（含三级“系统管理 → 身份与权限”目录）。前端不再需要启动 Java。

## 4. 验证闭环

1. 打开 `http://localhost:5173`，未登录会自动进入 `/login`；登录后停留在目标页或第一个可访问页面。
2. 使用本地虚构管理员 `admin / Aurora@2026` 登录，确认侧栏包含“运行总览、架构地图、核心业务、系统管理”，其中系统管理下为“身份与权限 → 用户管理/角色权限/菜单管理”。
3. 在“用户管理”查看分页数据，新增一个以字母开头的登录名和唯一邮箱，为其选择角色并验证启停用/删除操作。
4. 在“角色权限”新增角色，勾选某个页面及其按钮后保存；再用该角色的用户登录，确认只能看到授权菜单和按钮，访问未授权页面会进入 `/403`。
5. 打开右上角用户下拉，验证个人信息、通知抽屉与退出登录；退出后回到 `/login`，访问受保护页面会被拦截。
6. 再打开 `http://localhost:5174/dashboard`，确认 Core 可独立运行且只包含业务页面，不提供登录或用户管理。

也可用命令验证：

```bash
curl -i http://localhost:8081/api/node/v1/system/health
mkdir -p .temp
curl -c .temp/aurora-cookie.txt -X POST http://localhost:8081/api/node/v1/auth/login -H 'Content-Type: application/json' -d '{"username":"admin","password":"Aurora@2026"}'
curl -b .temp/aurora-cookie.txt 'http://localhost:8081/api/node/v1/users?page=1&pageSize=10'
curl -b .temp/aurora-cookie.txt http://localhost:8081/api/node/v1/menus/navigation
```

响应应包含 `code: 0`、`data`、`traceId` 和 `timestamp`。Node 响应头为 `X-Request-Id`；Java 遗留示例响应头为 `X-Trace-Id`，两者的响应体追踪字段一致。

## 5. 启动文档与质量检查

```bash
pnpm dev:docs
pnpm typecheck
pnpm test:all
pnpm build:all
```

常用端口见下表。修改端口时，必须同步修改子应用入口、CORS 和相关文档，不能只改 Vite 一处。

| 应用        | 开发端口 | Preview 端口             |
| ----------- | -------- | ------------------------ |
| Shell       | 5173     | 4173                     |
| Core        | 5174     | 4174                     |
| Docs        | 5175     | 4175                     |
| Server      | 8080     | 遗留 Java 示例，可选启动 |
| Node Server | 8081     | 同左                     |
