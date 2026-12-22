# AGENTS.md — apps/server

先读 [根级上下文](../../AGENTS.md)。本应用是 **Java 独立遗留示例**，当前 Shell/Core 不调用它。

## 职责与边界

- 保留 Spring Boot 4.2.1 + MyBatis-Plus 3.5.19 + MySQL 8 示例，供 Java 技术栈参考或独立运行。
- 默认不要为前端需求修改本应用；除非用户明确要求恢复 Java 对接或维护 Java 示例。
- 不读取 Node 的 `node_users` / `node_auth_sessions` 表；Java 只管理 Flyway 历史与 `users` 等自有表。
- 本服务没有当前 Node 登录/会话能力；不要把 `/api/v1` 写成前端认证 API。

## 关键位置

| 路径                                        | 作用                                                   |
| ------------------------------------------- | ------------------------------------------------------ |
| `src/main/java/com/aurora/platform/user/`   | 用户 controller / service / mapper / entity / dto / vo |
| `src/main/java/com/aurora/platform/common/` | `ApiResponse`、分页、异常、`X-Trace-Id`                |
| `src/main/java/com/aurora/platform/config/` | MyBatis-Plus 插件、审计填充、CORS、OpenAPI             |
| `src/main/resources/application.yml`        | MySQL、Flyway、Springdoc、端口 8080                    |
| `src/main/resources/db/migration/`          | `V1__...` 到 `V3__...`                                 |
| `src/test/`                                 | MockMvc + H2 MySQL 模式测试                            |

深度资料：[Java 服务端设计](../docs/guide/backend.md)。

## 不可破坏的约束

- Boot 4.2 使用 `spring-boot-starter-webmvc`、`spring-boot-starter-webmvc-test`、`spring-boot-starter-flyway`；MockMvc 注解在 `org.springframework.boot.webmvc.test.autoconfigure`。
- MyBatis-Plus 3.5.19 的 `IService`/`ServiceImpl` 在 `com.baomidou.mybatisplus.spring.service`，不要改回不存在的 `extension.service`。
- 保留 `mybatis-plus-jsqlparser`；分页依赖它。更新先查版本并保留乐观锁/逻辑删除/无 WHERE 防护。
- Flyway 已发布迁移不可改 checksum，只新增版本；V2 演示数据是幂等虚构数据，不写真实个人资料。
- 统一响应包含 `traceId`/`X-Trace-Id`，未处理异常不暴露堆栈；日志不得记录数据库密码。
- Java API 与 Node API 已分叉；不要为了“保持一致”静默改 Java 来匹配前端 Node 字段。

## 修改与验证

```bash
cd apps/server
./mvnw test
./mvnw clean package
# 仅需独立运行时：
./mvnw spring-boot:run
```

H2 测试不依赖 Docker，但不能证明真实 MySQL 的方言、排序与迁移。新增或改结构时先追加 Flyway SQL，再在同版本 MySQL 预演。完成时报告：仅影响 Java 示例，还是也会改变任何前端/共享契约；后者必须显式说明理由。
