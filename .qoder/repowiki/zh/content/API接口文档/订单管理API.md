# 订单管理API

<cite>
**本文档引用的文件**
- [backend/src/modules/order/order.controller.ts](file://backend/src/modules/order/order.controller.ts)
- [backend/src/modules/order/order.service.ts](file://backend/src/modules/order/order.service.ts)
- [backend/src/modules/order/dto/order.dto.ts](file://backend/src/modules/order/dto/order.dto.ts)
- [backend/src/modules/order/order.module.ts](file://backend/src/modules/order/order.module.ts)
- [backend/prisma/schema.prisma](file://backend/prisma/schema.prisma)
- [frontend/src/api/order.ts](file://frontend/src/api/order.ts)
- [frontend/src/pages/order/OrderPage.tsx](file://frontend/src/pages/order/OrderPage.tsx)
- [backend/src/modules/dashboard/dashboard.controller.ts](file://backend/src/modules/dashboard/dashboard.controller.ts)
- [backend/src/modules/dashboard/dashboard.service.ts](file://backend/src/modules/dashboard/dashboard.service.ts)
- [backend/src/common/interfaces/index.ts](file://backend/src/common/interfaces/index.ts)
- [backend/src/common/decorators/permissions.decorator.ts](file://backend/src/common/decorators/permissions.decorator.ts)
- [backend/src/common/dto/pagination.dto.ts](file://backend/src/common/dto/pagination.dto.ts)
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
本文件为订单管理模块的完整API文档，覆盖订单生命周期管理的所有接口，包括订单创建、查询、状态更新与删除；订单明细管理、支付状态处理与物流信息对接；订单状态流转规则、自动状态变更与人工干预接口；以及订单统计分析、销售报表与客户订单历史查询接口。同时说明了退款、退货与售后服务的扩展接口设计思路。

## 项目结构
后端采用NestJS框架，订单模块位于 backend/src/modules/order，前端位于 frontend/src/pages/order。数据库模型由Prisma定义，包含订单、订单项、用户与支付记录等实体。

```mermaid
graph TB
subgraph "前端"
FE_OrderPage["OrderPage 页面<br/>订单列表与详情"]
FE_API["order.ts 接口封装"]
end
subgraph "后端"
OC["OrderController 控制器"]
OS["OrderService 服务"]
DM["DashboardModule 数据统计模块"]
DC["DashboardController 控制器"]
DS["DashboardService 服务"]
PRISMA["PrismaService 持久化"]
SCHEMA["schema.prisma 数据模型"]
end
FE_OrderPage --> FE_API
FE_API --> OC
OC --> OS
OS --> PRISMA
PRISMA --> SCHEMA
FE_OrderPage -.-> DC
DC --> DS
DS --> PRISMA
```

图表来源
- [backend/src/modules/order/order.controller.ts:19-57](file://backend/src/modules/order/order.controller.ts#L19-L57)
- [backend/src/modules/order/order.service.ts:9-142](file://backend/src/modules/order/order.service.ts#L9-L142)
- [backend/src/modules/dashboard/dashboard.controller.ts:8-55](file://backend/src/modules/dashboard/dashboard.controller.ts#L8-L55)
- [backend/src/modules/dashboard/dashboard.service.ts:47-181](file://backend/src/modules/dashboard/dashboard.service.ts#L47-L181)
- [backend/prisma/schema.prisma:116-145](file://backend/prisma/schema.prisma#L116-L145)

章节来源
- [backend/src/modules/order/order.controller.ts:1-58](file://backend/src/modules/order/order.controller.ts#L1-L58)
- [backend/src/modules/order/order.service.ts:1-143](file://backend/src/modules/order/order.service.ts#L1-L143)
- [backend/src/modules/order/order.module.ts:1-11](file://backend/src/modules/order/order.module.ts#L1-L11)
- [backend/prisma/schema.prisma:116-145](file://backend/prisma/schema.prisma#L116-L145)
- [frontend/src/pages/order/OrderPage.tsx:1-272](file://frontend/src/pages/order/OrderPage.tsx#L1-L272)
- [frontend/src/api/order.ts:1-27](file://frontend/src/api/order.ts#L1-L27)

## 核心组件
- 订单控制器：暴露REST接口，负责请求路由与权限校验。
- 订单服务：实现业务逻辑，包括订单创建、查询、状态更新、删除与状态流转校验。
- DTO定义：约束请求参数与响应结构，确保数据一致性。
- 前端页面：提供订单列表、详情、状态变更与搜索筛选。
- 数据统计模块：提供概览、订单状态分布、销售趋势、热销商品排行与最近订单等接口。

章节来源
- [backend/src/modules/order/order.controller.ts:19-57](file://backend/src/modules/order/order.controller.ts#L19-L57)
- [backend/src/modules/order/order.service.ts:9-142](file://backend/src/modules/order/order.service.ts#L9-L142)
- [backend/src/modules/order/dto/order.dto.ts:1-86](file://backend/src/modules/order/dto/order.dto.ts#L1-L86)
- [frontend/src/pages/order/OrderPage.tsx:45-272](file://frontend/src/pages/order/OrderPage.tsx#L45-L272)
- [backend/src/modules/dashboard/dashboard.controller.ts:8-55](file://backend/src/modules/dashboard/dashboard.controller.ts#L8-L55)
- [backend/src/modules/dashboard/dashboard.service.ts:47-181](file://backend/src/modules/dashboard/dashboard.service.ts#L47-L181)

## 架构总览
订单管理采用经典的分层架构：前端通过HTTP调用后端API，控制器接收请求并调用服务层，服务层通过Prisma访问数据库模型，完成订单的增删改查与状态流转。

```mermaid
sequenceDiagram
participant FE as "前端页面"
participant API as "order.ts 接口"
participant CTRL as "OrderController"
participant SVC as "OrderService"
participant DB as "PrismaService/数据库"
FE->>API : 调用订单接口
API->>CTRL : 路由到控制器方法
CTRL->>SVC : 调用服务方法
SVC->>DB : 查询/更新/事务写入
DB-->>SVC : 返回结果
SVC-->>CTRL : 返回业务结果
CTRL-->>API : 包装响应
API-->>FE : 呈现数据
```

图表来源
- [frontend/src/api/order.ts:10-26](file://frontend/src/api/order.ts#L10-L26)
- [backend/src/modules/order/order.controller.ts:23-56](file://backend/src/modules/order/order.controller.ts#L23-L56)
- [backend/src/modules/order/order.service.ts:12-127](file://backend/src/modules/order/order.service.ts#L12-L127)
- [backend/prisma/schema.prisma:116-145](file://backend/prisma/schema.prisma#L116-L145)

## 详细组件分析

### 订单生命周期接口
- 创建订单
  - 方法与路径：POST /orders
  - 权限：order:create
  - 请求体：CreateOrderDto（用户ID、订单项数组、可选收货地址与备注）
  - 响应：Order对象（包含订单号、用户、订单项、金额与状态）
  - 业务要点：校验订单项非空；计算总金额；生成唯一订单号；事务内创建订单与订单项，并扣减库存、增加销量
- 获取订单列表
  - 方法与路径：GET /orders
  - 权限：order:read
  - 查询参数：QueryOrderDto（分页、可选订单号、状态、用户ID）
  - 响应：分页包装的订单列表
- 获取订单详情
  - 方法与路径：GET /orders/:id
  - 权限：order:read
  - 响应：指定订单详情（包含用户、订单项与商品信息）
- 更新订单状态
  - 方法与路径：PATCH /orders/:id/status
  - 权限：order:update
  - 请求体：UpdateOrderStatusDto（目标状态）
  - 响应：更新后的订单（含状态与关键时间戳）
  - 自动状态变更：当状态变更为已支付、已发货、已完成时，系统自动填充对应时间戳
- 删除订单
  - 方法与路径：DELETE /orders/:id
  - 权限：order:delete
  - 规则：仅允许删除已取消或已完成的订单
  - 响应：被删除的订单ID

章节来源
- [backend/src/modules/order/order.controller.ts:23-56](file://backend/src/modules/order/order.controller.ts#L23-L56)
- [backend/src/modules/order/order.service.ts:12-127](file://backend/src/modules/order/order.service.ts#L12-L127)
- [backend/src/modules/order/dto/order.dto.ts:37-85](file://backend/src/modules/order/dto/order.dto.ts#L37-L85)
- [backend/src/common/dto/pagination.dto.ts:5-19](file://backend/src/common/dto/pagination.dto.ts#L5-L19)

### 订单状态流转与校验
- 支持的状态枚举：PENDING（待支付）、PAID（已支付）、SHIPPED（已发货）、COMPLETED（已完成）、CANCELLED（已取消）
- 状态流转规则：
  - 待支付 → 已支付 或 已取消
  - 已支付 → 已发货 或 已取消
  - 已发货 → 已完成
  - 已完成/已取消 → 不允许再变更
- 异常处理：非法状态变更将返回错误提示

```mermaid
stateDiagram-v2
[*] --> 待支付
待支付 --> 已支付 : "管理员标记"
待支付 --> 已取消 : "管理员/用户取消"
已支付 --> 已发货 : "管理员标记"
已支付 --> 已取消 : "管理员/用户取消"
已发货 --> 已完成 : "管理员标记"
已完成 --> [*]
已取消 --> [*]
```

图表来源
- [backend/src/modules/order/order.service.ts:129-141](file://backend/src/modules/order/order.service.ts#L129-L141)
- [backend/prisma/schema.prisma:147-153](file://backend/prisma/schema.prisma#L147-L153)

章节来源
- [backend/src/modules/order/order.service.ts:129-141](file://backend/src/modules/order/order.service.ts#L129-L141)

### 订单明细管理
- 订单项结构：包含商品ID、数量、单价
- 创建订单时批量写入订单项
- 查询订单详情时包含订单项与商品信息（名称、图片等）

章节来源
- [backend/src/modules/order/dto/order.dto.ts:18-47](file://backend/src/modules/order/dto/order.dto.ts#L18-L47)
- [backend/src/modules/order/order.service.ts:29-51](file://backend/src/modules/order/order.service.ts#L29-L51)
- [backend/prisma/schema.prisma:135-145](file://backend/prisma/schema.prisma#L135-L145)

### 支付状态处理与物流对接
- 支付记录模型：包含订单号、支付单号、金额、方式、状态、交易号与元数据
- 物流信息：当前订单模型未直接存储物流单号与快递公司字段，可在后续扩展中新增字段或关联物流表
- 建议：在支付回调中更新订单状态与支付时间戳；在发货后更新物流信息与发货时间戳

章节来源
- [backend/prisma/schema.prisma:188-201](file://backend/prisma/schema.prisma#L188-L201)

### 人工干预接口
- 通过PATCH /orders/:id/status进行状态变更
- 前端根据当前状态显示可用选项（如从“待支付”变为“已支付/已取消”，从“已支付”变为“已发货/已取消”等）

章节来源
- [frontend/src/pages/order/OrderPage.tsx:28-43](file://frontend/src/pages/order/OrderPage.tsx#L28-L43)
- [frontend/src/api/order.ts:21-22](file://frontend/src/api/order.ts#L21-L22)

### 订单统计分析与销售报表
- 接口概览
  - GET /dashboard：获取看板全部数据
  - GET /dashboard/overview：获取概览统计（用户数、商品数、订单数、收入）
  - GET /dashboard/order-status：获取订单状态分布
  - GET /dashboard/sales-trend：获取销售趋势（支持days参数，默认30天）
  - GET /dashboard/top-products：获取热销商品排行（支持limit参数，默认10个）
  - GET /dashboard/recent-orders：获取最近订单（支持limit参数，默认10个）
- 数据来源：基于订单聚合与商品销量统计

```mermaid
sequenceDiagram
participant FE as "前端页面"
participant DC as "DashboardController"
participant DS as "DashboardService"
participant DB as "PrismaService"
FE->>DC : GET /dashboard/overview
DC->>DS : getOverview()
DS->>DB : 统计用户/商品/订单/收入
DB-->>DS : 聚合结果
DS-->>DC : 概览数据
DC-->>FE : 返回概览
```

图表来源
- [backend/src/modules/dashboard/dashboard.controller.ts:12-24](file://backend/src/modules/dashboard/dashboard.controller.ts#L12-L24)
- [backend/src/modules/dashboard/dashboard.service.ts:51-68](file://backend/src/modules/dashboard/dashboard.service.ts#L51-L68)

章节来源
- [backend/src/modules/dashboard/dashboard.controller.ts:12-54](file://backend/src/modules/dashboard/dashboard.controller.ts#L12-L54)
- [backend/src/modules/dashboard/dashboard.service.ts:51-181](file://backend/src/modules/dashboard/dashboard.service.ts#L51-L181)

### 客户订单历史查询接口
- 后端提供按用户ID过滤的订单列表查询
- 前端页面支持按用户维度筛选与分页展示

章节来源
- [backend/src/modules/order/order.controller.ts:30-35](file://backend/src/modules/order/order.controller.ts#L30-L35)
- [backend/src/modules/order/order.service.ts:57-86](file://backend/src/modules/order/order.service.ts#L57-L86)
- [frontend/src/pages/order/OrderPage.tsx:49-65](file://frontend/src/pages/order/OrderPage.tsx#L49-L65)

### 退款、退货与售后服务（扩展设计）
- 当前订单模型未包含退款与售后字段；建议扩展如下：
  - 新增退款记录表：包含订单号、退款单号、金额、原因、状态、处理时间与凭证
  - 新增售后申请表：包含订单号、用户ID、类型（仅退款/退货退款/换货）、状态、物流信息与处理记录
  - 在订单状态变更时联动退款流程与售后处理
- 该部分为扩展设计，不涉及现有代码实现

## 依赖关系分析
- 控制器依赖服务；服务依赖Prisma持久化；前端通过封装的API调用控制器
- 权限装饰器用于控制接口访问；分页DTO统一查询参数格式
- 订单状态枚举在Prisma与服务层共同使用，保证一致性

```mermaid
classDiagram
class OrderController {
+create(dto)
+findAll(query)
+findOne(id)
+updateStatus(id,dto)
+remove(id)
}
class OrderService {
+create(dto)
+findAll(query)
+findOne(id)
+updateStatus(id,dto)
+remove(id)
-validateStatusTransition(current,next)
}
class PrismaService
class Order
class OrderItem
class User
OrderController --> OrderService : "依赖"
OrderService --> PrismaService : "使用"
OrderService --> Order : "读写"
OrderService --> OrderItem : "读写"
Order --> User : "属于"
```

图表来源
- [backend/src/modules/order/order.controller.ts:19-57](file://backend/src/modules/order/order.controller.ts#L19-L57)
- [backend/src/modules/order/order.service.ts:9-142](file://backend/src/modules/order/order.service.ts#L9-L142)
- [backend/prisma/schema.prisma:116-145](file://backend/prisma/schema.prisma#L116-L145)

章节来源
- [backend/src/modules/order/order.controller.ts:1-58](file://backend/src/modules/order/order.controller.ts#L1-L58)
- [backend/src/modules/order/order.service.ts:1-143](file://backend/src/modules/order/order.service.ts#L1-L143)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/src/common/dto/pagination.dto.ts:1-20](file://backend/src/common/dto/pagination.dto.ts#L1-L20)

## 性能考虑
- 分页查询：列表接口默认分页，避免一次性加载大量数据
- 并行查询：统计接口使用Promise.all并行获取多个指标
- 事务写入：创建订单时使用事务，保证订单与订单项的一致性
- 聚合查询：销售趋势与概览统计使用数据库聚合，减少应用层计算

## 故障排除指南
- 订单项为空：创建订单时若订单项数组为空，将抛出错误
- 非法状态变更：尝试从当前状态直接跳转到不可达状态会触发错误
- 订单不存在：查询单个订单时若不存在，将抛出未找到异常
- 仅允许删除特定状态的订单：非取消或已完成订单无法删除
- 权限不足：缺少order:create/read/update/delete权限将被拒绝

章节来源
- [backend/src/modules/order/order.service.ts:13-14](file://backend/src/modules/order/order.service.ts#L13-L14)
- [backend/src/modules/order/order.service.ts:96-98](file://backend/src/modules/order/order.service.ts#L96-L98)
- [backend/src/modules/order/order.service.ts:122-124](file://backend/src/modules/order/order.service.ts#L122-L124)
- [backend/src/common/decorators/permissions.decorator.ts:4-5](file://backend/src/common/decorators/permissions.decorator.ts#L4-L5)

## 结论
订单管理模块提供了完整的订单生命周期管理能力，具备清晰的状态流转规则与权限控制。结合数据统计模块，可满足运营与管理的多维需求。后续可按需扩展支付与物流对接、退款与售后流程，以完善电商全链路能力。

## 附录

### API清单与示例路径
- 创建订单
  - 方法：POST
  - 路径：/orders
  - 权限：order:create
  - 请求体：CreateOrderDto
  - 响应：Order
  - 示例路径：[order.controller.ts:23-28](file://backend/src/modules/order/order.controller.ts#L23-L28)，[order.dto.ts:37-60](file://backend/src/modules/order/dto/order.dto.ts#L37-L60)
- 获取订单列表
  - 方法：GET
  - 路径：/orders
  - 权限：order:read
  - 查询参数：QueryOrderDto（分页、订单号、状态、用户ID）
  - 响应：分页订单列表
  - 示例路径：[order.controller.ts:30-35](file://backend/src/modules/order/order.controller.ts#L30-L35)，[pagination.dto.ts:5-19](file://backend/src/common/dto/pagination.dto.ts#L5-L19)
- 获取订单详情
  - 方法：GET
  - 路径：/orders/:id
  - 权限：order:read
  - 响应：Order
  - 示例路径：[order.controller.ts:37-42](file://backend/src/modules/order/order.controller.ts#L37-L42)，[order.service.ts:88-100](file://backend/src/modules/order/order.service.ts#L88-L100)
- 更新订单状态
  - 方法：PATCH
  - 路径：/orders/:id/status
  - 权限：order:update
  - 请求体：UpdateOrderStatusDto
  - 响应：Order（含状态与时间戳）
  - 示例路径：[order.controller.ts:44-49](file://backend/src/modules/order/order.controller.ts#L44-L49)，[order.service.ts:102-118](file://backend/src/modules/order/order.service.ts#L102-L118)
- 删除订单
  - 方法：DELETE
  - 路径：/orders/:id
  - 权限：order:delete
  - 响应：{ id }
  - 示例路径：[order.controller.ts:51-56](file://backend/src/modules/order/order.controller.ts#L51-L56)，[order.service.ts:120-127](file://backend/src/modules/order/order.service.ts#L120-L127)

### 数据模型与状态枚举
- 订单模型：包含订单号、用户ID、总金额、状态、地址、备注、时间戳等
- 订单项模型：包含订单ID、商品ID、数量、单价
- 支付记录模型：包含订单号、支付单号、金额、方式、状态、交易号与元数据
- 订单状态枚举：PENDING、PAID、SHIPPED、COMPLETED、CANCELLED

章节来源
- [backend/prisma/schema.prisma:116-153](file://backend/prisma/schema.prisma#L116-L153)