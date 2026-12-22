# GitHub Flow 与提交规范

Aurora Platform 采用 **GitHub Flow**：`main` 分支始终保持可发布，所有变更都从 `main` 创建短生命周期分支，通过 Pull Request 和 CI 校验后合并回 `main`。本地使用 Husky、lint-staged 与 commitlint 提供快速反馈，GitHub Actions 负责完整质量门禁。

## 1. 核心原则

- `main` 只接受经过 PR 与 CI 校验的变更，不允许直接推送。
- 一个分支只解决一个明确问题，分支存活时间尽量控制在 1–3 天。
- 提交信息遵循 Conventional Commits；推荐使用 **Squash and merge**，并让 PR 标题符合提交规范。
- PR 需要写清变更目的、核心改动、验证记录和风险；涉及界面变更时附截图或录屏。
- 合并后删除工作分支，并同步本地 `main`，不要长期保留过期分支。

```text
main ──●──────────────●──────────●
        \            /          /
         feat/a ────●          /
                      \        /
                       fix/b ─●
```

## 2. 分支命名

格式：`<type>/<kebab-case-summary>`。

| type       | 适用场景                     | 示例                          |
| ---------- | ---------------------------- | ----------------------------- |
| `feat`     | 新功能或用户可见能力         | `feat/shell-menu-collapse`    |
| `fix`      | 修复缺陷                     | `fix/node-session-expiry`     |
| `docs`     | 仅文档、注释或示例变更       | `docs/github-flow-guide`      |
| `style`    | 仅格式或样式调整，不改变行为 | `style/shell-spacing-tokens`  |
| `refactor` | 不改变外部行为的重构         | `refactor/rbac-store`         |
| `perf`     | 性能优化                     | `perf/menu-tree-render`       |
| `test`     | 仅测试补充或调整             | `test/rbac-permission-cases`  |
| `build`    | 构建、依赖或工程配置         | `build/turbo-cache`           |
| `ci`       | CI/CD 工作流与自动化配置     | `ci/commitlint-workflow`      |
| `chore`    | 杂项维护、脚手架或仓库规范   | `chore/github-flow-and-husky` |
| `revert`   | 回滚某次已合并提交           | `revert/shell-menu-collapse`  |

命名规则：

- type 与提交信息的 type 保持一致。
- 描述使用小写英文、数字和连字符，不使用中文、下划线或空格。
- 分支总长度不超过 60 个字符。
- `main`、`master` 受保护，Husky 会拒绝直接提交。

```bash
# 从最新 main 创建分支
git switch main
git pull --ff-only
git switch -c feat/shell-menu-collapse

# 手动检查当前分支名
pnpm validate:branch
```

## 3. 提交信息规范

采用 Conventional Commits：

```text
<type>(<scope>): <subject>

[optional body]

[optional footer]
```

常见示例：

```text
feat(shell): add collapsible navigation menu
fix(node-server): reject disabled user sessions
docs(git): document GitHub Flow and Husky hooks
chore(repo): configure Husky and lint-staged
test(shared): cover global state subscription
ci: validate pull request commit messages
```

常用 type：`feat`、`fix`、`docs`、`style`、`refactor`、`perf`、`test`、`build`、`ci`、`chore`、`revert`。

可选 scope 列表：`repo`、`deps`、`ci`、`release`、`shell`、`core`、`node-server`、`server`、`shared`、`ui`、`docs`。跨应用改动可省略 scope，或选择最贴近的公共 scope。

约束：

- subject 使用简洁的动宾结构，不用句号结尾；标题总长度不超过 72 个字符。
- 破坏性变更使用 `!` 标记，或在 footer 中写 `BREAKING CHANGE: ...`。
- 正文每行尽量不超过 100 个字符，说明“为什么改”与影响范围，而不是逐行复述代码。
- 关联任务使用 footer，例如 `Refs: #12`、`Closes: #12`。

配置位置：`commitlint.config.mjs`。提交时由 Husky 的 `commit-msg` 钩子执行校验：

