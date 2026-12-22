# 版本基线

以下版本于 **2026-12-19** 通过 npm registry / Maven Central 的 stable 元数据核验；Husky、lint-staged 与 commitlint 在 **2026-12-22** 补充核验。项目使用精确版本与 lockfile，避免安装时无提示漂移。

## 前端与工程

| 依赖         | 版本    | 选择说明                                                       |
| ------------ | ------- | -------------------------------------------------------------- |
| Node.js      | 24 LTS  | 当前运行基线，Vite 8 支持                                      |
| pnpm         | 12.29.0 | `packageManager` 锁定                                          |
| Turborepo    | 2.11.17 | 任务拓扑与缓存                                                 |
| Vue          | 3.5.48  | 稳定主线                                                       |
| Vue Router   | 5.7.5   | 与 Vue 3.5 / Vite 8 匹配                                       |
| Pinia        | 4.1.1   | 当前稳定状态管理                                               |
| Element Plus | 2.14.10 | Vue 3 组件体系                                                 |
| Vite         | 8.4.4   | 当前稳定构建主线                                               |
| Qiankun      | 3.0.0   | 运行时微前端；直接消费原生 ESM 生命周期导出                    |
| TypeScript   | 6.0.2   | 最新稳定 6.x；兼容当前 Vue/Volar 与 typescript-eslint 支持范围 |
| Vitest       | 5.1.2   | 单元测试                                                       |
| VitePress    | 1.6.4   | 采用稳定版而非预发布主线                                       |
| Husky        | 9.1.7   | Git hooks 管理器；`pnpm install` 触发 `prepare` 安装           |
| lint-staged  | 17.7.1  | 对暂存文件执行 ESLint / Prettier 快速检查                      |
| commitlint   | 21.3.0  | Conventional Commits 校验（cli + config-conventional）         |

## 服务端与数据

| 依赖              | 版本             | 选择说明                                              |
| ----------------- | ---------------- | ----------------------------------------------------- |
| Java              | 21 LTS           | 团队兼容基线；可用更新兼容 JDK 编译运行               |
| Spring Boot       | 4.2.1            | 使用模块化 `webmvc`、`webmvc-test`、`flyway` starters |
| MyBatis-Plus      | 3.5.19           | 使用专用 `mybatis-plus-spring-boot4-starter`          |
| Springdoc OpenAPI | 3.3.0            | 适配当前 Spring Boot 主线                             |
| Maven             | 3.9.16           | Wrapper 提供，无全局安装要求                          |
| MySQL             | 8.4 LTS          | 长期支持基线，避免创新版额外运维风险                  |
| Flyway            | Spring Boot 管理 | 由 Boot BOM 选择兼容版本                              |
| MySQL Connector/J | Spring Boot 管理 | 不单独追逐驱动版本，保持 BOM 一致                     |
| Express           | 5.3.0            | Node 唯一 API 服务（认证、RBAC、用户与通知）          |
| Zod               | 4.6.7            | Node 请求体与查询参数校验                             |
| Helmet            | 9.0.0            | Express 安全响应头                                    |
| Pino / pino-http  | 10.4.0 / 11.0.0  | Node 结构化日志与请求上下文                           |
| tsx               | 4.23.16          | Node TypeScript 开发、测试与监听                      |
| Supertest         | 7.3.2            | 不占用真实端口的 Express API 测试                     |
| Drizzle ORM       | 0.45.4           | Node 用户、会话与 RBAC 菜单/角色的 MySQL 类型安全访问 |
| mysql2            | 3.27.0           | MySQL 连接与连接池                                    |
| drizzle-kit       | 0.31.11          | Node SQL 迁移生成与管理                               |
| cookie-parser     | 1.4.7            | HttpOnly 会话 Cookie 解析                             |

## 为什么不是全部“最大版本号”

“前沿主流”同时包含新能力和可维护性：

- 框架、语言库采用当前稳定版。
- 基础设施优先 LTS，例如 Java 21 和 MySQL 8.4。
- 驱动、日志、序列化等由 Spring Boot BOM 管理，避免手工拼出未经验证的组合。
- 不采用 Maven 4 RC 等预发布版本作为默认构建工具。

## 升级流程

1. 阅读官方 release notes 和迁移指南，特别是 Vite、Qiankun、Spring Boot 的大版本变更。
2. 在独立分支更新 catalog / POM 和 lockfile。
3. 执行 `pnpm test:all && pnpm build:all`。
4. 验证独立与集成微前端、深层路由、真实 MySQL 迁移。
5. 更新本页核验日期和变更说明。
