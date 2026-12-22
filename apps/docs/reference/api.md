# REST API

前端统一使用 Node / Express：`/api/node/v1`，默认直连地址 `http://localhost:8081`。开发与 Preview 通过同源代理访问，页面不直接写后端主机地址。

Java `/api/v1` 仅保留为独立遗留示例，不再被前端调用。

## 通用响应

| 字段        | 类型        | 说明                               |
| ----------- | ----------- | ---------------------------------- |
| `code`      | `number`    | 成功为 0；失败通常与 HTTP 状态一致 |
| `message`   | `string`    | 可读消息，不包含堆栈               |
| `data`      | `T \| null` | 业务数据                           |
| `traceId`   | `string`    | 与 Node 响应头 `X-Request-Id` 一致 |
| `timestamp` | `string`    | ISO-8601 时间                      |

## 认证接口

### `POST /auth/login`

公开接口。请求：

```json
{
  "username": "admin",
  "password": "Aurora@2026"
}
```

成功返回 HTTP 200，并写入 `aurora_session` HttpOnly Cookie：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "user": {
      "id": 1,
      "username": "admin",
      "displayName": "示例管理员",
      "role": "ADMIN",
      "status": "ENABLED"
    },
    "expiresAt": "2026-12-21T18:00:00.000Z"
  },
  "traceId": "4e2f86f88ca04c48a69f",
  "timestamp": "2026-12-21T10:00:00.000Z"
}
```

响应中的用户字段仅为例示节选。实际 `User` 还包含邮箱、团队与审计时间。登录失败返回 401，不区分用户名或密码具体哪一项错误；参数不合法返回 400。

### `GET /auth/me`

要求有效 Cookie，返回当前用户和会话过期时间。匿名、会话过期、用户被停用或删除均返回 401。

### `POST /auth/logout`

删除服务端会话并清理 Cookie，返回 `{ "loggedOut": true }`。重复退出幂等。

Cookie 属性：`HttpOnly`、`SameSite=Lax`、`Path=/api/node/v1`，生产启用 `Secure`。原始令牌不出现在 JSON 响应中，数据库只保存令牌哈希。

## 用户对象

| 字段                      | 类型                  | 说明                                          |
| ------------------------- | --------------------- | --------------------------------------------- |
| `id`                      | `number`              | 自增主键                                      |
| `username`                | `string`              | 3–32 位登录名，唯一                           |
| `displayName`             | `string`              | 显示名称                                      |
| `email`                   | `string`              | 唯一邮箱                                      |
| `department`              | `string`              | 所属团队                                      |
| `role`                    | `string`              | 角色编码，内置 `ADMIN`、`MEMBER` 或自定义角色 |
| `status`                  | `ENABLED \| DISABLED` | 用户状态                                      |
| `createdAt` / `updatedAt` | `string`              | ISO 时间                                      |

## 用户接口

### `GET /users`

要求登录。查询参数：

| 参数       | 默认 | 约束                               |
| ---------- | ---- | ---------------------------------- |
| `page`     | 1    | 整数，≥ 1                          |
| `pageSize` | 10   | 整数，1–100                        |
| `keyword`  | 空   | 最长 100；匹配登录名、显示名、邮箱 |

返回 `ApiResponse<PageResult<User>>`。

### `POST /users`

按钮权限 `system:user:create`。请求：

```json
{
  "username": "newdev",
  "displayName": "新研发成员",
  "email": "newdev@example.com",
  "department": "平台研发部",
  "password": "Member@12345",
  "role": "MEMBER"
}
```

`password` 至少 8 位、最长 128 位，仅用于生成 scrypt 哈希。`role` 可省略，默认 `MEMBER`；指定角色必须已存在，否则返回 400。成功返回 201；重复登录名或邮箱返回 409；非法输入返回 400；缺少按钮权限或非 ADMIN 普通成员被拒绝时返回 403。

### `PATCH /users/{id}/role`

按钮权限 `system:user:role`。请求 `{ "role": "USER_MANAGER" }`，角色必须存在；不能修改当前登录账号自己的角色，成功返回更新后的用户。

### `PATCH /users/{id}/status`

按钮权限 `system:user:status`：

```json
{ "status": "DISABLED" }
```

成功返回更新后的用户；资源不存在返回 404；并发版本冲突返回 409；不能停用当前登录账号自己。

### `DELETE /users/{id}`

按钮权限 `system:user:delete`，执行逻辑删除并同步禁用账号。重复删除返回 404；不能删除当前登录账号。

## 菜单与角色 RBAC

- `GET /menus/navigation`：登录用户；返回当前角色 `{ menus, permissions }`。`menus` 只含目录与页面，按钮权限在 `permissions`。ADMIN 固定拥有全部启用权限。
- `GET/POST/PATCH/DELETE /menus`：权限码 `system:menu:view/create/edit/delete`。按钮必须挂在页面下，页面/目录挂在目录下；有子节点或内置节点不可删除，内置菜单不可改路径。
- `GET /roles`：`system:role:view`，返回角色及 `menuIds`；ADMIN 的 `menuIds` 为全部菜单。
- `GET /roles/options`：登录用户；角色下拉选项。
- `POST /roles`：`system:role:create`；编码为 2–16 位大写字母、数字或下划线。
- `PATCH /roles/{id}`：元数据需 `system:role:edit`，修改 `menuIds` 还需 `system:role:permission`；ADMIN 不可修改。
- `DELETE /roles/{id}`：`system:role:delete`；内置角色或仍有用户使用返回 409。

权限码由 Node 校验，前端按钮显隐只用于体验。完整流程见 [认证与访问控制](../guide/access-control.md)。

## 通知接口

| 方法  | 路径                       | 说明                         |
| ----- | -------------------------- | ---------------------------- |
| GET   | `/notifications`           | 列表；支持 `read=true/false` |
| POST  | `/notifications`           | 创建通知，成功返回 201       |
| PATCH | `/notifications/{id}/read` | 标记已读；不存在返回 404     |

创建通知：

```json
{
  "title": "构建完成",
  "content": "Node 服务已完成本轮构建。",
  "level": "success"
}
```

`title` 为 1–60 字符，`content` 为 1–500 字符，`level` 支持 `info`、`success`、`warning`。通知示例当前为公开且使用内存仓储，生产接入时应补充认证与持久化。

## 系统接口

- `GET /system/health`：状态、运行时长与时间。
- `GET /system/info`：Node / Express 版本和服务能力。

生产环境应限制系统信息的网络暴露。排障时使用响应中的 `traceId` 关联 Pino 日志，不向用户展示服务端堆栈。