```bash
# 校验一段提交信息
printf 'feat(shell): add menu collapse\n' | pnpm exec commitlint

# 校验指定文件
pnpm exec commitlint --edit path/to/COMMIT_EDITMSG
```

## 4. Husky 本地钩子

依赖：`husky`、`lint-staged`、`@commitlint/cli`、`@commitlint/config-conventional`，全部锁定在根 `package.json`。

| Hook         | 命令                                             | 作用                                                               |
| ------------ | ------------------------------------------------ | ------------------------------------------------------------------ |
| `pre-commit` | `pnpm validate:branch` + `pnpm exec lint-staged` | 阻止在 `main` 或不合规分支名上提交；对暂存文件执行 ESLint/Prettier |
| `commit-msg` | `pnpm exec commitlint --edit "$1"`               | 校验提交信息是否符合 Conventional Commits                          |

关键文件：

- `.husky/pre-commit`、`.husky/commit-msg`
- `scripts/validate-branch-name.mjs`：分支保护与命名校验
- `lint-staged.config.mjs`：暂存文件处理规则
- `commitlint.config.mjs`：提交类型、scope 与标题约束

执行 `pnpm install` 时，根 `package.json` 的 `prepare` 脚本会运行 `husky`，把 Git hooks 安装到 `.husky/_`。克隆仓库后如果钩子未生效，可手动运行：

```bash
pnpm install
# 或只重新安装 Husky hooks
pnpm prepare
git config --get core.hooksPath
# 期望输出：.husky/_（相对路径显示可能为 .husky/_）
```

`lint-staged` 规则：

- `*.{js,mjs,ts,tsx,vue}`：依次执行 `eslint --fix`、`prettier --write`。
- `*.{css,html,json,jsonc,yaml,yml,md}`：执行 `prettier --write`。
- 生成的 `auto-imports.d.ts`、`components.d.ts` 与构建、依赖目录由 ESLint/Prettier 忽略规则排除。

钩子目标是与暂存内容相关的快速检查；完整 `typecheck`、`test`、`build` 由 PR 的 GitHub Actions 执行，避免每次本地提交耗时过长。

### 紧急绕过

仅当明确知道风险并已与团队沟通时使用：

```bash
# 跳过当前提交的全部 Git hooks
git commit --no-verify -m "chore(repo): emergency maintenance"

# 在 main 上受控提交（会跳过主分支保护提示）
ALLOW_MAIN_COMMIT=1 git commit -m "chore(repo): controlled hotfix"

# 临时关闭 Husky
HUSKY=0 git commit -m "chore(repo): temporary commit"
```

不要在常规 PR 中依赖绕过；review 时发现绕过记录应要求补充校验。

## 5. GitHub Flow 操作流程

1. **同步 `main`**：`git switch main && git pull --ff-only`。
2. **创建分支**：根据变更类型命名，例如 `git switch -c fix/node-session-expiry`。
3. **小步提交**：每完成一个可描述的逻辑单元就提交一次，信息遵循 Conventional Commits。
4. **保持分支最新**：`git fetch origin && git rebase origin/main`，冲突解决后执行 `git rebase --continue`；避免把 `main` 合并提交带入功能分支。
5. **推送分支**：`git push -u origin <branch>`。
6. **创建 Pull Request**：目标分支为 `main`，使用仓库的 PR 模板填写摘要、验证记录与风险；PR 标题将作为 squash commit 的最终信息。
7. **等待校验与评审**：确保 `CI / verify` 成功，处理评审意见并解决全部 conversation。
8. **合并**：推荐 **Squash and merge**；确认 PR 标题符合 `<type>(<scope>): <subject>`，合并后删除工作分支。
9. **同步本地**：`git switch main && git pull --ff-only && git branch -d <branch>`。

## 6. PR 与合并约束

PR 模板位于 `.github/pull_request_template.md`。提交 PR 前至少确认：

