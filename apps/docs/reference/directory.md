# 目录契约

```text
aurora-platform/
├── apps/
│   ├── shell/
│   │   ├── src/
│   │   │   ├── api/              # Node 认证、用户、RBAC/菜单、通知 API
│   │   │   ├── components/       # 递归菜单项、通知抽屉
│   │   │   ├── layouts/          # 主应用布局、动态菜单与侧栏收缩
│   │   │   ├── micro/            # Qiankun 装载与全局状态
│   │   │   ├── pages/            # 登录、总览、架构、系统管理与错误页
│   │   │   ├── router/           # 公共登录、受保护布局与子应用通配路由
│   │   │   ├── stores/           # 认证、导航权限、微应用状态与主题偏好
│   │   │   └── styles/           # 主应用布局与内容滚动边界
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   └── package.json
│   ├── core/
│   │   ├── src/
│   │   │   ├── layouts/          # 业务页签与独立主题控件
│   │   │   ├── micro/            # 双模式生命周期与全局状态契约
│   │   │   ├── pages/            # 纯业务页面（概览、运行设置）
│   │   │   ├── router/           # 动态 base 的业务子路由，无认证守卫
│   │   │   └── styles/           # 子应用局部样式
│   │   └── vite.config.ts        # 原生生命周期、端口、代理、公共路径
│   ├── docs/
│   │   ├── .vitepress/           # 导航、主题与组件注册
│   │   ├── guide/                # 工程指南与访问控制
│   │   ├── components/           # 组件 API 与在线示例
│   │   └── reference/            # 目录、版本、接口参考
│   ├── server/
│   │   ├── .mvn/wrapper/         # Maven Wrapper 配置
│   │   ├── src/main/java/        # 旧版 Spring Boot 遗留示例，前端不调用
│   │   ├── src/main/resources/
│   │   │   ├── db/migration/     # Java Flyway SQL（仅该遗留服务使用）
│   │   │   └── application.yml
│   │   ├── src/test/             # MockMvc + H2 集成测试
│   │   ├── Dockerfile
│   │   └── pom.xml
│   └── node-server/
│       ├── src/auth/             # scrypt、会话 Cookie、令牌哈希
│       ├── src/db/               # Drizzle schema、迁移与 MySQL 仓储
│       ├── src/http/             # 统一响应
│       ├── src/middleware/       # 认证、按钮权限与异常处理
│       ├── src/rbac/             # 菜单/角色种子、树构建、内存与 MySQL 仓储
│       ├── src/repository/       # UserStore 契约、内存实现、通知仓储
│       ├── src/routes/           # auth、users、menus、roles、notifications、system
│       ├── drizzle/              # 递增 Node SQL 迁移与 journal
│       ├── tests/                # Supertest + node:test
│       ├── package.json
│       └── tsconfig.build.json
├── packages/
│   ├── ui/
│   │   ├── src/components/       # Au* Vue 组件
│   │   ├── src/theme.css        # 日/夜间共享设计令牌
│   │   ├── src/types.ts          # 对外 Props 类型
│   │   ├── tests/                # Vitest + Vue Test Utils
│   │   └── vite.config.ts        # Library mode + 主题令牌 / CSS 提取
│   └── shared/
│       ├── src/types/            # API、认证、用户、RBAC、通知、全局状态契约
│       ├── src/utils/            # 纯函数
│       └── tests/
├── deploy/nginx.conf.example
├── .github/
│   ├── workflows/ci.yml          # PR / main 完整质量门禁
│   └── pull_request_template.md  # PR 摘要、验证与检查清单
├── .husky/                       # pre-commit（分支 + lint-staged）与 commit-msg
├── scripts/validate-branch-name.mjs
├── commitlint.config.mjs         # Conventional Commits 规则
├── lint-staged.config.mjs        # 暂存文件 ESLint / Prettier
├── CONTRIBUTING.md               # 贡献与 GitHub Flow 快速入口
├── compose.yaml
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
└── eslint.config.js
```

## 放置判断

| 新内容                   | 应放置位置                                               |
| ------------------------ | -------------------------------------------------------- |
| 可独立访问和部署的前端   | `apps/<app>`                                             |
| Java 遗留领域示例        | `apps/server`                                            |
| 平台认证、RBAC、业务 API | `apps/node-server` 或新的 `apps/<service>`               |
| 多应用复用 Vue 组件      | `packages/ui`                                            |
| 多应用复用类型 / 纯函数  | `packages/shared`                                        |
| 只属于某页面的组件       | 对应 `apps/<app>/src`                                    |
| Node 数据库结构变更      | `apps/node-server/drizzle` 递增迁移与 `src/db/schema.ts` |
| Java 遗留示例结构变更    | `apps/server/src/main/resources/db/migration`            |
| Git hooks 与提交校验     | 根目录 `.husky/`、`scripts/` 与 `commitlint.config.mjs`  |
| 一次性脚本、临时输出     | 不进入正式源码树                                         |

## 命名

- 包名统一 `@aurora/*`，Java 包统一 `com.aurora.platform`。
- Git 分支使用 `<type>/<kebab-case>`，提交信息使用 Conventional Commits，详见 [GitHub Flow 与提交规范](../guide/git-workflow.md)。
- Vue 共享组件使用 `Au` 前缀，页面使用 `*Page.vue`，布局使用 `*Layout.vue`。
- Node 迁移使用递增序号 `NNNN_description.sql`，语句以 `--> statement-breakpoint` 分隔；Java 遗留迁移使用 `V<递增版本>__<动词与对象>.sql`。
- 环境变量使用大写蛇形，前端需暴露的变量使用 `VITE_` 前缀。
