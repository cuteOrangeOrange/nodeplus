# 数据看板API

<cite>
**本文档引用的文件**
- [backend/src/modules/dashboard/dashboard.controller.ts](file://backend/src/modules/dashboard/dashboard.controller.ts)
- [backend/src/modules/dashboard/dashboard.service.ts](file://backend/src/modules/dashboard/dashboard.service.ts)
- [backend/src/modules/dashboard/dashboard.module.ts](file://backend/src/modules/dashboard/dashboard.module.ts)
- [frontend/src/api/dashboard.ts](file://frontend/src/api/dashboard.ts)
- [frontend/src/pages/dashboard/DashboardPage.tsx](file://frontend/src/pages/dashboard/DashboardPage.tsx)
- [frontend/src/types/index.ts](file://frontend/src/types/index.ts)
- [backend/src/common/decorators/permissions.decorator.ts](file://backend/src/common/decorators/permissions.decorator.ts)
- [backend/src/common/guards/permissions.guard.ts](file://backend/src/common/guards/permissions.guard.ts)
- [backend/src/modules/auth/auth.service.ts](file://backend/src/modules/auth/auth.service.ts)
- [backend/src/app.module.ts](file://backend/src/app.module.ts)
- [backend/prisma/schema.prisma](file://backend/prisma/schema.prisma)
- [backend/prisma/seed.ts](file://backend/prisma/seed.ts)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概览](#架构概览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本文件为数据看板模块的详细API文档，涵盖销售数据、用户增长、商品销量和收入统计等核心统计接口。文档详细说明了时间范围查询、数据聚合逻辑、图表数据格式规范，并提供了实时数据更新机制、缓存策略、性能优化建议、多维度数据分析接口设计思路、自定义报表功能扩展方案、数据权限控制与敏感信息保护机制，以及数据导出和API限流配置建议。

## 项目结构
数据看板模块采用前后端分离架构，后端使用NestJS框架，前端使用React + Ant Design + ECharts实现可视化展示。核心文件组织如下：
- 后端模块：dashboard.controller.ts（控制器）、dashboard.service.ts（服务层）、dashboard.module.ts（模块注册）
- 前端模块：dashboard.ts（API封装）、DashboardPage.tsx（页面组件）、types/index.ts（类型定义）
- 权限控制：permissions.decorator.ts（权限装饰器）、permissions.guard.ts（权限守卫）
- 认证集成：app.module.ts（全局守卫注册）、auth.service.ts（用户权限加载）
- 数据模型：prisma/schema.prisma（数据库模型定义）

```mermaid
graph TB
subgraph "前端"
FE_API["前端API封装<br/>dashboard.ts"]
FE_PAGE["看板页面组件<br/>DashboardPage.tsx"]
FE_TYPES["类型定义<br/>types/index.ts"]
end
subgraph "后端"
CTRL["控制器<br/>dashboard.controller.ts"]
SVC["服务层<br/>dashboard.service.ts"]
MOD["模块<br/>dashboard.module.ts"]
DECORATOR["权限装饰器<br/>permissions.decorator.ts"]
GUARD["权限守卫<br/>permissions.guard.ts"]
AUTH["认证服务<br/>auth.service.ts"]
APP["应用模块<br/>app.module.ts"]
PRISMA["Prisma模型<br/>schema.prisma"]
end
FE_API --> CTRL
FE_PAGE --> FE_API
CTRL --> SVC
SVC --> PRISMA
MOD --> CTRL
MOD --> SVC
DECORATOR --> CTRL
GUARD --> CTRL
AUTH --> GUARD
APP --> GUARD
APP --> DECORATOR
```

**图表来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:1-56](file://backend/src/modules/dashboard/dashboard.controller.ts#L1-L56)
- [backend/src/modules/dashboard/dashboard.service.ts:1-182](file://backend/src/modules/dashboard/dashboard.service.ts#L1-L182)
- [backend/src/modules/dashboard/dashboard.module.ts:1-10](file://backend/src/modules/dashboard/dashboard.module.ts#L1-L10)
- [frontend/src/api/dashboard.ts:1-31](file://frontend/src/api/dashboard.ts#L1-L31)
- [frontend/src/pages/dashboard/DashboardPage.tsx:1-228](file://frontend/src/pages/dashboard/DashboardPage.tsx#L1-L228)
- [frontend/src/types/index.ts:258-301](file://frontend/src/types/index.ts#L258-L301)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/modules/auth/auth.service.ts:1-130](file://backend/src/modules/auth/auth.service.ts#L1-L130)
- [backend/src/app.module.ts:1-45](file://backend/src/app.module.ts#L1-L45)
- [backend/prisma/schema.prisma:1-202](file://backend/prisma/schema.prisma#L1-L202)

**章节来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:1-56](file://backend/src/modules/dashboard/dashboard.controller.ts#L1-L56)
- [backend/src/modules/dashboard/dashboard.service.ts:1-182](file://backend/src/modules/dashboard/dashboard.service.ts#L1-L182)
- [backend/src/modules/dashboard/dashboard.module.ts:1-10](file://backend/src/modules/dashboard/dashboard.module.ts#L1-L10)
- [frontend/src/api/dashboard.ts:1-31](file://frontend/src/api/dashboard.ts#L1-L31)
- [frontend/src/pages/dashboard/DashboardPage.tsx:1-228](file://frontend/src/pages/dashboard/DashboardPage.tsx#L1-L228)
- [frontend/src/types/index.ts:258-301](file://frontend/src/types/index.ts#L258-L301)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/modules/auth/auth.service.ts:1-130](file://backend/src/modules/auth/auth.service.ts#L1-L130)
- [backend/src/app.module.ts:1-45](file://backend/src/app.module.ts#L1-L45)
- [backend/prisma/schema.prisma:1-202](file://backend/prisma/schema.prisma#L1-L202)

## 核心组件
本模块的核心组件包括：
- 控制器：提供REST接口，负责参数解析、权限校验和响应返回
- 服务层：封装数据聚合逻辑，执行数据库查询和计算
- 模块：注册控制器和服务，形成独立的功能模块
- 前端API：封装HTTP请求，统一处理参数和响应
- 页面组件：负责数据展示，使用ECharts渲染图表

**章节来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:1-56](file://backend/src/modules/dashboard/dashboard.controller.ts#L1-L56)
- [backend/src/modules/dashboard/dashboard.service.ts:1-182](file://backend/src/modules/dashboard/dashboard.service.ts#L1-L182)
- [backend/src/modules/dashboard/dashboard.module.ts:1-10](file://backend/src/modules/dashboard/dashboard.module.ts#L1-L10)
- [frontend/src/api/dashboard.ts:1-31](file://frontend/src/api/dashboard.ts#L1-L31)
- [frontend/src/pages/dashboard/DashboardPage.tsx:1-228](file://frontend/src/pages/dashboard/DashboardPage.tsx#L1-L228)

## 架构概览
数据看板API采用分层架构，前端通过HTTP请求调用后端接口，后端控制器接收请求并进行权限验证，随后调用服务层执行数据聚合，最终返回JSON格式的数据给前端进行可视化展示。

```mermaid
sequenceDiagram
participant Browser as "浏览器"
participant Frontend as "前端API"
participant Controller as "DashboardController"
participant Guard as "PermissionsGuard"
participant Service as "DashboardService"
participant Prisma as "PrismaService"
Browser->>Frontend : GET /dashboard
Frontend->>Controller : 调用getAll()
Controller->>Guard : 验证权限(dashboard : read)
Guard-->>Controller : 授权通过
Controller->>Service : getDashboardData()
Service->>Prisma : 并行查询多个统计指标
Prisma-->>Service : 返回聚合结果
Service-->>Controller : 组装DashboardData
Controller-->>Frontend : 返回JSON数据
Frontend-->>Browser : 渲染看板页面
```

**图表来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:12-17](file://backend/src/modules/dashboard/dashboard.controller.ts#L12-L17)
- [backend/src/common/guards/permissions.guard.ts:14-44](file://backend/src/common/guards/permissions.guard.ts#L14-L44)
- [backend/src/modules/dashboard/dashboard.service.ts:163-180](file://backend/src/modules/dashboard/dashboard.service.ts#L163-L180)
- [frontend/src/api/dashboard.ts:10-11](file://frontend/src/api/dashboard.ts#L10-L11)

**章节来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:1-56](file://backend/src/modules/dashboard/dashboard.controller.ts#L1-L56)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/modules/dashboard/dashboard.service.ts:1-182](file://backend/src/modules/dashboard/dashboard.service.ts#L1-L182)
- [frontend/src/api/dashboard.ts:1-31](file://frontend/src/api/dashboard.ts#L1-L31)

## 详细组件分析

### 控制器层
控制器提供以下接口：
- GET /dashboard：获取看板全部数据
- GET /dashboard/overview：获取概览统计
- GET /dashboard/order-status：获取订单状态分布
- GET /dashboard/sales-trend：获取销售趋势（支持days参数）
- GET /dashboard/top-products：获取热销商品排行（支持limit参数）
- GET /dashboard/recent-orders：获取最近订单（支持limit参数）

每个接口均使用RequirePermissions装饰器进行权限校验，确保只有具备dashboard:read权限的用户才能访问。

**章节来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:1-56](file://backend/src/modules/dashboard/dashboard.controller.ts#L1-L56)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)

### 服务层
服务层封装了所有数据聚合逻辑，包括：
- 概览统计：并行查询用户数、商品数、订单数和收入总额
- 订单状态分布：按状态分组统计订单数量
- 销售趋势：基于指定天数生成日期序列并聚合销售额和订单数
- 热销商品排行：按销量排序返回商品信息及预估收入
- 最近订单：按创建时间倒序返回订单详情

服务层使用Promise.all实现并行查询，提升整体性能。

```mermaid
flowchart TD
Start([开始]) --> Params["解析查询参数<br/>days/limit"]
Params --> Choice{"选择统计类型"}
Choice --> |概览| Overview["并行查询用户/商品/订单/收入"]
Choice --> |订单状态| StatusDist["按状态分组统计"]
Choice --> |销售趋势| SalesTrend["生成日期序列并聚合"]
Choice --> |热销商品| TopProducts["按销量排序"]
Choice --> |最近订单| RecentOrders["按时间倒序"]
Overview --> Format["格式化输出"]
StatusDist --> Format
SalesTrend --> Format
TopProducts --> Format
RecentOrders --> Format
Format --> End([结束])
```

**图表来源**
- [backend/src/modules/dashboard/dashboard.service.ts:51-180](file://backend/src/modules/dashboard/dashboard.service.ts#L51-L180)

**章节来源**
- [backend/src/modules/dashboard/dashboard.service.ts:1-182](file://backend/src/modules/dashboard/dashboard.service.ts#L1-L182)

### 前端集成
前端通过dashboard.ts封装API调用，DashboardPage.tsx负责数据展示和图表渲染。类型定义在types/index.ts中统一管理。

**章节来源**
- [frontend/src/api/dashboard.ts:1-31](file://frontend/src/api/dashboard.ts#L1-L31)
- [frontend/src/pages/dashboard/DashboardPage.tsx:1-228](file://frontend/src/pages/dashboard/DashboardPage.tsx#L1-L228)
- [frontend/src/types/index.ts:258-301](file://frontend/src/types/index.ts#L258-L301)

### 数据模型
基于Prisma schema定义的数据模型支持看板统计所需的数据结构，包括用户、角色、权限、商品、订单等实体及其关联关系。

**章节来源**
- [backend/prisma/schema.prisma:1-202](file://backend/prisma/schema.prisma#L1-L202)

## 依赖关系分析
看板模块的依赖关系清晰，控制器依赖服务层，服务层依赖Prisma数据访问层，权限控制通过装饰器和守卫实现。

```mermaid
classDiagram
class DashboardController {
+getDashboardData()
+getOverview()
+getOrderStatusDistribution()
+getSalesTrend(days)
+getTopProducts(limit)
+getRecentOrders(limit)
}
class DashboardService {
+getOverview()
+getOrderStatusDistribution()
+getSalesTrend(days)
+getTopProducts(limit)
+getRecentOrders(limit)
+getDashboardData()
}
class PermissionsGuard {
+canActivate(context)
}
class PrismaService {
+user
+product
+order
}
DashboardController --> DashboardService : "依赖"
DashboardController --> PermissionsGuard : "权限校验"
DashboardService --> PrismaService : "数据访问"
```

**图表来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:1-56](file://backend/src/modules/dashboard/dashboard.controller.ts#L1-L56)
- [backend/src/modules/dashboard/dashboard.service.ts:1-182](file://backend/src/modules/dashboard/dashboard.service.ts#L1-L182)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)

**章节来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:1-56](file://backend/src/modules/dashboard/dashboard.controller.ts#L1-L56)
- [backend/src/modules/dashboard/dashboard.service.ts:1-182](file://backend/src/modules/dashboard/dashboard.service.ts#L1-L182)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)

## 性能考虑
当前实现已采用并行查询优化，但可进一步优化：
- 缓存策略：对高频查询结果设置短期缓存，减少数据库压力
- 分页优化：对大量数据的查询增加分页参数
- 索引优化：为常用查询字段建立数据库索引
- 查询优化：避免N+1查询问题，合理使用include和select
- 连接池：配置合适的数据库连接池大小

## 故障排除指南
常见问题及解决方案：
- 权限不足：检查用户角色是否包含dashboard:read权限
- 数据异常：确认Prisma模型定义与数据库结构一致
- 性能问题：检查查询是否使用了适当的索引和限制条件

**章节来源**
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/modules/auth/auth.service.ts:1-130](file://backend/src/modules/auth/auth.service.ts#L1-L130)

## 结论
数据看板API提供了完整的统计查询能力，通过清晰的分层架构和严格的权限控制，确保了系统的安全性与可维护性。建议在现有基础上进一步完善缓存策略、性能优化和扩展多维度分析功能，以满足更复杂的业务需求。

## 附录

### API定义
- GET /dashboard：获取看板全部数据
- GET /dashboard/overview：获取概览统计
- GET /dashboard/order-status：获取订单状态分布
- GET /dashboard/sales-trend?days=30：获取销售趋势
- GET /dashboard/top-products?limit=10：获取热销商品排行
- GET /dashboard/recent-orders?limit=10：获取最近订单

### 数据格式规范
- 概览统计：包含用户总数、商品总数、订单总数、总收入
- 销售趋势：包含日期、销售额、订单数
- 热销商品：包含商品ID、名称、销量、预估收入
- 最近订单：包含订单号、用户、总金额、状态、创建时间

### 权限控制
- dashboard:read：查看看板数据的权限
- 权限验证：通过RequirePermissions装饰器和PermissionsGuard守卫实现

### 数据导出
建议扩展CSV/Excel导出功能，支持批量下载统计结果。

### API限流
建议在网关层或中间件实现API限流，防止恶意请求和流量洪峰。

**章节来源**
- [backend/src/modules/dashboard/dashboard.controller.ts:1-56](file://backend/src/modules/dashboard/dashboard.controller.ts#L1-L56)
- [frontend/src/types/index.ts:258-301](file://frontend/src/types/index.ts#L258-L301)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/prisma/seed.ts:169-210](file://backend/prisma/seed.ts#L169-L210)