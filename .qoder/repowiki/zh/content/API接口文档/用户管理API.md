# 用户管理API

<cite>
**本文档引用的文件**
- [backend/src/modules/user/user.controller.ts](file://backend/src/modules/user/user.controller.ts)
- [backend/src/modules/user/user.service.ts](file://backend/src/modules/user/user.service.ts)
- [backend/src/modules/user/dto/user.dto.ts](file://backend/src/modules/user/dto/user.dto.ts)
- [backend/src/common/dto/pagination.dto.ts](file://backend/src/common/dto/pagination.dto.ts)
- [backend/src/common/interfaces/index.ts](file://backend/src/common/interfaces/index.ts)
- [backend/src/common/decorators/permissions.decorator.ts](file://backend/src/common/decorators/permissions.decorator.ts)
- [backend/src/common/guards/permissions.guard.ts](file://backend/src/common/guards/permissions.guard.ts)
- [backend/src/common/interceptors/transform.interceptor.ts](file://backend/src/common/interceptors/transform.interceptor.ts)
- [backend/src/common/filters/all-exceptions.filter.ts](file://backend/src/common/filters/all-exceptions.filter.ts)
- [backend/src/modules/role/role.service.ts](file://backend/src/modules/role/role.service.ts)
- [backend/src/modules/permission/permission.service.ts](file://backend/src/modules/permission/permission.service.ts)
- [backend/prisma/schema.prisma](file://backend/prisma/schema.prisma)
- [frontend/src/api/user.ts](file://frontend/src/api/user.ts)
- [frontend/src/types/index.ts](file://frontend/src/types/index.ts)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本文件为用户管理模块的完整API文档，覆盖用户CRUD操作（创建、查询列表、查询详情、更新、更新状态、删除）以及分页查询参数、排序规则、筛选条件、角色关联、状态字段与权限控制。文档同时提供请求体格式、响应数据结构与错误处理机制，并说明批量与单个操作的接口差异。

## 项目结构
用户管理模块位于后端的 `modules/user` 目录，采用标准的NestJS分层设计：
- 控制器（Controller）：暴露REST接口，负责接收请求与返回响应
- 服务（Service）：封装业务逻辑，与数据库交互
- DTO：定义请求与响应的数据结构与校验规则
- 模块（Module）：装配控制器与服务
- 前端API：统一调用后端接口

```mermaid
graph TB
subgraph "后端"
UC["UserController<br/>用户控制器"]
US["UserService<br/>用户服务"]
DTO["User DTO<br/>Create/Update/Query"]
PM["Permissions Guard<br/>权限守卫"]
INT["Transform Interceptor<br/>统一响应包装"]
EXC["All Exceptions Filter<br/>异常过滤器"]
PRISMA["PrismaService<br/>数据库访问"]
end
subgraph "前端"
FE_API["user.ts<br/>前端API封装"]
TYPES["types/index.ts<br/>类型定义"]
end
FE_API --> UC
UC --> PM
UC --> US
US --> PRISMA
US --> INT
INT --> UC
PM --> UC
EXC --> UC
TYPES --> FE_API
```

**图表来源**
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)
- [backend/src/modules/user/user.service.ts:1-129](file://backend/src/modules/user/user.service.ts#L1-L129)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/common/interceptors/transform.interceptor.ts:1-19](file://backend/src/common/interceptors/transform.interceptor.ts#L1-L19)
- [backend/src/common/filters/all-exceptions.filter.ts:1-57](file://backend/src/common/filters/all-exceptions.filter.ts#L1-L57)
- [frontend/src/api/user.ts:1-30](file://frontend/src/api/user.ts#L1-L30)
- [frontend/src/types/index.ts:1-301](file://frontend/src/types/index.ts#L1-L301)

**章节来源**
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)
- [backend/src/modules/user/user.service.ts:1-129](file://backend/src/modules/user/user.service.ts#L1-L129)
- [frontend/src/api/user.ts:1-30](file://frontend/src/api/user.ts#L1-L30)

## 核心组件
- 用户控制器：定义所有用户相关接口，使用权限装饰器保护接口
- 用户服务：实现业务逻辑，包括创建、查询、更新、删除、状态变更；对密码进行哈希处理；返回不包含敏感字段的用户对象
- 用户DTO：定义创建、更新、查询的输入参数与校验规则
- 分页DTO：统一的分页参数定义
- 权限守卫：基于角色的权限控制，确保用户具备相应权限才能访问接口
- 统一响应拦截器：将业务返回值包装为统一的响应结构
- 异常过滤器：捕获异常并返回标准化错误响应
- Prisma模型：用户、角色、权限模型及关联关系

**章节来源**
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)
- [backend/src/modules/user/user.service.ts:1-129](file://backend/src/modules/user/user.service.ts#L1-L129)
- [backend/src/modules/user/dto/user.dto.ts:1-65](file://backend/src/modules/user/dto/user.dto.ts#L1-L65)
- [backend/src/common/dto/pagination.dto.ts:1-20](file://backend/src/common/dto/pagination.dto.ts#L1-L20)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/common/interceptors/transform.interceptor.ts:1-19](file://backend/src/common/interceptors/transform.interceptor.ts#L1-L19)
- [backend/src/common/filters/all-exceptions.filter.ts:1-57](file://backend/src/common/filters/all-exceptions.filter.ts#L1-L57)
- [backend/prisma/schema.prisma:12-28](file://backend/prisma/schema.prisma#L12-L28)

## 架构总览
用户管理模块遵循典型的MVC模式，结合权限控制与统一响应包装，形成清晰的职责边界。

```mermaid
sequenceDiagram
participant FE as "前端应用"
participant CTRL as "UserController"
participant GUARD as "PermissionsGuard"
participant SVC as "UserService"
participant PRISMA as "PrismaService"
participant INT as "TransformInterceptor"
FE->>CTRL : "HTTP 请求"
CTRL->>GUARD : "校验权限"
GUARD-->>CTRL : "通过/拒绝"
alt "权限通过"
CTRL->>SVC : "调用业务方法"
SVC->>PRISMA : "数据库操作"
PRISMA-->>SVC : "返回结果"
SVC-->>CTRL : "业务结果"
CTRL->>INT : "统一响应包装"
INT-->>FE : "标准化响应"
else "权限不足"
CTRL-->>FE : "403 Forbidden"
end
```

**图表来源**
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/modules/user/user.service.ts:1-129](file://backend/src/modules/user/user.service.ts#L1-L129)
- [backend/src/common/interceptors/transform.interceptor.ts:1-19](file://backend/src/common/interceptors/transform.interceptor.ts#L1-L19)

## 详细组件分析

### 接口总览
- 创建用户
  - 方法：POST
  - 路径：/users
  - 权限：user:create
  - 功能：创建新用户，密码自动哈希
- 获取用户列表
  - 方法：GET
  - 路径：/users
  - 权限：user:read
  - 功能：支持分页、按用户名关键词与状态筛选
- 获取用户详情
  - 方法：GET
  - 路径：/users/:id
  - 权限：user:read
  - 功能：返回用户详情，包含角色信息
- 更新用户
  - 方法：PUT
  - 路径：/users/:id
  - 权限：user:update
  - 功能：可更新用户名、邮箱、昵称、手机、角色ID、密码（如提供）
- 更新用户状态
  - 方法：PATCH
  - 路径：/users/:id/status
  - 权限：user:update
  - 功能：仅更新状态字段
- 删除用户
  - 方法：DELETE
  - 路径：/users/:id
  - 权限：user:delete
  - 功能：删除用户

**章节来源**
- [backend/src/modules/user/user.controller.ts:24-67](file://backend/src/modules/user/user.controller.ts#L24-L67)
- [frontend/src/api/user.ts:10-29](file://frontend/src/api/user.ts#L10-L29)

### 分页查询参数与筛选条件
- 分页参数
  - page：页码，默认1，最小1
  - pageSize：每页条数，默认10，最小1
- 查询筛选
  - username：用户名关键词（模糊匹配）
  - status：用户状态（0-禁用，1-启用）

排序规则
- 默认按创建时间降序（createdAt DESC）

**章节来源**
- [backend/src/common/dto/pagination.dto.ts:5-19](file://backend/src/common/dto/pagination.dto.ts#L5-L19)
- [backend/src/modules/user/dto/user.dto.ts:53-64](file://backend/src/modules/user/dto/user.dto.ts#L53-L64)
- [backend/src/modules/user/user.service.ts:42-72](file://backend/src/modules/user/user.service.ts#L42-L72)

### 请求体格式与响应数据结构

#### 创建用户
- 请求体字段
  - username：字符串，必填，长度3-50
  - email：邮箱，必填
  - password：字符串，必填，长度≥6
  - nickname：字符串，可选，最大长度50
  - phone：字符串，可选，最大长度20
  - roleId：整数，必填
- 响应数据结构
  - 包含用户基本信息与角色简要信息，不包含密码字段

**章节来源**
- [backend/src/modules/user/dto/user.dto.ts:14-49](file://backend/src/modules/user/dto/user.dto.ts#L14-L49)
- [backend/src/modules/user/user.service.ts:14-40](file://backend/src/modules/user/user.service.ts#L14-L40)
- [backend/prisma/schema.prisma:12-28](file://backend/prisma/schema.prisma#L12-L28)

#### 更新用户
- 请求体字段
  - username：字符串，可选
  - email：邮箱，可选
  - password：字符串，可选（如提供则自动哈希）
  - nickname：字符串，可选
  - phone：字符串，可选
  - roleId：整数，可选
- 响应数据结构
  - 同创建用户

**章节来源**
- [backend/src/modules/user/dto/user.dto.ts:51-51](file://backend/src/modules/user/dto/user.dto.ts#L51-L51)
- [backend/src/modules/user/user.service.ts:89-110](file://backend/src/modules/user/user.service.ts#L89-L110)

#### 查询用户列表
- 查询参数
  - page、pageSize：分页参数
  - username：用户名关键词
  - status：状态
- 响应数据结构
  - list：用户数组（每项不包含密码）
  - total：总数
  - page、pageSize、totalPages：分页信息

**章节来源**
- [backend/src/modules/user/user.service.ts:42-72](file://backend/src/modules/user/user.service.ts#L42-L72)
- [backend/src/common/interfaces/index.ts:8-14](file://backend/src/common/interfaces/index.ts#L8-L14)

#### 查询用户详情
- 路径参数
  - id：用户ID（整数）
- 响应数据结构
  - 用户详情（不包含密码），包含角色信息

**章节来源**
- [backend/src/modules/user/user.service.ts:74-87](file://backend/src/modules/user/user.service.ts#L74-L87)

#### 更新用户状态
- 路径参数
  - id：用户ID（整数）
- 请求体字段
  - status：整数（0-禁用，1-启用）
- 响应数据结构
  - 用户对象（不包含密码）

**章节来源**
- [backend/src/modules/user/user.controller.ts:52-60](file://backend/src/modules/user/user.controller.ts#L52-L60)
- [backend/src/modules/user/user.service.ts:112-121](file://backend/src/modules/user/user.service.ts#L112-L121)

#### 删除用户
- 路径参数
  - id：用户ID（整数）
- 响应数据结构
  - { id: number }

**章节来源**
- [backend/src/modules/user/user.controller.ts:62-67](file://backend/src/modules/user/user.controller.ts#L62-L67)
- [backend/src/modules/user/user.service.ts:123-127](file://backend/src/modules/user/user.service.ts#L123-L127)

### 权限控制与角色关联
- 权限装饰器
  - 使用 RequirePermissions(...) 为接口声明所需权限
- 权限守卫
  - 从请求上下文中获取当前用户角色ID
  - 查询角色对应的权限集合
  - 判断是否满足所有必需权限
- 角色关联
  - 用户模型包含 roleId 外键，关联角色表
  - 查询时包含角色信息（id、name、code）

**章节来源**
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/prisma/schema.prisma:12-28](file://backend/prisma/schema.prisma#L12-L28)
- [backend/src/modules/user/user.service.ts:55-55](file://backend/src/modules/user/user.service.ts#L55-L55)

### 错误处理机制
- 统一响应包装
  - 成功响应被包装为 { code, message, data, timestamp }
- 异常过滤器
  - 捕获HTTP异常与未知异常，返回标准化错误响应
- 典型错误场景
  - 用户不存在：404 Not Found
  - 权限不足：403 Forbidden
  - 用户名或邮箱冲突：409 Conflict
  - 服务器内部错误：500 Internal Server Error

**章节来源**
- [backend/src/common/interceptors/transform.interceptor.ts:1-19](file://backend/src/common/interceptors/transform.interceptor.ts#L1-L19)
- [backend/src/common/filters/all-exceptions.filter.ts:1-57](file://backend/src/common/filters/all-exceptions.filter.ts#L1-L57)
- [backend/src/modules/user/user.service.ts:21-23](file://backend/src/modules/user/user.service.ts#L21-L23)
- [backend/src/modules/user/user.service.ts:80-82](file://backend/src/modules/user/user.service.ts#L80-L82)

### 批量操作与单个操作
- 单个操作
  - 通过路径参数指定具体资源ID（如 /users/:id）
- 批量操作
  - 当前用户模块未提供批量操作接口
  - 如需批量操作，可在前端或业务层循环调用单个操作接口

**章节来源**
- [backend/src/modules/user/user.controller.ts:24-67](file://backend/src/modules/user/user.controller.ts#L24-L67)
- [frontend/src/api/user.ts:10-29](file://frontend/src/api/user.ts#L10-L29)

## 依赖关系分析

```mermaid
classDiagram
class UserController {
+create(dto)
+findAll(query)
+findOne(id)
+update(id,dto)
+updateStatus(id,status)
+remove(id)
}
class UserService {
+create(dto)
+findAll(query)
+findOne(id)
+update(id,dto)
+updateStatus(id,status)
+remove(id)
}
class PermissionsGuard {
+canActivate(context)
}
class TransformInterceptor {
+intercept(context,next)
}
class AllExceptionsFilter {
+catch(exception,host)
}
UserController --> UserService : "依赖"
UserController --> PermissionsGuard : "权限校验"
UserService --> TransformInterceptor : "统一响应"
UserController --> AllExceptionsFilter : "异常处理"
```

**图表来源**
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)
- [backend/src/modules/user/user.service.ts:1-129](file://backend/src/modules/user/user.service.ts#L1-L129)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/common/interceptors/transform.interceptor.ts:1-19](file://backend/src/common/interceptors/transform.interceptor.ts#L1-L19)
- [backend/src/common/filters/all-exceptions.filter.ts:1-57](file://backend/src/common/filters/all-exceptions.filter.ts#L1-L57)

**章节来源**
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)
- [backend/src/modules/user/user.service.ts:1-129](file://backend/src/modules/user/user.service.ts#L1-L129)

## 性能考虑
- 查询优化
  - 列表查询使用分页与索引字段（username、status）进行过滤
  - 默认按创建时间倒序，有利于热点数据的快速展示
- 并发与事务
  - 创建用户时检查唯一性约束（用户名/邮箱），避免重复
  - 密码哈希在服务层异步执行，不影响接口响应
- 响应体积
  - 返回用户对象时不包含密码字段，减少传输开销

**章节来源**
- [backend/src/modules/user/user.service.ts:14-40](file://backend/src/modules/user/user.service.ts#L14-L40)
- [backend/src/modules/user/user.service.ts:42-72](file://backend/src/modules/user/user.service.ts#L42-L72)

## 故障排除指南
- 400 Bad Request
  - 参数校验失败：检查请求体字段类型与长度限制
- 401 Unauthorized
  - 缺少或无效的认证信息
- 403 Forbidden
  - 当前用户角色不具备所需权限（user:create、user:read、user:update、user:delete）
- 404 Not Found
  - 查询的用户不存在
- 409 Conflict
  - 用户名或邮箱已存在
- 500 Internal Server Error
  - 服务器异常，查看日志定位问题

**章节来源**
- [backend/src/common/guards/permissions.guard.ts:27-44](file://backend/src/common/guards/permissions.guard.ts#L27-L44)
- [backend/src/modules/user/user.service.ts:21-23](file://backend/src/modules/user/user.service.ts#L21-L23)
- [backend/src/modules/user/user.service.ts:80-82](file://backend/src/modules/user/user.service.ts#L80-L82)
- [backend/src/common/filters/all-exceptions.filter.ts:29-46](file://backend/src/common/filters/all-exceptions.filter.ts#L29-L46)

## 结论
用户管理模块提供了完善的CRUD能力与权限控制，配合统一的响应包装与异常处理，能够稳定支撑前端业务需求。当前未提供批量操作接口，如需批量处理可在前端或业务层以循环方式调用单个操作接口。

## 附录

### 数据模型关系图

```mermaid
erDiagram
USER {
int id PK
string username UK
string email UK
string password
string nickname
string phone
int status
int role_id FK
timestamp created_at
timestamp updated_at
}
ROLE {
int id PK
string name UK
string code UK
int status
timestamp created_at
timestamp updated_at
}
PERMISSION {
int id PK
string name
string code UK
enum type
int parent_id
string path
string icon
int sort
int status
timestamp created_at
timestamp updated_at
}
ROLE_PERMISSION {
int role_id PK
int permission_id PK
}
USER }o--|| ROLE : "belongsTo"
ROLE }o--o{ PERMISSION : "has many via ROLE_PERMISSION"
```

**图表来源**
- [backend/prisma/schema.prisma:12-71](file://backend/prisma/schema.prisma#L12-L71)

### 前后端类型映射

```mermaid
classDiagram
class User {
+number id
+string username
+string email
+string? nickname
+string? phone
+number status
+number roleId
+Role? role
+string createdAt
+string updatedAt
}
class Role {
+number id
+string name
+string code
}
class CreateUserParams {
+string username
+string email
+string password
+string? nickname
+string? phone
+number roleId
}
class UpdateUserParams {
+string? username
+string? email
+string? password
+string? nickname
+string? phone
+number? roleId
}
class QueryUserParams {
+number? page
+number? pageSize
+string? username
+number? status
}
User --> Role : "包含"
CreateUserParams --> User : "创建请求"
UpdateUserParams --> User : "更新请求"
QueryUserParams --> User : "查询条件"
```

**图表来源**
- [frontend/src/types/index.ts:52-81](file://frontend/src/types/index.ts#L52-L81)
- [backend/src/modules/user/dto/user.dto.ts:14-64](file://backend/src/modules/user/dto/user.dto.ts#L14-L64)