# 部署指南

## 构建产物

```bash
pnpm build
pnpm build:server
```

| 工作区      | 产物                                   |
| ----------- | -------------------------------------- |
| Shell       | `apps/shell/dist`                      |
| Core        | `apps/core/dist`                       |
| Docs        | `apps/docs/.vitepress/dist`            |
| Shared / UI | 各自 `dist`                            |
| Server      | `apps/server/target/aurora-server.jar` |
| Node Server | `apps/node-server/dist`                |

## 同源部署：推荐的最小拓扑

浏览器只访问一个 Nginx 源：

```text
https://aurora.example.com/             → Shell 静态文件
https://aurora.example.com/core-assets/ → Core 静态文件
https://aurora.example.com/api/node/    → Express / Node
https://aurora.example.com/api/         → Spring Boot 遗留示例（前端不使用；排除 /api/node/）
```

Core 构建前设置：

```bash
VITE_CORE_PUBLIC_PATH=/core-assets/ pnpm --filter @aurora/core build
VITE_CORE_ENTRY=/core-assets/ pnpm --filter @aurora/shell build
```

这样 Core 的资源 URL 与 Qiankun 入口保持一致。`deploy/nginx.conf.example` 提供完整骨架，静态目录需要按实际发布路径调整。

### 为什么公共路径必须一致

只修改 Shell 的 `VITE_CORE_ENTRY`，却不修改 Core 的 `base`，会导致 HTML 能加载而后续 JS / CSS 请求落到 Shell 的 `/assets`。开发和生产都必须同时检查“入口地址”和“资源公共路径”。

## 分离域名部署

也可以将 Core 发布到 `https://core.example.com`：

- Core 使用默认 `base=/`。
- Shell 的 `VITE_CORE_ENTRY=https://core.example.com`。
- Core 静态服务允许 Shell 来源跨域读取入口和资源。
- 若前端直接跨域调用 Node API，配置精确的 `CORS_ALLOWED_ORIGINS`（支持凭据）；Java 遗留示例使用 `APP_CORS_ALLOWED_ORIGINS`，不要使用通配符搭配凭据。
- 所有环境统一使用 HTTPS，避免混合内容。

## Java 遗留示例（可选）

```bash
java -jar apps/server/target/aurora-server.jar
```

必须注入生产数据库和环境配置：

```bash
export DB_URL='jdbc:mysql://mysql:3306/aurora?serverTimezone=Asia/Shanghai&useSSL=true'
export DB_USERNAME='aurora_app'
export DB_PASSWORD='由密钥系统注入'
export APP_CORS_ALLOWED_ORIGINS='https://aurora.example.com'
```

不要让数据库 root 账号供应用连接。容器构建可参考 `apps/server/Dockerfile`。

## Node 服务

```bash
pnpm --filter @aurora/node-server build
NODE_SERVER_PORT=8081 node apps/node-server/dist/index.js
```

生产环境设置精确的 `CORS_ALLOWED_ORIGINS`，并通过进程管理器或容器平台管理重启、健康检查和日志采集。Node 使用 MySQL 的 `node_users`、`node_auth_sessions`、`node_menus`、`node_roles`、`node_role_menus` 表；通知示例仍使用内存仓储。

生产设置 `NODE_DATA_DRIVER=mysql`、`NODE_DB_URL`、`NODE_DB_AUTO_MIGRATE=false`、`AUTH_COOKIE_SECURE=true`，先执行 `pnpm --filter @aurora/node-server db:migrate`，再启动服务。日志会脱敏 `authorization`、`cookie` 与 `set-cookie`，不得移除这些 redact 规则。

## 数据库发布

Node 使用 `db:migrate` 管理自己的表，Java 遗留示例使用 Flyway。两者独立迁移，不要混用对方的历史表。

1. 备份并确认恢复方案。
2. 在相同 MySQL 版本预演 Node Drizzle 迁移或 Java Flyway 迁移；已发布迁移只追加，不修改历史文件。
3. 先执行向后兼容结构，再发布使用该结构的应用。
4. 需要删除字段时采用“扩展—迁移—收缩”，不要一次发布同时破坏旧版本。
5. 检查 Node 迁移记录或 Java `flyway_schema_history`，失败时不要直接改历史 checksum。

## 发布检查单

- [ ] 主应用首页、架构页、系统管理和 `/core/*` 可访问；未登录访问受保护页面会跳转登录。
- [ ] 未授权角色只看到授权菜单与按钮，直接访问未授权路径进入 `/403`。
- [ ] 子应用深层路由刷新不会 404。
- [ ] 静态资源没有跨域、MIME 或公共路径错误。
- [ ] API 代理不暴露内网任意地址，且保留必要请求头。
- [ ] 真实 MySQL 迁移成功（含 RBAC 表），Node 登录、会话、RBAC 与健康检查通过。
- [ ] `/api/node/` 正确分流到 Express，Node 健康检查通过。
- [ ] Swagger / Actuator 暴露范围符合环境要求。
- [ ] 认证、授权、HTTPS、密钥和安全响应头已按组织规范配置。
- [ ] 桌面和移动端各验证一次，控制台无未处理异常。
