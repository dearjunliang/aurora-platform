# Java 服务端设计（遗留示例）

> 本文对应 `apps/server`。前端已全部切换到 Node / Express，本服务仅用于保留 Java + MyBatis-Plus 工程示例，不需要随页面启动。

## 分层与依赖

```text
Controller  →  Service  →  Mapper  →  MySQL
     │            │          │
   DTO/VO      领域规则     BaseMapper
     │            │
  Validation   Transaction
```

- **Controller**：协议、状态码、入参校验，不写 SQL。
- **Service**：业务用例、唯一性检查、事务边界。
- **Mapper**：继承 `BaseMapper`，需要复杂 SQL 时再增加 XML 或注解。
- **Entity**：仅表达持久化结构；对外返回 `UserResponse`，避免泄露逻辑删除和版本字段。
- **DTO / VO**：入参和出参分开，允许独立演进。

## MyBatis-Plus 配置

Spring Boot 4.2 使用模块化的 `spring-boot-starter-webmvc`、`spring-boot-starter-webmvc-test` 和 `spring-boot-starter-flyway`。其中测试 starter 提供新包名下的 `AutoConfigureMockMvc`，Flyway starter 负责自动配置与迁移执行；不要只引入 `flyway-core` 后假设启动时会自动迁移。

`MybatisPlusConfig` 注册：

| 插件                                | 职责                           |
| ----------------------------------- | ------------------------------ |
| `PaginationInnerInterceptor(MySQL)` | 将分页转换为数据库方言         |
| `BlockAttackInnerInterceptor`       | 阻止无 WHERE 的全表更新 / 删除 |
| `OptimisticLockerInnerInterceptor`  | 配合 `@Version` 防止并发覆盖   |

从 MyBatis-Plus 3.5.9 起，分页相关功能拆分为独立模块，因此必须保留 `mybatis-plus-jsqlparser` 依赖。当前 3.5.19 的 Spring 集成还将 `IService` / `ServiceImpl` 放在 `com.baomidou.mybatisplus.spring.service` 包下；不要继续照搬旧版 `extension.service` imports。

`@TableLogic` 把删除转换为更新 `deleted`；查询会自动追加未删除条件。`MetaObjectHandler` 在插入和更新时填充审计时间。

## 事务与并发

创建用户和更新状态标注 `@Transactional`。更新状态先查询完整实体，再 `updateById`：

1. 实体包含当前 `version`。
2. SQL 的 WHERE 同时匹配 `id` 与 `version`。
3. 成功后版本递增；并发修改导致更新行数为零时，不应视为成功。

示例服务保留了乐观锁基础设施；面向高并发生产场景时，还应为更新失败增加明确冲突提示或有限重试策略。

## 统一响应

```json
{
  "code": 0,
  "message": "success",
  "data": {},
  "traceId": "4e2f86f88ca04c48a69f",
  "timestamp": "2026-12-18T08:00:00Z"
}
```

- 成功：`code = 0`，HTTP 状态表达资源语义，例如创建返回 201。
- 参数错误：HTTP 400，返回可读校验消息。
- 唯一性冲突：HTTP 409。
- 资源不存在：HTTP 404。
- 未处理异常：HTTP 500，响应不暴露堆栈，详细堆栈只写服务端日志。

`TraceIdFilter` 接受格式合法的传入 `X-Trace-Id`，否则生成新值；响应头和响应体均携带，MDC 清理放在 `finally` 中。

## Flyway 迁移

| 文件                           | 作用                                 |
| ------------------------------ | ------------------------------------ |
| `V1__create_users_table.sql`   | 用户表、唯一约束、审计和逻辑删除字段 |
| `V2__seed_demo_users.sql`      | 幂等写入虚构演示用户                 |
| `V3__create_users_indexes.sql` | 团队与状态索引                       |

发布后的迁移文件不可修改。修复结构时新增 `V4__...sql`。生产发布前先备份并在同版本 MySQL 预演，不能只依赖 H2 测试。

## 测试策略

`UserControllerIntegrationTest` 使用真实 Spring Context、MockMvc、Flyway 和 H2 MySQL 模式，覆盖：

- 分页查询与 traceId。
- 创建用户及非法输入。
- 更新用户状态。

H2 提供快速回归；涉及 MySQL 特有 SQL、锁、排序规则或执行计划时，应增加 Testcontainers / 真实 MySQL 验证。

## 安全边界

示例没有认证授权。生产落地至少需要：统一身份认证、接口鉴权、字段级权限评估、数据库最小权限账号、密钥管理、HTTPS、限流与安全响应头。Actuator 和 Swagger 也应按环境限制暴露。
