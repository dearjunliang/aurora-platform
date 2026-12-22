# Aurora Platform

一个面向中大型前端团队的现代 monorepo 起点：以 **pnpm workspace + Turborepo** 组织工程，以 **Qiankun + Vue 3 + Vite** 实现微前端，以 **Node.js + Express + Drizzle + MySQL** 提供登录、按钮级 RBAC 与业务 API，并附完整 VitePress 文档站。Spring Boot 服务作为独立遗留示例保留。

## 工程能力

- **运行时微前端**：主应用统一认证、用户、角色权限、菜单管理与微应用装载；核心子应用只保留业务页面。
- **按钮级 RBAC**：目录/页面/按钮统一菜单模型，Shell 动态递归导航支持三级以上目录与收缩，Node 同步校验权限码。
- **主题与滚动治理**：日间 / 夜间模式跨 Shell 与 Core 同步并本地持久化；窗口不滚动，仅主内容区滚动。
- **清晰依赖边界**：`apps` 只放可交付应用，`packages` 只放可复用能力，使用 workspace 协议显式引用。
- **真实业务闭环**：用户分页、搜索、新增、角色分配、启停用、逻辑删除，以及角色权限/菜单管理与导航动态渲染，覆盖前端表单到 MySQL 落库。
- **服务端工程化**：Node 提供 scrypt 密码哈希、HttpOnly 会话、Zod 校验、Drizzle MySQL 持久化、结构化日志与统一 traceId；Java 保留独立示例，不被前端调用。
- **共享组件文档**：4 个基础组件提供在线示例、Props / Slots / Events 表和测试。
- **GitHub Flow 与提交门禁**：短生命周期分支、Conventional Commits、Husky + lint-staged + commitlint、PR 模板与 CI 校验。
- **统一质量命令**：构建、类型检查、ESLint、Prettier、前后端测试都有固定入口。

## 目录

```text
aurora-platform/
├── apps/
│   ├── shell/                # 认证、RBAC、菜单、用户与 Qiankun 主应用，端口 5173
│   ├── core/                 # 纯业务核心子应用（概览 / 运行设置），端口 5174
│   ├── docs/                 # VitePress 文档站，端口 5175
│   ├── server/               # Spring Boot 遗留示例，端口 8080
│   └── node-server/          # Express 认证 / RBAC / 用户 / 通知服务，端口 8081
├── packages/
│   ├── ui/                   # Vue 共享组件库
│   └── shared/               # 前后端 API 契约类型与工具函数
├── deploy/
│   └── nginx.conf.example    # 同源生产部署示例
├── compose.yaml              # 本地 MySQL 8.4 LTS
├── pnpm-workspace.yaml       # workspace 与统一依赖 catalog
└── turbo.json                # 依赖拓扑、缓存和任务编排
```

完整逐层说明见 [目录契约](apps/docs/reference/directory.md)。

## 环境要求

| 工具    | 建议版本              | 用途                               |
| ------- | --------------------- | ---------------------------------- |
| Node.js | 24 LTS（最低 22.12）  | Vite 8 / TypeScript 6              |
| pnpm    | 12.29.0               | workspace、依赖锁定                |
| JDK     | 21 LTS 或更新兼容版本 | Spring Boot 4.2                    |
| Docker  | 当前稳定版            | 启动 MySQL 8.4；也可使用已有 MySQL |

版本选择依据见 [版本基线](apps/docs/reference/versions.md)。

## 快速启动

```bash
# 1. 安装依赖。若本机未启用 Corepack，可用 npx pnpm@12.29.0 替代 pnpm。
pnpm install

# 2. 准备本地环境变量。默认值可直接用于本机联调。
cp .env.example .env

# 3. 启动 MySQL；已有 MySQL 时创建 aurora 库并修改 .env 即可。
docker compose up -d mysql

# 4. 终端一：启动 Express / Node 服务（自动迁移 MySQL）。
pnpm dev:node

# 5. 终端二：同时启动主应用和核心子应用。
pnpm dev

# 6. 可选，终端三：启动文档站。
pnpm dev:docs
```

打开：

| 入口               | 地址                                            |
| ------------------ | ----------------------------------------------- |
| 主应用 / 完整演示  | http://localhost:5173                           |
| 核心子应用独立模式 | http://localhost:5174                           |
| 工程与组件文档     | http://localhost:5175                           |
| Swagger UI         | http://localhost:8080/swagger-ui.html           |
| Actuator 健康检查  | http://localhost:8080/actuator/health           | （遗留 Java 示例） |
| Node 健康检查      | http://localhost:8081/api/node/v1/system/health |

## 常用命令

```bash
pnpm dev              # 主应用 + 核心子应用
pnpm dev:node         # Express / Node API 服务
pnpm build            # 构建前端、Node 服务与文档
pnpm build:server     # 构建 Java 可执行 JAR
pnpm build:all        # 全部工作区完整构建
pnpm test             # 前端与 Node 单元测试
pnpm test:server      # Java API 集成测试，使用 H2，不依赖外部 MySQL
pnpm test:all         # 全部测试
pnpm typecheck        # Vue / TypeScript 类型检查
pnpm lint             # ESLint
pnpm format:check     # Prettier 校验
pnpm validate:branch  # 校验 GitHub Flow 分支名
pnpm verify:quick     # format:check + lint + typecheck
```

## 关键入口

| 主题                                  | 文档                                                      |
| ------------------------------------- | --------------------------------------------------------- |
| 安装、启动与第一个请求                | [快速开始](apps/docs/guide/getting-started.md)            |
| workspace 与 Turbo 依赖规则           | [Monorepo 设计](apps/docs/guide/monorepo.md)              |
| Qiankun 生命周期、路由、通信与沙箱    | [微前端设计](apps/docs/guide/micro-frontend.md)           |
| 分层、MyBatis-Plus、迁移与异常处理    | [Java 遗留示例](apps/docs/guide/backend.md)               |
| 认证与访问控制、菜单/角色与按钮权限   | [认证与访问控制](apps/docs/guide/access-control.md)       |
| Node、Express、RBAC 与通知 API        | [Node 服务](apps/docs/guide/node-server.md)               |
| 新增应用、组件、页面和 API 的固定步骤 | [开发指南](apps/docs/guide/development.md)                |
| 分支命名、提交规范、Husky 与 PR 流程  | [GitHub Flow 与提交规范](apps/docs/guide/git-workflow.md) |
| 构建、Nginx、环境变量与发布检查       | [部署指南](apps/docs/guide/deployment.md)                 |
| 组件在线文档                          | [组件总览](apps/docs/components/index.md)                 |

## 示例边界

这是可运行、可扩展的工程基线，包含本地演示登录、HttpOnly 会话与按钮级 RBAC，但不声称已经完成企业生产安全加固。密钥托管、HTTPS、登录限流、审计日志持久化与通知持久化未内置，部署到公网前必须按组织规范补齐。`.env.example` 和 Compose 中的密码只用于本机示例，禁止直接用于共享或生产环境。

演示用户、角色与 `.local` 邮箱均为虚构数据。Java 后端测试使用 H2 的 MySQL 兼容模式，正式运行默认使用 MySQL 8.4；Node 用户、会话、菜单与角色使用 MySQL，通知示例仍使用内存仓储，重启后重置。
