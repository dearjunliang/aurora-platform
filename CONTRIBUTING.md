# Contributing to Aurora Platform

本项目采用 **GitHub Flow + Conventional Commits + Husky**。完整规范、示例与排障见 [GitHub Flow 与提交规范](apps/docs/guide/git-workflow.md)。

## 开始之前

- 工具链：Node.js 24、pnpm 12.29.0；Java 改动需要 JDK 21；涉及数据库时准备 MySQL 8.4 或可用实例。
- 安装依赖会在根目录自动执行 `prepare`（Husky），启用 `pre-commit` 与 `commit-msg` 钩子：

```bash
pnpm install
pnpm dev:node   # 唯一后端 API；无 MySQL 可用 NODE_DATA_DRIVER=memory
pnpm dev        # Shell + Core
pnpm dev:docs   # 文档站
```

## 开发步骤

1. 同步 `main` 并创建短生命周期分支：

```bash
git switch main
git pull --ff-only
git switch -c feat/shell-menu-collapse
```

2. 按 Conventional Commits 提交，例如 `fix(node-server): reject disabled user sessions`。类型包括 `feat`、`fix`、`docs`、`style`、`refactor`、`perf`、`test`、`build`、`ci`、`chore`、`revert`；可选 scope 见规范文档。
3. 保持分支更新使用 rebase：`git fetch origin && git rebase origin/main`。
4. 创建 PR 前运行与变更风险相称的检查；跨包、接口、认证权限或发布改动执行完整流水线：

```bash
pnpm verify:quick    # format:check + lint + typecheck
pnpm test:all        # 前端/Node 测试 + Java 测试
pnpm build:all       # 前端/文档/Node 构建 + Java 打包
```

5. 推送分支并按 [PR 模板](.github/pull_request_template.md) 创建 Pull Request，确保 `CI / verify` 通过；推荐使用 **Squash and merge**，并让 PR 标题符合提交规范。

## 本地钩子

- `pre-commit`：校验当前分支（禁止直接提交 `main`，要求 `<type>/<kebab-case>`），并对暂存文件执行 `lint-staged`。
- `commit-msg`：使用 commitlint 校验提交信息。
- 钩子由 `pnpm install` 自动安装；未生效时运行 `pnpm prepare`。不要常规使用 `--no-verify`；具体绕过方式与风险见规范文档。

## Pull Request 要求

- 一个 PR 聚焦一个目标，说明变更摘要、验证记录、风险与回滚方式。
- 不提交 `.env`、密钥、Cookie、Token、真实个人敏感数据；只提交 `.env.example` 等虚构示例。
- 接口、权限码、菜单路径、数据库迁移与文档同步更新；涉及页面或交互时附真实页面验证结果。
- 数据库迁移只追加，不修改已发布历史；Java 遗留服务不被重新作为前端接口来源。

## 文档索引

- [GitHub Flow 与提交规范](apps/docs/guide/git-workflow.md)
- [开发指南](apps/docs/guide/development.md)
- [快速开始](apps/docs/guide/getting-started.md)
- [目录契约](apps/docs/reference/directory.md)
