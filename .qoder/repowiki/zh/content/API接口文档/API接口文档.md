# API接口文档

<cite>
**本文引用的文件**
- [backend/src/modules/auth/auth.controller.ts](file://backend/src/modules/auth/auth.controller.ts)
- [backend/src/modules/auth/dto/auth.dto.ts](file://backend/src/modules/auth/dto/auth.dto.ts)
- [backend/src/modules/user/user.controller.ts](file://backend/src/modules/user/user.controller.ts)
- [backend/src/modules/user/dto/user.dto.ts](file://backend/src/modules/user/dto/user.dto.ts)
- [backend/src/modules/role/role.controller.ts](file://backend/src/modules/role/role.controller.ts)
- [backend/src/modules/role/dto/role.dto.ts](file://backend/src/modules/role/dto/role.dto.ts)
- [backend/src/modules/permission/permission.controller.ts](file://backend/src/modules/permission/permission.controller.ts)
- [backend/src/modules/permission/dto/permission.dto.ts](file://backend/src/modules/permission/dto/permission.dto.ts)
- [backend/src/modules/product/product.controller.ts](file://backend/src/modules/product/product.controller.ts)
- [backend/src/modules/product/dto/product.dto.ts](file://backend/src/modules/product/dto/product.dto.ts)
- [backend/src/modules/order/order.controller.ts](file://backend/src/modules/order/order.controller.ts)
- [backend/src/modules/order/dto/order.dto.ts](file://backend/src/modules/order/dto/order.dto.ts)
- [backend/src/modules/dashboard/dashboard.controller.ts](file://backend/src/modules/dashboard/dashboard.controller.ts)
- [backend/src/modules/upload/upload.controller.ts](file://backend/src/modules/upload/upload.controller.ts)
- [backend/src/common/decorators/current-user.decorator.ts](file://backend/src/common/decorators/current-user.decorator.ts)
- [backend/src/common/decorators/public.decorator.ts](file://backend/src/common/decorators/public.decorator.ts)
- [backend/src/common/decorators/permissions.decorator.ts](file://backend/src/common/decorators/permissions.decorator.ts)
- [backend/src/common/guards/permissions.guard.ts](file://backend/src/common/guards/permissions.guard.ts)
- [backend/src/common/interceptors/transform.interceptor.ts](file://backend/src/common/interceptors/transform.interceptor.ts)
- [backend/src/common/filters/all-exceptions.filter.ts](file://backend/src/common/filters/all-exceptions.filter.ts)
- [backend/src/common/dto/pagination.dto.ts](file://backend/src/common/dto/pagination.dto.ts)
- [backend/src/modules/auth/guards/jwt-auth.guard.ts](file://backend/src/modules/auth/guards/jwt-auth.guard.ts)
- [backend/src/modules/auth/strategies/jwt.strategy.ts](file://backend/src/modules/auth/strategies/jwt.strategy.ts)
- [backend/src/modules/auth/auth.service.ts](file://backend/src/modules/auth/auth.service.ts)
- [backend/src/modules/user/user.service.ts](file://backend/src/modules/user/user.service.ts)
- [backend/src/modules/role/role.service.ts](file://backend/src/modules/role/role.service.ts)
- [backend/src/modules/permission/permission.service.ts](file://backend/src/modules/permission/permission.service.ts)
- [backend/src/modules/product/product.service.ts](file://backend/src/modules/product/product.service.ts)
- [backend/src/modules/order/order.service.ts](file://backend/src/modules/order/order.service.ts)
- [backend/src/modules/dashboard/dashboard.service.ts](file://backend/src/modules/dashboard/dashboard.service.ts)
- [backend/src/modules/upload/upload.service.ts](file://backend/src/modules/upload/upload.service.ts)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能与安全考虑](#性能与安全考虑)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录：接口清单与示例](#附录接口清单与示例)

## 简介
本文件为 Node-Plus 项目的完整 API 接口文档，基于 Swagger 自动生成的接口规范整理而成。文档覆盖认证、用户管理、角色管理、权限管理、商品管理、订单管理、数据看板、文件上传等模块的所有 RESTful 接口，提供参数说明、请求示例、响应格式、错误码说明、JWT 认证与权限校验方式，并给出分页查询、数据验证与错误处理的最佳实践。

## 项目结构
后端采用 NestJS 模块化架构，按业务域划分模块，统一通过 Swagger 注解暴露接口；通用装饰器、守卫、拦截器、过滤器位于 common 目录，便于跨模块复用。

```mermaid
graph TB
subgraph "认证模块"
AC["AuthController"]
AS["AuthService"]
end
subgraph "用户模块"
UC["UserController"]
US["UserService"]
end
subgraph "角色模块"
RC["RoleController"]
RS["RoleService"]
end
subgraph "权限模块"
PC["PermissionController"]
PS["PermissionService"]
end
subgraph "商品模块"
PRC["ProductController"]
PRS["ProductService"]
end
subgraph "订单模块"
ORC["OrderController"]
ORS["OrderService"]
end
subgraph "看板模块"
DBC["DashboardController"]
DBS["DashboardService"]
end
subgraph "上传模块"
ULC["UploadController"]
ULS["UploadService"]
end
subgraph "通用层"
DEC["装饰器<br/>currentUser/public/permissions"]
GUARD["权限守卫"]
INT["响应拦截器"]
FIL["异常过滤器"]
DTO["分页DTO"]
end
AC --> AS
UC --> US
RC --> RS
PC --> PS
PRC --> PRS
ORC --> ORS
DBC --> DBS
ULC --> ULS
DEC --> AC
DEC --> UC
DEC --> RC
DEC --> PC
DEC --> PRC
DEC --> ORC
DEC --> DBC
DEC --> ULC
GUARD --> AC
GUARD --> UC
GUARD --> RC
GUARD --> PC
GUARD --> PRC
GUARD --> ORC
GUARD --> DBC
GUARD --> ULC
INT --> AC
INT --> UC
INT --> RC
INT --> PC
INT --> PRC
INT --> ORC
INT --> DBC
INT --> ULC
FIL --> AC
FIL --> UC
FIL --> RC
FIL --> PC
FIL --> PRC
FIL --> ORC
FIL --> DBC
FIL --> ULC
DTO --> UC
DTO --> RC
DTO --> PC
DTO --> PRC
DTO --> ORC
DTO --> DBC
DTO --> ULC
```

**图表来源**
- [backend/src/modules/auth/auth.controller.ts:1-35](file://backend/src/modules/auth/auth.controller.ts#L1-L35)
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)
- [backend/src/modules/role/role.controller.ts:1-58](file://backend/src/modules/role/role.controller.ts#L1-L58)
- [backend/src/modules/permission/permission.controller.ts:1-48](file://backend/src/modules/permission/permission.controller.ts#L1-L48)
- [backend/src/modules/product/product.controller.ts:1-105](file://backend/src/modules/product/product.controller.ts#L1-L105)
- [backend/src/modules/order/order.controller.ts:1-58](file://backend/src/modules/order/order.controller.ts#L1-L58)
- [backend/src/modules/dashboard/dashboard.controller.ts:1-56](file://backend/src/modules/dashboard/dashboard.controller.ts#L1-L56)
- [backend/src/modules/upload/upload.controller.ts:1-134](file://backend/src/modules/upload/upload.controller.ts#L1-L134)
- [backend/src/common/decorators/current-user.decorator.ts](file://backend/src/common/decorators/current-user.decorator.ts)
- [backend/src/common/decorators/public.decorator.ts](file://backend/src/common/decorators/public.decorator.ts)
- [backend/src/common/decorators/permissions.decorator.ts](file://backend/src/common/decorators/permissions.decorator.ts)
- [backend/src/common/guards/permissions.guard.ts](file://backend/src/common/guards/permissions.guard.ts)
- [backend/src/common/interceptors/transform.interceptor.ts](file://backend/src/common/interceptors/transform.interceptor.ts)
- [backend/src/common/filters/all-exceptions.filter.ts](file://backend/src/common/filters/all-exceptions.filter.ts)
- [backend/src/common/dto/pagination.dto.ts](file://backend/src/common/dto/pagination.dto.ts)

**章节来源**
- [backend/src/modules/auth/auth.controller.ts:1-35](file://backend/src/modules/auth/auth.controller.ts#L1-L35)
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)
- [backend/src/modules/role/role.controller.ts:1-58](file://backend/src/modules/role/role.controller.ts#L1-L58)
- [backend/src/modules/permission/permission.controller.ts:1-48](file://backend/src/modules/permission/permission.controller.ts#L1-L48)
- [backend/src/modules/product/product.controller.ts:1-105](file://backend/src/modules/product/product.controller.ts#L1-L105)
- [backend/src/modules/order/order.controller.ts:1-58](file://backend/src/modules/order/order.controller.ts#L1-L58)
- [backend/src/modules/dashboard/dashboard.controller.ts:1-56](file://backend/src/modules/dashboard/dashboard.controller.ts#L1-L56)
- [backend/src/modules/upload/upload.controller.ts:1-134](file://backend/src/modules/upload/upload.controller.ts#L1-L134)

## 核心组件
- 装饰器与守卫
  - 当前用户注入：用于在受保护接口中获取当前登录用户上下文。
  - 公开接口：标记无需认证即可访问的接口。
  - 权限装饰器：声明所需权限字符串，配合权限守卫进行校验。
  - JWT 守卫与策略：负责从请求头解析并验证 JWT，失败时返回未授权。
- 响应拦截器：统一封装响应结构，确保前后端一致的数据格式。
- 异常过滤器：捕获全局异常，输出标准化错误信息。
- 分页 DTO：统一分页查询参数（页码、每页条数），各模块复用。

**章节来源**
- [backend/src/common/decorators/current-user.decorator.ts](file://backend/src/common/decorators/current-user.decorator.ts)
- [backend/src/common/decorators/public.decorator.ts](file://backend/src/common/decorators/public.decorator.ts)
- [backend/src/common/decorators/permissions.decorator.ts](file://backend/src/common/decorators/permissions.decorator.ts)
- [backend/src/common/guards/permissions.guard.ts](file://backend/src/common/guards/permissions.guard.ts)
- [backend/src/common/interceptors/transform.interceptor.ts](file://backend/src/common/interceptors/transform.interceptor.ts)
- [backend/src/common/filters/all-exceptions.filter.ts](file://backend/src/common/filters/all-exceptions.filter.ts)
- [backend/src/common/dto/pagination.dto.ts](file://backend/src/common/dto/pagination.dto.ts)

## 架构总览
以下序列图展示典型认证流程与权限校验链路：

```mermaid
sequenceDiagram
participant C as "客户端"
participant AC as "AuthController"
participant AS as "AuthService"
participant JWTG as "JWTAuthGuard"
participant PG as "PermissionsGuard"
participant INT as "TransformInterceptor"
participant FIL as "AllExceptionsFilter"
C->>AC : "POST /auth/login"
AC->>AS : "login(LoginDto)"
AS-->>AC : "LoginResponseDto"
AC-->>C : "accessToken + userInfo"
C->>JWTG : "携带 Authorization 请求受保护接口"
JWTG-->>C : "校验通过或返回 401"
C->>PG : "携带权限装饰器的接口"
PG-->>C : "校验通过或返回 403"
AC-->>INT : "统一响应包装"
INT-->>C : "标准化响应体"
AS-->>FIL : "异常抛出"
FIL-->>C : "标准化错误响应"
```

**图表来源**
- [backend/src/modules/auth/auth.controller.ts:13-33](file://backend/src/modules/auth/auth.controller.ts#L13-L33)
- [backend/src/modules/auth/auth.service.ts](file://backend/src/modules/auth/auth.service.ts)
- [backend/src/modules/auth/guards/jwt-auth.guard.ts](file://backend/src/modules/auth/guards/jwt-auth.guard.ts)
- [backend/src/common/guards/permissions.guard.ts](file://backend/src/common/guards/permissions.guard.ts)
- [backend/src/common/interceptors/transform.interceptor.ts](file://backend/src/common/interceptors/transform.interceptor.ts)
- [backend/src/common/filters/all-exceptions.filter.ts](file://backend/src/common/filters/all-exceptions.filter.ts)

## 详细组件分析

### 认证模块
- 接口清单
  - POST /auth/login 登录
  - POST /auth/register 注册
  - GET /auth/profile 获取当前用户信息
- 关键点
  - 登录成功返回 JWT 令牌与用户信息（含角色与权限列表）。
  - 用户信息接口需携带 Bearer Token。
  - 公开接口装饰器用于标注无需认证的端点。
- 参数与响应
  - 登录/注册 DTO 字段与约束详见下方“附录：接口清单与示例”。
- 错误码
  - 400：参数校验失败或账号密码错误。
  - 401：未提供有效令牌或令牌无效。
  - 403：无权限访问（如后续权限接口）。
  - 500：服务器内部错误。

**章节来源**
- [backend/src/modules/auth/auth.controller.ts:13-33](file://backend/src/modules/auth/auth.controller.ts#L13-L33)
- [backend/src/modules/auth/dto/auth.dto.ts:4-63](file://backend/src/modules/auth/dto/auth.dto.ts#L4-L63)
- [backend/src/common/decorators/public.decorator.ts](file://backend/src/common/decorators/public.decorator.ts)

### 用户管理模块
- 接口清单
  - POST /users 创建用户
  - GET /users 获取用户列表（支持分页与筛选）
  - GET /users/:id 获取用户详情
  - PUT /users/:id 更新用户
  - PATCH /users/:id/status 更新用户状态
  - DELETE /users/:id 删除用户
- 权限要求
  - 需具备 user:create / user:read / user:update / user:delete 权限。
- 参数与响应
  - 创建/更新 DTO 包含用户名、邮箱、密码、昵称、手机号、角色ID等字段。
  - 列表查询支持按用户名关键词与状态筛选，分页由公共分页 DTO 提供。
- 错误码
  - 400：参数校验失败。
  - 403：无权限。
  - 404：用户不存在。
  - 500：服务器内部错误。

**章节来源**
- [backend/src/modules/user/user.controller.ts:24-67](file://backend/src/modules/user/user.controller.ts#L24-L67)
- [backend/src/modules/user/dto/user.dto.ts:14-64](file://backend/src/modules/user/dto/user.dto.ts#L14-L64)
- [backend/src/common/dto/pagination.dto.ts](file://backend/src/common/dto/pagination.dto.ts)

### 角色管理模块
- 接口清单
  - POST /roles 创建角色
  - GET /roles 获取角色列表（支持分页与筛选）
  - GET /roles/:id 获取角色详情
  - PUT /roles/:id 更新角色
  - DELETE /roles/:id 删除角色
- 权限要求
  - 需具备 role:create / role:read / role:update / role:delete 权限。
- 参数与响应
  - 创建/更新 DTO 包含角色名称、编码、描述、权限ID列表等。
  - 列表查询支持按名称关键词与状态筛选。
- 错误码
  - 400：参数校验失败。
  - 403：无权限。
  - 404：角色不存在。
  - 500：服务器内部错误。

**章节来源**
- [backend/src/modules/role/role.controller.ts:23-56](file://backend/src/modules/role/role.controller.ts#L23-L56)
- [backend/src/modules/role/dto/role.dto.ts:6-45](file://backend/src/modules/role/dto/role.dto.ts#L6-L45)

### 权限管理模块
- 接口清单
  - POST /permissions 创建权限
  - GET /permissions 获取权限树
  - GET /permissions/:id 获取权限详情
  - PUT /permissions/:id 更新权限
  - DELETE /permissions/:id 删除权限
- 权限要求
  - 需具备 permission:create / permission:read / permission:update / permission:delete 权限。
- 参数与响应
  - 创建/更新 DTO 包含权限名称、编码、类型（菜单/按钮等）、父级ID、路由路径、图标、排序等。
  - 权限树用于前端渲染菜单与按钮级权限。
- 错误码
  - 400：参数校验失败。
  - 403：无权限。
  - 404：权限不存在。
  - 500：服务器内部错误。

**章节来源**
- [backend/src/modules/permission/permission.controller.ts:13-46](file://backend/src/modules/permission/permission.controller.ts#L13-L46)
- [backend/src/modules/permission/dto/permission.dto.ts:6-48](file://backend/src/modules/permission/dto/permission.dto.ts#L6-L48)

### 商品管理模块
- 接口清单
  - 商品相关
    - POST /products 创建商品
    - GET /products 获取商品列表（支持分页与筛选）
    - GET /products/:id 获取商品详情
    - PUT /products/:id 更新商品
    - PATCH /products/:id/status 上/下架商品
    - DELETE /products/:id 删除商品
  - 分类相关
    - POST /products/categories 创建分类
    - GET /products/categories/tree 获取分类树
    - PUT /products/categories/:id 更新分类
    - DELETE /products/categories/:id 删除分类
- 权限要求
  - 需具备 product:create / product:read / product:update / product:delete 权限。
- 参数与响应
  - 商品 DTO 包含名称、描述、价格、库存、分类ID、图片URL数组等。
  - 分类 DTO 包含名称、父分类ID、排序等。
  - 列表查询支持按名称关键词、分类ID、状态筛选。
- 错误码
  - 400：参数校验失败。
  - 403：无权限。
  - 404：商品/分类不存在。
  - 500：服务器内部错误。

**章节来源**
- [backend/src/modules/product/product.controller.ts:30-103](file://backend/src/modules/product/product.controller.ts#L30-L103)
- [backend/src/modules/product/dto/product.dto.ts:15-92](file://backend/src/modules/product/dto/product.dto.ts#L15-L92)

### 订单管理模块
- 接口清单
  - POST /orders 创建订单
  - GET /orders 获取订单列表（支持分页与筛选）
  - GET /orders/:id 获取订单详情
  - PATCH /orders/:id/status 更新订单状态
  - DELETE /orders/:id 删除订单
- 权限要求
  - 需具备 order:create / order:read / order:update / order:delete 权限。
- 参数与响应
  - 订单 DTO 包含用户ID、订单项（商品ID、数量、单价）、可选收货地址与备注。
  - 订单项 DTO 包含商品ID、数量、单价。
  - 列表查询支持按订单号、状态、用户ID筛选。
- 错误码
  - 400：参数校验失败。
  - 403：无权限。
  - 404：订单不存在。
  - 500：服务器内部错误。

**章节来源**
- [backend/src/modules/order/order.controller.ts:23-56](file://backend/src/modules/order/order.controller.ts#L23-L56)
- [backend/src/modules/order/dto/order.dto.ts:37-85](file://backend/src/modules/order/dto/order.dto.ts#L37-L85)

### 数据看板模块
- 接口清单
  - GET /dashboard 获取看板全部数据
  - GET /dashboard/overview 获取概览统计
  - GET /dashboard/order-status 获取订单状态分布
  - GET /dashboard/sales-trend 获取销售趋势（可选 days 参数，默认30）
  - GET /dashboard/top-products 获取热销商品排行（可选 limit 参数，默认10）
  - GET /dashboard/recent-orders 获取最近订单（可选 limit 参数，默认10）
- 权限要求
  - 需具备 dashboard:read 权限。
- 参数与响应
  - 支持可选查询参数（days、limit），默认值在接口内定义。
- 错误码
  - 400：参数类型错误。
  - 403：无权限。
  - 500：服务器内部错误。

**章节来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:12-54](file://backend/src/modules/dashboard/dashboard.controller.ts#L12-L54)

### 文件上传模块
- 接口清单
  - POST /upload/single 单文件上传
  - POST /upload/multiple 多文件上传（最多10个）
  - GET /upload 获取文件列表（分页）
  - DELETE /upload/:id 删除文件记录
- 权限要求
  - 需具备 upload:create / upload:read / upload:delete 权限。
- 参数与响应
  - 单文件/多文件上传使用 multipart/form-data，服务端限制文件大小与类型。
  - 文件列表分页查询，返回记录列表。
- 错误码
  - 400：文件类型不支持、文件为空、参数错误。
  - 403：无权限。
  - 404：文件记录不存在。
  - 500：服务器内部错误。

**章节来源**
- [backend/src/modules/upload/upload.controller.ts:65-132](file://backend/src/modules/upload/upload.controller.ts#L65-L132)

## 依赖关系分析
- 控制器依赖对应服务实现业务逻辑。
- 装饰器与守卫贯穿控制器层，形成统一的认证与权限控制。
- 拦截器与过滤器在响应与异常层面提供横切能力。
- DTO 在控制器与服务之间传递参数与约束，保证输入校验一致性。

```mermaid
classDiagram
class AuthController
class UserController
class RoleController
class PermissionController
class ProductController
class OrderController
class DashboardController
class UploadController
class AuthService
class UserService
class RoleService
class PermissionService
class ProductService
class OrderService
class DashboardService
class UploadService
AuthController --> AuthService
UserController --> UserService
RoleController --> RoleService
PermissionController --> PermissionService
ProductController --> ProductService
OrderController --> OrderService
DashboardController --> DashboardService
UploadController --> UploadService
```

**图表来源**
- [backend/src/modules/auth/auth.controller.ts:10-11](file://backend/src/modules/auth/auth.controller.ts#L10-L11)
- [backend/src/modules/user/user.controller.ts:21-22](file://backend/src/modules/user/user.controller.ts#L21-L22)
- [backend/src/modules/role/role.controller.ts:20-21](file://backend/src/modules/role/role.controller.ts#L20-L21)
- [backend/src/modules/permission/permission.controller.ts:10-11](file://backend/src/modules/permission/permission.controller.ts#L10-L11)
- [backend/src/modules/product/product.controller.ts:27-28](file://backend/src/modules/product/product.controller.ts#L27-L28)
- [backend/src/modules/order/order.controller.ts:20-21](file://backend/src/modules/order/order.controller.ts#L20-L21)
- [backend/src/modules/dashboard/dashboard.controller.ts:9-10](file://backend/src/modules/dashboard/dashboard.controller.ts#L9-L10)
- [backend/src/modules/upload/upload.controller.ts:62-63](file://backend/src/modules/upload/upload.controller.ts#L62-L63)

## 性能与安全考虑
- 性能
  - 合理设置分页参数，避免一次性返回大量数据。
  - 对高频查询使用数据库索引（如订单号、用户ID、商品名称等）。
  - 图片/文件上传建议使用 CDN 或对象存储，服务端仅保存元数据。
- 安全
  - 所有受保护接口必须携带 Bearer Token。
  - 权限校验基于权限字符串，避免越权操作。
  - 上传文件类型与大小严格限制，防止恶意文件。
  - 使用 HTTPS 传输，避免令牌泄露。

## 故障排查指南
- 401 未授权
  - 检查请求头是否包含有效的 Authorization: Bearer <token>。
  - 确认令牌未过期且签名正确。
- 403 禁止访问
  - 检查当前用户是否具备所需权限字符串。
  - 确认角色与权限配置正确。
- 400 参数错误
  - 根据 DTO 字段约束核对请求体。
  - 注意数值范围、枚举取值、必填字段。
- 500 服务器错误
  - 查看服务端日志定位异常堆栈。
  - 确认数据库连接与 Prisma 配置。

**章节来源**
- [backend/src/common/guards/permissions.guard.ts](file://backend/src/common/guards/permissions.guard.ts)
- [backend/src/common/interceptors/transform.interceptor.ts](file://backend/src/common/interceptors/transform.interceptor.ts)
- [backend/src/common/filters/all-exceptions.filter.ts](file://backend/src/common/filters/all-exceptions.filter.ts)

## 结论
本项目通过模块化设计与统一的装饰器/守卫/拦截器/过滤器体系，实现了清晰的职责分离与一致的接口行为。结合 Swagger 的自动文档与 DTO 的强约束，既提升了开发效率，也保障了接口的稳定性与安全性。建议在生产环境中进一步完善缓存策略、监控告警与审计日志。

## 附录：接口清单与示例

### 认证接口
- POST /auth/login
  - 请求体：LoginDto（用户名、密码）
  - 成功响应：LoginResponseDto（accessToken、userInfo）
  - 错误：400、401
- POST /auth/register
  - 请求体：RegisterDto（用户名、邮箱、密码）
  - 成功响应：包含新建用户标识与用户名的对象
  - 错误：400
- GET /auth/profile
  - 请求头：Authorization: Bearer <token>
  - 成功响应：当前用户信息（含角色名与权限数组）
  - 错误：401、403

**章节来源**
- [backend/src/modules/auth/auth.controller.ts:13-33](file://backend/src/modules/auth/auth.controller.ts#L13-L33)
- [backend/src/modules/auth/dto/auth.dto.ts:4-63](file://backend/src/modules/auth/dto/auth.dto.ts#L4-L63)

### 用户管理接口
- POST /users
  - 权限：user:create
  - 请求体：CreateUserDto
  - 成功响应：新建用户对象
- GET /users
  - 权限：user:read
  - 查询：QueryUserDto（分页 + 可选字段：username、status）
- GET /users/:id
  - 权限：user:read
- PUT /users/:id
  - 权限：user:update
  - 请求体：UpdateUserDto
- PATCH /users/:id/status
  - 权限：user:update
  - 请求体：status（数值）
- DELETE /users/:id
  - 权限：user:delete

**章节来源**
- [backend/src/modules/user/user.controller.ts:24-67](file://backend/src/modules/user/user.controller.ts#L24-L67)
- [backend/src/modules/user/dto/user.dto.ts:14-64](file://backend/src/modules/user/dto/user.dto.ts#L14-L64)

### 角色管理接口
- POST /roles
  - 权限：role:create
  - 请求体：CreateRoleDto（name、code、description、permissionIds）
- GET /roles
  - 权限：role:read
  - 查询：QueryRoleDto（分页 + 可选字段：name、status）
- GET /roles/:id
  - 权限：role:read
- PUT /roles/:id
  - 权限：role:update
  - 请求体：UpdateRoleDto
- DELETE /roles/:id
  - 权限：role:delete

**章节来源**
- [backend/src/modules/role/role.controller.ts:23-56](file://backend/src/modules/role/role.controller.ts#L23-L56)
- [backend/src/modules/role/dto/role.dto.ts:6-45](file://backend/src/modules/role/dto/role.dto.ts#L6-L45)

### 权限管理接口
- POST /permissions
  - 权限：permission:create
  - 请求体：CreatePermissionDto（name、code、type、parentId、path、icon、sort）
- GET /permissions
  - 权限：permission:read
  - 返回：权限树结构
- GET /permissions/:id
  - 权限：permission:read
- PUT /permissions/:id
  - 权限：permission:update
  - 请求体：UpdatePermissionDto
- DELETE /permissions/:id
  - 权限：permission:delete

**章节来源**
- [backend/src/modules/permission/permission.controller.ts:13-46](file://backend/src/modules/permission/permission.controller.ts#L13-L46)
- [backend/src/modules/permission/dto/permission.dto.ts:6-48](file://backend/src/modules/permission/dto/permission.dto.ts#L6-L48)

### 商品管理接口
- POST /products
  - 权限：product:create
  - 请求体：CreateProductDto（name、description、price、stock、categoryId、images）
- GET /products
  - 权限：product:read
  - 查询：QueryProductDto（分页 + 可选字段：name、categoryId、status）
- GET /products/:id
  - 权限：product:read
- PUT /products/:id
  - 权限：product:update
  - 请求体：UpdateProductDto
- PATCH /products/:id/status
  - 权限：product:update
  - 请求体：status（数值）
- DELETE /products/:id
  - 权限：product:delete

- 分类接口
  - POST /products/categories
    - 权限：product:create
    - 请求体：CreateCategoryDto（name、parentId、sort）
  - GET /products/categories/tree
    - 权限：product:read
  - PUT /products/categories/:id
    - 权限：product:update
    - 请求体：UpdateCategoryDto
  - DELETE /products/categories/:id
    - 权限：product:delete

**章节来源**
- [backend/src/modules/product/product.controller.ts:30-103](file://backend/src/modules/product/product.controller.ts#L30-L103)
- [backend/src/modules/product/dto/product.dto.ts:15-92](file://backend/src/modules/product/dto/product.dto.ts#L15-L92)

### 订单管理接口
- POST /orders
  - 权限：order:create
  - 请求体：CreateOrderDto（userId、items、address、remark）
  - items：OrderItemDto（productId、quantity、price）
- GET /orders
  - 权限：order:read
  - 查询：QueryOrderDto（分页 + 可选字段：orderNo、status、userId）
- GET /orders/:id
  - 权限：order:read
- PATCH /orders/:id/status
  - 权限：order:update
  - 请求体：UpdateOrderStatusDto（status）
- DELETE /orders/:id
  - 权限：order:delete

**章节来源**
- [backend/src/modules/order/order.controller.ts:23-56](file://backend/src/modules/order/order.controller.ts#L23-L56)
- [backend/src/modules/order/dto/order.dto.ts:37-85](file://backend/src/modules/order/dto/order.dto.ts#L37-L85)

### 数据看板接口
- GET /dashboard
  - 权限：dashboard:read
- GET /dashboard/overview
  - 权限：dashboard:read
- GET /dashboard/order-status
  - 权限：dashboard:read
- GET /dashboard/sales-trend?days=30
  - 权限：dashboard:read
- GET /dashboard/top-products?limit=10
  - 权限：dashboard:read
- GET /dashboard/recent-orders?limit=10
  - 权限：dashboard:read

**章节来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:12-54](file://backend/src/modules/dashboard/dashboard.controller.ts#L12-L54)

### 文件上传接口
- POST /upload/single
  - 权限：upload:create
  - 请求体：multipart/form-data，字段 file
  - 成功响应：文件记录（包含 URL 等）
- POST /upload/multiple
  - 权限：upload:create
  - 请求体：multipart/form-data，字段 files（数组）
- GET /upload?page=1&pageSize=10
  - 权限：upload:read
- DELETE /upload/:id
  - 权限：upload:delete

**章节来源**
- [backend/src/modules/upload/upload.controller.ts:65-132](file://backend/src/modules/upload/upload.controller.ts#L65-L132)