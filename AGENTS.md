# AGENTS.md — Aurora Platform

本文件是 AI 智能体进入仓库的导航层，只放跨应用不变量与任务分流。进入具体应用前，必须继续读取该目录最近的 `AGENTS.md`；不要一次性加载全部文档。

## 30 秒地图

| 目录               | 职责                                    | 端口                | 局部上下文                                               |
| ------------------ | --------------------------------------- | ------------------- | -------------------------------------------------------- |
| `apps/shell`       | 认证、菜单/角色/用户管理、Qiankun 编排  | 5173 / Preview 4173 | [apps/shell/AGENTS.md](apps/shell/AGENTS.md)             |
| `apps/core`        | 纯业务子应用（概览、运行设置）          | 5174 / Preview 4174 | [apps/core/AGENTS.md](apps/core/AGENTS.md)               |
| `apps/node-server` | 唯一 API：认证、RBAC、用户、通知、MySQL | 8081                | [apps/node-server/AGENTS.md](apps/node-server/AGENTS.md) |
| `apps/docs`        | VitePress 工程与组件文档站              | 5175 / Preview 4175 | [apps/docs/AGENTS.md](apps/docs/AGENTS.md)               |
| `apps/server`      | Java + MyBatis-Plus 独立遗留示例        | 8080                | [apps/server/AGENTS.md](apps/server/AGENTS.md)           |
| `packages/ui`      | 共享 Vue 组件与日/夜间设计令牌          | —                   | 从消费应用与 `apps/docs/components/` 查阅                |
| `packages/shared`  | API、认证、用户、通知与全局状态契约     | —                   | 从消费应用查源码与测试                                   |

**关键事实：** Shell 与 Core 的后端接口全部走 `apps/node-server` 的 `/api/node/v1`。`apps/server` 不被前端调用，不要为前端需求启动或修改 Java。

## 分层阅读

1. **L0 本文件**：全局边界、命令、完成标准。
2. **L1 应用 `AGENTS.md`**：只读当前任务所在应用；跨应用任务读取每个受影响应用的文件。
3. **L2 专题文档**：仅在任务涉及时阅读 `apps/docs/guide/` 或 `apps/docs/reference/` 的相关页，例如 `ui-preferences.md`、`micro-frontend.md`、`node-server.md`。
4. **L3 源码与测试**：以当前文件为准；文档与代码冲突时指出冲突并同步修正，不要默默选择一方。

## 跨应用不变量

- **工具链**：Node 24、pnpm 12.29.0、TypeScript 6.0.2；共享版本在 `pnpm-workspace.yaml` 的 `catalog`。不要引入第二套包管理器或升级主版本。
- **路径别名**：通过相对 `paths` 配置 `@/*`，不要新增 `baseUrl`。
- **依赖方向**：`apps/* → packages/*`；禁止 `packages/*` 反向依赖应用，禁止 Shell import Core 私有源码。
- **微前端**：Shell 用 Qiankun 3 `loadMicroApp` 与真实容器元素；Core 直接导出 ESM 生命周期，并保留生产构建的全局生命周期兜底。不要恢复依赖 `window.proxy` 的旧插件。
- **认证与权限**：Shell 负责登录与会话、路由守卫、动态菜单、用户/角色/菜单管理；Core 不再含登录或用户代码。页面按菜单路径放行，操作按钮按权限码控制，Node 必须同步校验。原始会话令牌只在 HttpOnly Cookie 中；不得写入 Pinia、localStorage、URL 或日志。
- **主题与滚动**：设计令牌只维护在 `packages/ui/src/theme.css`；Shell 与集成 Core 只滚动 `.workspace__main`，Core 独立模式只滚动 `.core-app__main`。
- **契约顺序**：修改 API 时按 `packages/shared` 类型 → Node Zod/路由/仓储/测试 → Shell 或 Core API 与页面 → 文档同步。Java DTO 不是当前前端契约来源。
- **数据库**：Node 只管理 `node_*` 表，Java 只管理 Flyway 的 `users` 等表。已发布迁移只追加，不改历史。
- **Git 工作流**：`main` 保持可发布；从 `main` 创建 `<type>/<kebab-case>` 分支，提交使用 Conventional Commits（`<type>(<scope>): <subject>`）。Husky、lint-staged 与 commitlint 由 `pnpm install` 自动安装；不要直接在 `main` 提交，完整规范见 `CONTRIBUTING.md` 与 `apps/docs/guide/git-workflow.md`。
- **数据边界**：演示账号、邮箱是虚构数据；不得把真实个人数据、密钥或原始会话令牌写入源码、日志、测试快照或文档。

## 常用命令

若本地 `pnpm` 不遵循 `packageManager`，将命令中的 `pnpm` 替换为 `npx --yes pnpm@12.29.0`。

```bash
pnpm dev                 # Shell + Core
pnpm dev:node            # Node API，默认 MySQL；无 MySQL 验收用 NODE_DATA_DRIVER=memory
pnpm dev:docs
pnpm format:check
pnpm lint
pnpm typecheck
pnpm verify:quick        # format:check + lint + typecheck
pnpm validate:branch     # 校验当前分支名
pnpm test:all            # 前端、Node 单测与 Java 测试
pnpm build:all
```

局部验证优先用 `pnpm --filter <包名> <脚本>`；只有跨包契约、公共样式或全局配置变更才跑完整流水线。不要用“构建通过”替代浏览器交互验证。

## 任务分流

| 任务                               | 必读局部上下文                             | 通常同时修改                                                  |
| ---------------------------------- | ------------------------------------------ | ------------------------------------------------------------- |
| Shell 登录、权限、菜单、主题、装载 | `apps/shell/AGENTS.md`                     | 契约在 `packages/shared`，后端在 Node                         |
| Core 业务页面、子应用运行          | `apps/core/AGENTS.md`                      | 新页面需同步 Node 菜单路径与角色权限                          |
| 认证、RBAC、用户、通知 API         | `apps/node-server/AGENTS.md`               | 契约同步 `shared`，页面同步 Shell；Core 不接认证              |
| 组件或主题令牌                     | `packages/ui` 源码 + `apps/docs/AGENTS.md` | 检查 Shell、Core、Docs 三个消费方                             |
| 文档与示例                         | `apps/docs/AGENTS.md`                      | 先读被描述的源码，禁止只按旧文档改写                          |
| Git/Husky/提交与 PR 规范           | `CONTRIBUTING.md` + `apps/docs/AGENTS.md`  | `package.json`、`.husky/`、`commitlint.config.mjs`、CI 与文档 |
| Java 遗留示例                      | `apps/server/AGENTS.md`                    | 不得把前端重新指向 Java，除非用户明确要求                     |

## 工作与完成标准

1. 明确用户要的结果、受影响应用和不能破坏的边界；只在真正影响正确性或安全时提问。
2. 读取目标文件与相邻测试，做最小且完整的修改，保留无关改动。
3. 新增或修改行为时同步更新对应测试；接口或 UI 约束变化时同步更新文档。
4. 运行与风险相称的检查：格式、Lint、类型、测试、构建；涉及鼠标/登录/路由/主题/滚动时启动真实页面验证。
5. 汇报实际完成、验证结果、未验证环境（如无 Docker 时的真实 MySQL）和剩余风险；临时服务必须关闭。
