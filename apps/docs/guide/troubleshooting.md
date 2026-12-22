# 故障排查

## 微前端

| 现象                     | 优先检查                                 | 处理方式                                     |
| ------------------------ | ---------------------------------------- | -------------------------------------------- |
| 点击核心工作台后一直加载 | Core 是否监听 5174；`VITE_CORE_ENTRY`    | 先独立打开 Core，再看 Network 入口请求       |
| 子应用 JS / CSS 404      | Core 的 `base` / `VITE_CORE_PUBLIC_PATH` | 入口与资源公共路径一起修改                   |
| 集成模式路由空白         | Core history base                        | 集成模式必须为 `/core`，Shell 保留通配路由   |
| 二次进入出现重复状态     | unmount 清理                             | 取消订阅、卸载 Vue、清理定时器和第三方实例   |
| 开发环境入口跨域失败     | Core Vite CORS                           | 保留 `cors` 和 `Access-Control-Allow-Origin` |
| 主应用样式影响子应用     | 全局选择器与沙箱                         | 减少元素选择器，使用前缀和局部样式           |

## API 与数据库

| 现象                          | 优先检查                             | 处理方式                                                                |
| ----------------------------- | ------------------------------------ | ----------------------------------------------------------------------- |
| 页面提示无法连接服务端        | 8081 健康检查和 Vite 代理            | 访问 `/api/node/v1/system/health`，核对 Node 代理目标                   |
| Node 接口进入 Java 或返回 404 | `/api/node` 代理顺序与 8081 健康检查 | 确认更具体的 Node 代理位于 `/api` 前，访问 `/api/node/v1/system/health` |
| Node 创建通知返回 400         | Zod 字段约束或 JSON 语法             | 检查 title/content/level 与请求 Content-Type                            |
| Node 重启后通知消失           | 当前使用内存仓储                     | 这是示例预期行为；生产替换持久化仓储                                    |
| 登录后仍返回 401              | Cookie 是否写入并随请求携带          | 使用同源 `/api/node` 代理，Shell Axios 保留 `withCredentials=true`      |
| 登录后菜单为空或缺少层级      | `/menus/navigation`、角色授权、种子  | 用管理员检查菜单管理/角色权限；重启 Node 会增量补齐缺失内置节点         |
| 页面可见但按钮 403            | 角色是否授予对应按钮权限码           | 在角色权限页勾选按钮节点保存；Node 仍会按 `permissions` 校验            |
| 角色或菜单无法删除            | 内置节点或有子节点/用户占用          | 内置角色/菜单受保护；先调整子节点、用户角色或清空占用关系               |
| 新增页路径 403 或页面不存在   | 菜单节点路径与 Shell 路由是否一致    | 在菜单管理配置 `/...` 节点并授权，同时确认 Shell 已注册对应页面         |
| Node 提示缺少 NODE_DB_URL     | 默认使用 MySQL                       | 设置标准 `mysql://` URL；仅测试可显式 `NODE_DATA_DRIVER=memory`         |
| 日志出现原始 Cookie           | 自定义日志配置覆盖了脱敏             | 恢复 `authorization`、`cookie`、`set-cookie` 的 redact 规则             |
| 启动时报数据库连接失败        | MySQL 健康、JDBC、账号               | `docker compose ps`，检查 `.env`；Node 使用 `mysql://` 而非 JDBC URL    |
| Drizzle 迁移报多条 SQL 语法错 | 迁移缺少语句分隔标记                 | 每条 DDL 之间加入 `--> statement-breakpoint`，不要开 multipleStatements |
| 分页依赖报错                  | `mybatis-plus-jsqlparser`            | 保持与 MyBatis-Plus 同版本（仅 Java 遗留示例）                          |
| Flyway checksum 不匹配        | 已执行迁移被修改                     | 恢复历史文件，新增迁移修复；不要直接改 checksum                         |
| H2 通过而 MySQL 失败          | 方言、排序规则、索引或锁             | 在真实 MySQL 上补充集成验证                                             |
| 接口 409                      | 登录名/邮箱唯一约束或并发冲突        | 更换值；并发场景依据 traceId 查日志                                     |

## 工程工具

### `extension.service` 包不存在

MyBatis-Plus 3.5.19 的 Spring 服务基类位于 `com.baomidou.mybatisplus.spring.service`。将旧版 `com.baomidou.mybatisplus.extension.service.IService` 和对应 `ServiceImpl` imports 更新为新包名，无需额外复制实现类。

### `TS5102: Option baseUrl has been removed`

升级到 TypeScript 7 后使用相对 `paths`，不要恢复已移除的 `baseUrl`：

```json
{ "paths": { "@/*": ["./src/*"] } }
```

### `@aurora/ui` 样式或声明找不到

先构建依赖包：

```bash
pnpm --filter @aurora/shared build
pnpm --filter @aurora/ui build
```

根 `pnpm dev` / `pnpm build` 已通过 Turbo 自动处理依赖顺序。

### 端口被占用

Vite 使用 `strictPort`，不会悄悄换端口。停止明确属于当前工程的旧进程，或同步修改端口、子应用入口和 CORS。不要盲目终止不认识的进程。

### Maven 不存在

直接运行 `./mvnw`，无需全局安装 Maven。Wrapper 配置位于 `apps/server/.mvn/wrapper`，JDK 仍需单独准备。
