# 认证API

<cite>
**本文引用的文件**
- [backend/src/modules/auth/auth.controller.ts](file://backend/src/modules/auth/auth.controller.ts)
- [backend/src/modules/auth/auth.service.ts](file://backend/src/modules/auth/auth.service.ts)
- [backend/src/modules/auth/dto/auth.dto.ts](file://backend/src/modules/auth/dto/auth.dto.ts)
- [backend/src/modules/auth/guards/jwt-auth.guard.ts](file://backend/src/modules/auth/guards/jwt-auth.guard.ts)
- [backend/src/modules/auth/strategies/jwt.strategy.ts](file://backend/src/modules/auth/strategies/jwt.strategy.ts)
- [backend/src/common/decorators/current-user.decorator.ts](file://backend/src/common/decorators/current-user.decorator.ts)
- [backend/src/common/decorators/public.decorator.ts](file://backend/src/common/decorators/public.decorator.ts)
- [backend/src/common/interfaces/index.ts](file://backend/src/common/interfaces/index.ts)
- [backend/src/common/interceptors/transform.interceptor.ts](file://backend/src/common/interceptors/transform.interceptor.ts)
- [backend/src/common/filters/all-exceptions.filter.ts](file://backend/src/common/filters/all-exceptions.filter.ts)
- [backend/src/app.module.ts](file://backend/src/app.module.ts)
- [backend/src/main.ts](file://backend/src/main.ts)
- [frontend/src/api/auth.ts](file://frontend/src/api/auth.ts)
- [frontend/src/store/auth.ts](file://frontend/src/store/auth.ts)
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
本文件为认证模块的详细API文档，覆盖以下三个核心接口：
- 用户登录
- 用户注册
- 获取当前用户信息（个人资料）

文档将说明每个接口的HTTP方法、URL路径、请求参数、响应格式与错误处理；解释JWT Bearer Token的使用方式与认证流程；提供请求与响应示例；并给出认证失败的常见错误码与解决方案。

## 项目结构
后端采用NestJS框架，认证模块位于 backend/src/modules/auth，包含控制器、服务、DTO、守卫与策略等。全局拦截器统一返回结构，异常过滤器统一错误响应。前端通过独立的API模块与状态管理进行认证交互。

```mermaid
graph TB
subgraph "后端"
AC["AuthController<br/>认证控制器"]
AS["AuthService<br/>认证服务"]
DTO["DTO<br/>登录/注册/响应模型"]
GUARD["JwtAuthGuard<br/>JWT守卫"]
STRAT["JwtStrategy<br/>JWT策略"]
DECOR["装饰器<br/>Public/CurrentUser"]
INT["TransformInterceptor<br/>统一响应包装"]
FILT["AllExceptionsFilter<br/>统一异常过滤"]
end
subgraph "前端"
FAPI["auth.ts<br/>认证API封装"]
FSTORE["auth.ts(状态)<br/>Zustand状态管理"]
end
AC --> AS
AS --> STRAT
AC --> DTO
AC --> DECOR
AC --> GUARD
AS --> INT
AS --> FILT
FAPI --> AC
FSTORE --> FAPI
```

**图表来源**
- [backend/src/modules/auth/auth.controller.ts:1-35](file://backend/src/modules/auth/auth.controller.ts#L1-L35)
- [backend/src/modules/auth/auth.service.ts:1-130](file://backend/src/modules/auth/auth.service.ts#L1-L130)
- [backend/src/modules/auth/dto/auth.dto.ts:1-64](file://backend/src/modules/auth/dto/auth.dto.ts#L1-L64)
- [backend/src/modules/auth/guards/jwt-auth.guard.ts:1-30](file://backend/src/modules/auth/guards/jwt-auth.guard.ts#L1-L30)
- [backend/src/modules/auth/strategies/jwt.strategy.ts:1-27](file://backend/src/modules/auth/strategies/jwt.strategy.ts#L1-L27)
- [backend/src/common/interceptors/transform.interceptor.ts:1-19](file://backend/src/common/interceptors/transform.interceptor.ts#L1-L19)
- [backend/src/common/filters/all-exceptions.filter.ts:1-57](file://backend/src/common/filters/all-exceptions.filter.ts#L1-L57)
- [frontend/src/api/auth.ts:1-21](file://frontend/src/api/auth.ts#L1-L21)
- [frontend/src/store/auth.ts:1-69](file://frontend/src/store/auth.ts#L1-L69)

**章节来源**
- [backend/src/app.module.ts:1-45](file://backend/src/app.module.ts#L1-L45)
- [backend/src/main.ts:1-56](file://backend/src/main.ts#L1-L56)

## 核心组件
- 控制器：暴露 /auth/login、/auth/register、/auth/profile 三个端点，分别对应登录、注册与获取个人资料。
- 服务：实现登录校验、注册逻辑、个人资料查询，并生成JWT与组装用户信息。
- DTO：定义登录、注册与登录响应的数据结构与验证规则。
- 守卫与策略：基于JWT的全局认证守卫与策略，解析Bearer Token并注入用户上下文。
- 前端：封装认证API调用，使用Zustand持久化存储token、用户信息与权限。

**章节来源**
- [backend/src/modules/auth/auth.controller.ts:1-35](file://backend/src/modules/auth/auth.controller.ts#L1-L35)
- [backend/src/modules/auth/auth.service.ts:1-130](file://backend/src/modules/auth/auth.service.ts#L1-L130)
- [backend/src/modules/auth/dto/auth.dto.ts:1-64](file://backend/src/modules/auth/dto/auth.dto.ts#L1-L64)
- [backend/src/modules/auth/guards/jwt-auth.guard.ts:1-30](file://backend/src/modules/auth/guards/jwt-auth.guard.ts#L1-L30)
- [backend/src/modules/auth/strategies/jwt.strategy.ts:1-27](file://backend/src/modules/auth/strategies/jwt.strategy.ts#L1-L27)
- [frontend/src/api/auth.ts:1-21](file://frontend/src/api/auth.ts#L1-L21)
- [frontend/src/store/auth.ts:1-69](file://frontend/src/store/auth.ts#L1-L69)

## 架构总览
下图展示认证相关的关键组件与交互流程：

```mermaid
sequenceDiagram
participant C as "客户端"
participant API as "AuthController"
participant S as "AuthService"
participant J as "JwtService"
participant P as "PrismaService"
rect rgb(255,255,255)
Note over C,API : 登录流程
C->>API : POST /api/auth/login
API->>S : login(dto)
S->>P : 查询用户(含角色/权限)
P-->>S : 用户记录
S->>S : 验证密码/状态
S->>J : sign(payload)
J-->>S : accessToken
S-->>API : {accessToken, userInfo}
API-->>C : 登录响应
end
rect rgb(255,255,255)
Note over C,API : 注册流程
C->>API : POST /api/auth/register
API->>S : register(dto)
S->>P : 校验唯一性/查找默认角色
S->>P : 创建用户(哈希密码)
P-->>S : 新用户
S-->>API : {id, username}
API-->>C : 注册结果
end
rect rgb(255,255,255)
Note over C,API : 获取个人资料
C->>API : GET /api/auth/profile<br/>Authorization : Bearer {token}
API->>S : getProfile(userId)
S->>P : 查询用户(含角色/权限)
P-->>S : 用户记录
S-->>API : userInfo
API-->>C : 个人资料
end
```

**图表来源**
- [backend/src/modules/auth/auth.controller.ts:13-33](file://backend/src/modules/auth/auth.controller.ts#L13-L33)
- [backend/src/modules/auth/auth.service.ts:15-128](file://backend/src/modules/auth/auth.service.ts#L15-L128)
- [backend/src/modules/auth/strategies/jwt.strategy.ts:16-25](file://backend/src/modules/auth/strategies/jwt.strategy.ts#L16-L25)

## 详细组件分析

### 接口一览
- 登录
  - 方法与路径：POST /api/auth/login
  - 请求体：用户名、密码
  - 成功响应：access_token 与用户信息（含角色名与权限列表）
  - 失败场景：用户名或密码错误、账号被禁用
- 注册
  - 方法与路径：POST /api/auth/register
  - 请求体：用户名、邮箱、密码
  - 成功响应：新用户的 id 与 username
  - 失败场景：用户名或邮箱已存在、默认角色缺失
- 获取当前用户信息
  - 方法与路径：GET /api/auth/profile
  - 请求头：Authorization: Bearer {token}
  - 成功响应：用户信息（同登录响应中的 userInfo 结构）
  - 失败场景：未登录、Token无效、用户不存在

**章节来源**
- [backend/src/modules/auth/auth.controller.ts:13-33](file://backend/src/modules/auth/auth.controller.ts#L13-L33)
- [backend/src/modules/auth/dto/auth.dto.ts:4-37](file://backend/src/modules/auth/dto/auth.dto.ts#L4-L37)
- [backend/src/modules/auth/dto/auth.dto.ts:39-63](file://backend/src/modules/auth/dto/auth.dto.ts#L39-L63)

### 登录接口
- 路径：POST /api/auth/login
- 请求体字段
  - username：字符串，必填，最大长度50
  - password：字符串，必填，最小长度6
- 成功响应字段
  - accessToken：JWT字符串
  - userInfo：用户信息对象
    - id：数字
    - username：字符串
    - email：字符串
    - nickname：字符串或null
    - avatar：字符串或null
    - roleId：数字
    - roleName：字符串
    - permissions：字符串数组（权限编码列表）
- 错误处理
  - 401 未授权：用户名或密码错误、账号被禁用
- 示例
  - 请求示例：见“附录/请求示例”
  - 响应示例：见“附录/响应示例”

**章节来源**
- [backend/src/modules/auth/auth.controller.ts:13-19](file://backend/src/modules/auth/auth.controller.ts#L13-L19)
- [backend/src/modules/auth/auth.service.ts:15-63](file://backend/src/modules/auth/auth.service.ts#L15-L63)
- [backend/src/modules/auth/dto/auth.dto.ts:4-16](file://backend/src/modules/auth/dto/auth.dto.ts#L4-L16)
- [backend/src/modules/auth/dto/auth.dto.ts:39-63](file://backend/src/modules/auth/dto/auth.dto.ts#L39-L63)

### 注册接口
- 路径：POST /api/auth/register
- 请求体字段
  - username：字符串，必填，最小长度3，最大长度50
  - email：字符串，必填，最大长度100
  - password：字符串，必填，最小长度6
- 成功响应字段
  - id：数字
  - username：字符串
- 错误处理
  - 409 冲突：用户名或邮箱已存在
  - 409 冲突：默认角色不存在（需初始化系统数据）
- 示例
  - 请求示例：见“附录/请求示例”
  - 响应示例：见“附录/响应示例”

**章节来源**
- [backend/src/modules/auth/auth.controller.ts:21-26](file://backend/src/modules/auth/auth.controller.ts#L21-L26)
- [backend/src/modules/auth/auth.service.ts:65-96](file://backend/src/modules/auth/auth.service.ts#L65-L96)
- [backend/src/modules/auth/dto/auth.dto.ts:18-37](file://backend/src/modules/auth/dto/auth.dto.ts#L18-L37)

### 获取当前用户信息接口
- 路径：GET /api/auth/profile
- 请求头
  - Authorization: Bearer {token}
- 成功响应字段
  - 同登录响应中的 userInfo
- 错误处理
  - 401 未授权：未登录、Token无效、用户不存在
- 示例
  - 请求示例：见“附录/请求示例”
  - 响应示例：见“附录/响应示例”

**章节来源**
- [backend/src/modules/auth/auth.controller.ts:28-33](file://backend/src/modules/auth/auth.controller.ts#L28-L33)
- [backend/src/modules/auth/auth.service.ts:98-128](file://backend/src/modules/auth/auth.service.ts#L98-L128)
- [backend/src/common/decorators/current-user.decorator.ts:4-10](file://backend/src/common/decorators/current-user.decorator.ts#L4-L10)
- [backend/src/common/interfaces/index.ts:27-31](file://backend/src/common/interfaces/index.ts#L27-L31)

### JWT Bearer Token 使用与认证流程
- Token生成
  - 登录成功后，服务端签发JWT，包含payload（sub、username、roleId），并返回给客户端。
- Token携带
  - 客户端在后续受保护请求中，将token放入请求头：Authorization: Bearer {token}。
- 服务器端解析
  - 全局JWT守卫与策略负责从请求头提取token、验证过期与签名，并将用户上下文注入到请求对象。
- 前端存储
  - 登录成功后，前端将accessToken、userInfo与permissions写入本地存储，并更新状态；退出时清理。

```mermaid
flowchart TD
Start(["开始"]) --> Header["设置请求头 Authorization: Bearer {token}"]
Header --> Guard["JwtAuthGuard 校验是否公开接口"]
Guard --> |是| Proceed["继续执行"]
Guard --> |否| Strategy["JwtStrategy 解析与验证Token"]
Strategy --> Valid{"Token有效？"}
Valid --> |是| Inject["注入用户上下文到请求对象"]
Valid --> |否| Err["抛出未授权异常"]
Inject --> Proceed
Proceed --> End(["结束"])
Err --> End
```

**图表来源**
- [backend/src/modules/auth/guards/jwt-auth.guard.ts:12-28](file://backend/src/modules/auth/guards/jwt-auth.guard.ts#L12-L28)
- [backend/src/modules/auth/strategies/jwt.strategy.ts:16-25](file://backend/src/modules/auth/strategies/jwt.strategy.ts#L16-L25)
- [backend/src/common/decorators/public.decorator.ts:3-4](file://backend/src/common/decorators/public.decorator.ts#L3-L4)

**章节来源**
- [backend/src/modules/auth/strategies/jwt.strategy.ts:1-27](file://backend/src/modules/auth/strategies/jwt.strategy.ts#L1-L27)
- [backend/src/modules/auth/guards/jwt-auth.guard.ts:1-30](file://backend/src/modules/auth/guards/jwt-auth.guard.ts#L1-L30)
- [frontend/src/store/auth.ts:26-40](file://frontend/src/store/auth.ts#L26-L40)

## 依赖关系分析
- 控制器依赖服务实现业务逻辑
- 服务依赖Prisma进行数据库访问，依赖JwtService生成token
- 守卫与策略依赖Passport与JWT策略解析请求头中的Bearer Token
- 全局拦截器统一包装响应结构，异常过滤器统一错误响应
- 前端通过API封装与状态管理与后端交互

```mermaid
graph LR
AC["AuthController"] --> AS["AuthService"]
AS --> PRISMA["PrismaService"]
AS --> JWT["JwtService"]
AC --> DTO["DTO"]
AC --> DECOR["装饰器"]
AC --> GUARD["JwtAuthGuard"]
GUARD --> STRAT["JwtStrategy"]
AS --> INT["TransformInterceptor"]
AS --> FILT["AllExceptionsFilter"]
FAPI["frontend auth.ts"] --> AC
FSTORE["frontend auth.ts(状态)"] --> FAPI
```

**图表来源**
- [backend/src/modules/auth/auth.controller.ts:1-35](file://backend/src/modules/auth/auth.controller.ts#L1-L35)
- [backend/src/modules/auth/auth.service.ts:1-13](file://backend/src/modules/auth/auth.service.ts#L1-L13)
- [backend/src/modules/auth/guards/jwt-auth.guard.ts:1-2](file://backend/src/modules/auth/guards/jwt-auth.guard.ts#L1-L2)
- [backend/src/modules/auth/strategies/jwt.strategy.ts:1-3](file://backend/src/modules/auth/strategies/jwt.strategy.ts#L1-L3)
- [backend/src/common/interceptors/transform.interceptor.ts:1-19](file://backend/src/common/interceptors/transform.interceptor.ts#L1-L19)
- [backend/src/common/filters/all-exceptions.filter.ts:1-57](file://backend/src/common/filters/all-exceptions.filter.ts#L1-L57)
- [frontend/src/api/auth.ts:1-21](file://frontend/src/api/auth.ts#L1-L21)
- [frontend/src/store/auth.ts:1-69](file://frontend/src/store/auth.ts#L1-L69)

**章节来源**
- [backend/src/app.module.ts:33-42](file://backend/src/app.module.ts#L33-L42)
- [backend/src/main.ts:19-29](file://backend/src/main.ts#L19-L29)

## 性能考虑
- 密码哈希成本：注册时使用固定迭代次数进行哈希，建议结合实际吞吐量评估并调整。
- 数据库查询：登录与获取资料均包含角色与权限关联查询，建议对用户表与角色表建立合适索引。
- Token有效期：当前策略未忽略过期，建议根据业务需求在生产环境配置合理的过期时间与刷新策略。
- 全局拦截器与异常过滤器：统一响应与错误格式，减少重复代码，提升一致性。

[本节为通用指导，不直接分析具体文件]

## 故障排除指南
- 常见错误码与原因
  - 400 参数校验失败：请求体字段不符合DTO约束（如长度、必填）。
  - 401 未授权：未登录、Token无效、用户名或密码错误、账号被禁用、用户不存在。
  - 409 冲突：用户名或邮箱已存在、默认角色缺失。
  - 500 服务器内部错误：未知异常。
- 解决方案
  - 确保请求头携带正确的Authorization: Bearer {token}。
  - 检查用户名与密码格式与长度要求。
  - 确认用户状态正常且存在默认角色。
  - 查看统一异常响应中的message定位问题。

**章节来源**
- [backend/src/common/filters/all-exceptions.filter.ts:29-46](file://backend/src/common/filters/all-exceptions.filter.ts#L29-L46)
- [backend/src/modules/auth/auth.service.ts:29-40](file://backend/src/modules/auth/auth.service.ts#L29-L40)
- [backend/src/modules/auth/auth.service.ts:72-82](file://backend/src/modules/auth/auth.service.ts#L72-L82)
- [backend/src/modules/auth/strategies/jwt.strategy.ts:17-19](file://backend/src/modules/auth/strategies/jwt.strategy.ts#L17-L19)

## 结论
本认证模块提供了标准的登录、注册与个人资料查询能力，配合JWT Bearer Token实现无状态认证。通过全局守卫与策略确保受保护接口的安全访问；通过拦截器与异常过滤器统一响应与错误处理。前端以Zustand进行状态管理，便于在应用中复用认证状态与权限判断。

[本节为总结，不直接分析具体文件]

## 附录

### 请求示例
- 登录
  - 方法：POST
  - 路径：/api/auth/login
  - 请求体：
    - username: 字符串，例如 "admin"
    - password: 字符串，例如 "123456"
- 注册
  - 方法：POST
  - 路径：/api/auth/register
  - 请求体：
    - username: 字符串，例如 "newuser"
    - email: 字符串，例如 "user@example.com"
    - password: 字符串，例如 "123456"
- 获取个人资料
  - 方法：GET
  - 路径：/api/auth/profile
  - 请求头：Authorization: Bearer {token}

**章节来源**
- [backend/src/modules/auth/dto/auth.dto.ts:4-16](file://backend/src/modules/auth/dto/auth.dto.ts#L4-L16)
- [backend/src/modules/auth/dto/auth.dto.ts:18-37](file://backend/src/modules/auth/dto/auth.dto.ts#L18-L37)
- [backend/src/modules/auth/auth.controller.ts:28-33](file://backend/src/modules/auth/auth.controller.ts#L28-L33)

### 响应示例
- 登录成功
  - 响应体：
    - code: 数字，例如 200
    - message: 字符串，例如 "success"
    - data: 对象
      - accessToken: 字符串（JWT）
      - userInfo: 对象
        - id: 数字
        - username: 字符串
        - email: 字符串
        - nickname: 字符串或null
        - avatar: 字符串或null
        - roleId: 数字
        - roleName: 字符串
        - permissions: 字符串数组
    - timestamp: ISO时间戳
- 注册成功
  - 响应体：
    - code: 数字，例如 200
    - message: 字符串，例如 "success"
    - data: 对象
      - id: 数字
      - username: 字符串
    - timestamp: ISO时间戳
- 获取个人资料成功
  - 响应体：
    - code: 数字，例如 200
    - message: 字符串，例如 "success"
    - data: 对象（userInfo结构同上）
    - timestamp: ISO时间戳

**章节来源**
- [backend/src/common/interceptors/transform.interceptor.ts:6-18](file://backend/src/common/interceptors/transform.interceptor.ts#L6-L18)
- [backend/src/modules/auth/dto/auth.dto.ts:39-63](file://backend/src/modules/auth/dto/auth.dto.ts#L39-L63)

### Token结构与有效期
- Token结构
  - payload包含：sub（用户ID）、username（用户名）、roleId（角色ID）
- 有效期
  - 当前策略未忽略过期，将在过期后触发未授权异常
- 建议
  - 生产环境建议配置合适的过期时间与刷新机制

**章节来源**
- [backend/src/modules/auth/strategies/jwt.strategy.ts:21-25](file://backend/src/modules/auth/strategies/jwt.strategy.ts#L21-L25)