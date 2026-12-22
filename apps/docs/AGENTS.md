# AGENTS.md — apps/docs

先读 [根级上下文](../../AGENTS.md)。本目录是文档站，不承载业务运行时代码。

## 职责与边界

- 负责：工程指南、组件在线示例/API、接口参考、版本与目录契约。
- 技术：VitePress 1.6.4，直接消费 `@aurora/ui` 和共享主题令牌。
- 不负责：修改业务实现。发现文档与代码不一致时，先读源码确认；需要时只做与任务相关的最小文档修正，并明确报告实现差异。

## 关键位置

| 路径                        | 内容                                                                       |
| --------------------------- | -------------------------------------------------------------------------- |
| `.vitepress/config.ts`      | 顶部导航、侧栏、搜索、favicon；新增页面要同步登记                          |
| `.vitepress/theme/index.ts` | 注册 `AuroraUi`，继承默认主题                                              |
| `guide/`                    | 快速开始、GitHub Flow、Monorepo、微前端、Node、Java 遗留、部署、主题与滚动 |
| `components/`               | 组件实时示例、Props、Slots、Events                                         |
| `reference/`                | API、目录、版本基线                                                        |

## 写作约束

- 以当前代码为准。Node `/api/node/v1` 是前端唯一 API；Java `/api/v1` 必须明确标为独立遗留示例。
- 无 Docker 或真实 MySQL 验证时，不写“MySQL 已验证”；明确区分内存测试与真实数据库。
- 示例命令使用仓库根目录和 pnpm 12；新增环境变量先核对 `.env.example`。
- 文档站已有日/夜主题；组件示例继续使用 `--au-*` 语义变量，不硬编码只有浅色可读的样式。
- 使用相对链接。VitePress 构建会检查死链，不能通过 `ignoreDeadLinks` 掩盖真正缺失页面。
- 组件页新增/修改前读对应组件和测试；API 表必须与源码一致。

## 任务路由

- 改 Node API 文档：先读 `apps/node-server/src/routes`、`AGENTS.md` 与 `tests/`，再改 `guide/node-server.md`、`reference/api.md`。
- 改微前端/主题文档：先读 Shell/Core 对应实现与 `guide/ui-preferences.md`。
- 改版本表：核对 `pnpm-lock.yaml` / 官方 registry，不凭印象填写版本。
- 改 Git/Husky/提交规范：先核对 `package.json`、`.husky/`、`commitlint.config.mjs`、`lint-staged.config.mjs`、`scripts/validate-branch-name.mjs` 与 `.github/workflows/ci.yml`，再同步 `guide/git-workflow.md` 和 `CONTRIBUTING.md`。
- 新增文档页：在 `guide/`、`components/` 或 `reference/` 落盘，并在 `.vitepress/config.ts` 对应侧栏加入口。

## 验证

```bash
pnpm --filter @aurora/ui build
pnpm --filter @aurora/docs build
pnpm --filter @aurora/docs preview
```

涉及组件示例或暗色样式时，在 Preview 实际打开页面，检查水合、控制台错误、键盘/可访问名称、窄屏与暗色模式。文档页没有类型检查脚本，复杂 Vue 示例需由消费应用或构建结果验证。