- 标题和提交信息符合规范，关联 Issue 或任务链接。
- 列出实际执行的验证命令与结果；涉及界面、路由、权限、主题或滚动时附验证记录或截图。
- 不包含真实密钥、Cookie、Token、个人敏感数据或被忽略文件。
- 数据库迁移只追加、不改历史，并说明迁移与回滚影响。
- 接口、权限码、菜单路径、文档和 `AGENTS.md` 已同步更新（如适用）。

建议在 GitHub `Settings → Branches` 为 `main` 配置以下保护规则（需要仓库管理员在远端开启）：

- Require a pull request before merging，至少 1 人 review。
- Require status checks to pass before merging：选择 `CI / verify`。
- Require conversation resolution before merging。
- 禁止 force push 与分支删除。
- 合并后自动删除 head branch，并推荐启用 linear history。

## 7. CI 流水线与检查项

`.github/workflows/ci.yml` 在 `push main` 和 `pull_request` 时执行：

| 阶段                | 命令 / 检查                                            | 说明                               |
| ------------------- | ------------------------------------------------------ | ---------------------------------- |
| Branch name         | `node scripts/validate-branch-name.mjs "$PR_HEAD_REF"` | 仅 PR：校验 head 分支命名          |
| Commit messages     | `pnpm exec commitlint --from <base> --to <head>`       | 仅 PR：逐个校验提交信息            |
| Format              | `pnpm format:check`                                    | Prettier 全仓检查                  |
| Lint                | `pnpm lint`                                            | ESLint 全仓检查                    |
| Typecheck           | `pnpm typecheck`                                       | Shared / UI / Shell / Core / Node  |
| Tests               | `pnpm test`                                            | Shared、UI 与 Node 测试            |
| Build               | `pnpm build`                                           | 前端、Node 服务与 VitePress 文档站 |
| Java test / package | `./mvnw test`、`./mvnw package -DskipTests`            | Java 遗留示例独立构建              |

PR 的 `verify` job 必须全部通过后才能合并。

## 8. 本地验证命令

```bash
pnpm validate:branch      # 校验当前分支名与是否在 main
pnpm format:check         # Prettier
pnpm lint                 # ESLint
pnpm typecheck            # 类型检查
pnpm verify:quick         # format:check + lint + typecheck
pnpm test:all             # 前端/Node 测试 + Java 测试
pnpm build:all            # 前端/文档/Node 构建 + Java 打包
```

日常提交依赖 Husky 快速拦截；创建 PR 前建议至少执行 `pnpm verify:quick`，涉及跨包、接口、数据库、认证权限或发布时执行 `pnpm test:all` 与 `pnpm build:all`。文档或 UI 变更还要启动真实页面验证，不以“构建通过”替代浏览器检查。

## 9. 常见问题

| 现象                         | 原因与处理                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------ |
| 提交时提示 `不能直接在 main` | 先用 `git switch -c <type>/<summary>` 切换分支；紧急受控操作显式设置 `ALLOW_MAIN_COMMIT=1` |
| 分支名不符合规范             | 按 `<type>/<kebab-case>` 修改；`git branch -m <new-name>` 后重新推送                       |
| commitlint 拒绝提交          | 检查 type、scope、标题长度与结尾句号；用 `printf ... \| pnpm exec commitlint` 先验证       |
| 钩子没有执行                 | 在仓库根目录运行 `pnpm install` 或 `pnpm prepare`，检查 `git config --get core.hooksPath`  |
| lint-staged 修改后仍有报错   | 查看具体 ESLint/Prettier 错误并修复；不要只靠重试或 `--no-verify`                          |
| CI 的 commitlint 失败        | PR 中某个历史提交不合规；在分支上 rebase 并修改对应 commit（不要改 `main` 历史）           |
| PR 的 branch name 失败       | 重命名远端分支：`git branch -m <new>`、推送新分支后更新 PR base/head                       |

更多工程步骤见 [开发指南](development.md)；文档站维护规则见仓库内 `apps/docs/AGENTS.md`。
