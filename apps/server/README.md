# aurora-server

Spring Boot 4.2 + MyBatis-Plus 3.5.19 + MySQL 8.4 的独立遗留示例服务。

> 当前 Shell / Core 已全部切换到 `apps/node-server`，前端不会调用本服务。只有需要运行 Java 示例时才启动它。

## 启动与测试

```bash
# 在仓库根目录
pnpm dev:server

# 或在本目录
./mvnw spring-boot:run
./mvnw test
./mvnw clean package
java -jar target/aurora-server.jar
```

默认读取根目录 `.env`，再允许操作系统环境变量覆盖。数据库连接默认值仅用于本机。

## 包结构

```text
com.aurora.platform
├── common/                  # ApiResponse、分页响应、异常、traceId
├── config/                  # MyBatis 插件、审计填充、CORS、OpenAPI
├── system/                  # 系统级 API
└── user/                    # 按业务域聚合
    ├── controller/          # HTTP 协议与参数校验
    ├── dto/                 # 入参模型
    ├── entity/              # 数据库映射
    ├── enums/               # 领域枚举
    ├── mapper/              # BaseMapper 数据访问
    ├── service/             # 业务用例与事务
    └── vo/                  # 出参模型
```

## 数据访问规则

- 单表 CRUD 使用 `IService` / `BaseMapper`，不重复手写 XML。
- 分页必须保留 `PaginationInnerInterceptor` 与 `mybatis-plus-jsqlparser`。
- 更新用户状态时先读取实体，再 `updateById`，让 `@Version` 乐观锁生效。
- 删除默认走 `@TableLogic`，禁止在业务代码中绕开逻辑删除执行物理删除。
- `createdAt` / `updatedAt` 由 `MetaObjectHandler` 填充，不依赖数据库 `ON UPDATE`。
- 新结构变更必须新增递增 Flyway SQL，禁止修改已经发布过的迁移。

## 本地与测试数据库

默认 `application.yml` 连接 MySQL；`application-test.yml` 使用 H2 MySQL 兼容模式执行相同迁移。H2 用于快速 API 集成测试，不能替代上线前的真实 MySQL 验证。

Swagger：`/swagger-ui.html`；OpenAPI JSON：`/v3/api-docs`；健康检查：`/actuator/health`。
