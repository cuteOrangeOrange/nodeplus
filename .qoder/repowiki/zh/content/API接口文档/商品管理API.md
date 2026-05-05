# 商品管理API

<cite>
**本文档引用的文件**
- [product.controller.ts](file://backend/src/modules/product/product.controller.ts)
- [product.service.ts](file://backend/src/modules/product/product.service.ts)
- [product.dto.ts](file://backend/src/modules/product/dto/product.dto.ts)
- [upload.controller.ts](file://backend/src/modules/upload/upload.controller.ts)
- [upload.service.ts](file://backend/src/modules/upload/upload.service.ts)
- [schema.prisma](file://backend/prisma/schema.prisma)
- [pagination.dto.ts](file://backend/src/common/dto/pagination.dto.ts)
- [product.ts](file://frontend/src/api/product.ts)
- [upload.ts](file://frontend/src/api/upload.ts)
- [index.ts](file://frontend/src/types/index.ts)
- [dashboard.controller.ts](file://backend/src/modules/dashboard/dashboard.controller.ts)
- [dashboard.service.ts](file://backend/src/modules/dashboard/dashboard.service.ts)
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

## 简介

本文件为商品管理模块的详细API文档，涵盖了完整的商品CRUD操作、商品分类管理、商品状态控制、图片上传和库存管理等核心功能。系统基于NestJS框架构建，使用Prisma作为ORM，支持商品搜索筛选、分类层级查询、批量操作以及商品推荐和热销排行等功能。

## 项目结构

商品管理模块采用分层架构设计，主要包含以下核心组件：

```mermaid
graph TB
subgraph "前端层"
FE_API[产品API]
FE_UPLOAD[上传API]
FE_TYPES[类型定义]
end
subgraph "后端层"
CONTROLLER[产品控制器]
SERVICE[产品服务]
UPLOAD_CONTROLLER[上传控制器]
UPLOAD_SERVICE[上传服务]
PRISMA[数据库模型]
end
subgraph "数据库层"
PRODUCT[产品表]
CATEGORY[分类表]
FILE_RECORD[文件记录表]
end
FE_API --> CONTROLLER
FE_UPLOAD --> UPLOAD_CONTROLLER
CONTROLLER --> SERVICE
UPLOAD_CONTROLLER --> UPLOAD_SERVICE
SERVICE --> PRISMA
UPLOAD_SERVICE --> PRISMA
PRISMA --> PRODUCT
PRISMA --> CATEGORY
PRISMA --> FILE_RECORD
```

**图表来源**
- [product.controller.ts:1-105](file://backend/src/modules/product/product.controller.ts#L1-105)
- [upload.controller.ts:1-134](file://backend/src/modules/upload/upload.controller.ts#L1-134)
- [schema.prisma:96-167](file://backend/prisma/schema.prisma#L96-167)

**章节来源**
- [product.controller.ts:1-105](file://backend/src/modules/product/product.controller.ts#L1-105)
- [upload.controller.ts:1-134](file://backend/src/modules/upload/upload.controller.ts#L1-134)
- [schema.prisma:96-167](file://backend/prisma/schema.prisma#L96-167)

## 核心组件

### 数据模型

系统基于以下核心数据模型构建：

```mermaid
erDiagram
PRODUCT {
int id PK
string name
text description
decimal price
int stock
int category_id FK
string[] images
int status
int sales
datetime created_at
datetime updated_at
}
CATEGORY {
int id PK
string name
int parent_id FK
int sort
int status
datetime created_at
datetime updated_at
}
FILE_RECORD {
int id PK
string filename
string original_name
string mimetype
int size
string url
datetime created_at
}
ORDER_ITEM {
int id PK
int order_id FK
int product_id FK
int quantity
decimal price
}
PRODUCT ||--o{ ORDER_ITEM : contains
CATEGORY ||--o{ PRODUCT : contains
```

**图表来源**
- [schema.prisma:96-167](file://backend/prisma/schema.prisma#L96-167)

### 前端类型定义

```mermaid
classDiagram
class Product {
+number id
+string name
+string description
+number price
+number stock
+number categoryId
+string[] images
+number status
+number sales
+string createdAt
+string updatedAt
}
class Category {
+number id
+string name
+number parentId
+number sort
+number status
+Category[] children
+string createdAt
+string updatedAt
}
class CreateProductParams {
+string name
+string description
+number price
+number stock
+number categoryId
+string[] images
}
class QueryProductParams {
+number page
+number pageSize
+string name
+number categoryId
+number status
}
Product --> Category : belongs_to
```

**图表来源**
- [index.ts:149-196](file://frontend/src/types/index.ts#L149-196)

**章节来源**
- [schema.prisma:96-167](file://backend/prisma/schema.prisma#L96-167)
- [index.ts:149-196](file://frontend/src/types/index.ts#L149-196)

## 架构概览

商品管理系统的整体架构采用RESTful API设计，结合Swagger文档生成和权限控制机制：

```mermaid
sequenceDiagram
participant Client as 客户端
participant Controller as 控制器
participant Service as 服务层
participant Prisma as 数据库层
participant Redis as 缓存层
Client->>Controller : HTTP请求
Controller->>Service : 调用业务逻辑
Service->>Prisma : 执行数据库操作
Prisma-->>Service : 返回数据
Service-->>Controller : 处理结果
Controller-->>Client : API响应
Note over Controller,Redis : 支持缓存优化
Note over Service,Prisma : 使用事务保证数据一致性
```

**图表来源**
- [product.controller.ts:26-28](file://backend/src/modules/product/product.controller.ts#L26-28)
- [product.service.ts:14-15](file://backend/src/modules/product/product.service.ts#L14-15)

## 详细组件分析

### 商品管理API

#### 基础CRUD操作

| 接口 | 方法 | 路径 | 权限 | 描述 |
|------|------|------|------|------|
| 创建商品 | POST | `/products` | `product:create` | 创建新商品 |
| 获取商品列表 | GET | `/products` | `product:read` | 分页获取商品列表 |
| 获取商品详情 | GET | `/products/:id` | `product:read` | 获取指定商品详情 |
| 更新商品 | PUT | `/products/:id` | `product:update` | 更新商品信息 |
| 删除商品 | DELETE | `/products/:id` | `product:delete` | 删除商品 |
| 上下架商品 | PATCH | `/products/:id/status` | `product:update` | 控制商品上下架状态 |

**章节来源**
- [product.controller.ts:30-73](file://backend/src/modules/product/product.controller.ts#L30-73)

#### 商品字段定义

商品实体包含以下字段：

| 字段名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| id | number | 否 | 自增 | 商品唯一标识符 |
| name | string | 是 | 空字符串 | 商品名称，最大200字符 |
| description | string | 否 | null | 商品描述 |
| price | number | 是 | 0 | 商品价格，保留两位小数，最小0 |
| stock | number | 是 | 0 | 库存数量，最小0 |
| categoryId | number | 是 | 0 | 分类ID |
| images | string[] | 否 | [] | 商品图片URL数组 |
| status | number | 否 | 1 | 商品状态：0-下架 1-上架 |
| sales | number | 否 | 0 | 销售数量 |
| createdAt | string | 否 | 当前时间 | 创建时间 |
| updatedAt | string | 否 | 当前时间 | 更新时间 |

**章节来源**
- [schema.prisma:96-112](file://backend/prisma/schema.prisma#L96-112)
- [product.dto.ts:15-49](file://backend/src/modules/product/dto/product.dto.ts#L15-49)

#### 搜索和筛选功能

商品搜索支持以下条件组合：

```mermaid
flowchart TD
Start([开始搜索]) --> BuildWhere["构建查询条件"]
BuildWhere --> CheckName{"是否提供名称关键词?"}
CheckName --> |是| AddName["添加名称模糊匹配"]
CheckName --> |否| CheckCategory{"是否提供分类ID?"}
AddName --> CheckCategory
CheckCategory --> |是| AddCategory["添加分类过滤"]
CheckCategory --> |否| CheckStatus{"是否提供状态?"}
AddCategory --> CheckStatus
CheckStatus --> |是| AddStatus["添加状态过滤"]
CheckStatus --> |否| ExecuteQuery["执行查询"]
AddStatus --> ExecuteQuery
ExecuteQuery --> AddPagination["添加分页"]
AddPagination --> ReturnResult["返回结果"]
ReturnResult --> End([结束])
```

**图表来源**
- [product.service.ts:33-59](file://backend/src/modules/product/product.service.ts#L33-59)

**章节来源**
- [product.service.ts:33-59](file://backend/src/modules/product/product.service.ts#L33-59)
- [product.dto.ts:53-70](file://backend/src/modules/product/dto/product.dto.ts#L53-70)

### 商品分类管理API

#### 分类CRUD操作

| 接口 | 方法 | 路径 | 权限 | 描述 |
|------|------|------|------|------|
| 创建分类 | POST | `/products/categories` | `product:create` | 创建新分类 |
| 获取分类树 | GET | `/products/categories/tree` | `product:read` | 获取分类层级树 |
| 更新分类 | PUT | `/products/categories/:id` | `product:update` | 更新分类信息 |
| 删除分类 | DELETE | `/products/categories/:id` | `product:delete` | 删除分类 |

**章节来源**
- [product.controller.ts:77-103](file://backend/src/modules/product/product.controller.ts#L77-103)

#### 分类字段定义

| 字段名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| id | number | 否 | 自增 | 分类唯一标识符 |
| name | string | 是 | 空字符串 | 分类名称，最大100字符 |
| parentId | number | 否 | null | 父分类ID，null表示根分类 |
| sort | number | 否 | 0 | 排序权重 |
| status | number | 否 | 1 | 分类状态：0-禁用 1-启用 |
| children | Category[] | 否 | [] | 子分类列表 |
| createdAt | string | 否 | 当前时间 | 创建时间 |
| updatedAt | string | 否 | 当前时间 | 更新时间 |

**章节来源**
- [schema.prisma:81-94](file://backend/prisma/schema.prisma#L81-94)
- [product.dto.ts:72-92](file://backend/src/modules/product/dto/product.dto.ts#L72-92)

### 图片上传接口

#### 上传功能

| 接口 | 方法 | 路径 | 权限 | 描述 |
|------|------|------|------|------|
| 单文件上传 | POST | `/upload/single` | `upload:create` | 上传单个文件 |
| 多文件上传 | POST | `/upload/multiple` | `upload:create` | 批量上传文件（最多10个） |
| 获取文件列表 | GET | `/upload` | `upload:read` | 分页获取文件列表 |
| 删除文件记录 | DELETE | `/upload/:id` | `upload:delete` | 删除文件记录 |

**章节来源**
- [upload.controller.ts:65-132](file://backend/src/modules/upload/upload.controller.ts#L65-132)

#### 支持的文件类型

系统支持以下文件类型：

- **图片格式**: JPEG, PNG, GIF, WEBP, SVG
- **文档格式**: PDF, Word文档, Excel表格

文件大小限制默认为10MB，可通过环境变量配置。

**章节来源**
- [upload.controller.ts:35-57](file://backend/src/modules/upload/upload.controller.ts#L35-57)
- [upload.controller.ts:75-108](file://backend/src/modules/upload/upload.controller.ts#L75-108)

### 库存管理接口

库存管理通过商品的stock字段实现，支持实时库存更新和查询：

```mermaid
sequenceDiagram
participant Client as 客户端
participant Controller as 商品控制器
participant Service as 商品服务
participant Prisma as 数据库
Client->>Controller : 更新商品请求
Controller->>Service : updateProduct()
Service->>Prisma : 查询商品是否存在
Prisma-->>Service : 商品信息
Service->>Prisma : 更新库存
Prisma-->>Service : 更新结果
Service-->>Controller : 商品信息
Controller-->>Client : 响应
```

**图表来源**
- [product.service.ts:72-86](file://backend/src/modules/product/product.service.ts#L72-86)

**章节来源**
- [product.service.ts:72-86](file://backend/src/modules/product/product.service.ts#L72-86)

### 商品状态控制

商品状态控制采用简单的数值枚举：

| 状态值 | 含义 | 描述 |
|--------|------|------|
| 0 | 下架 | 商品不可购买 |
| 1 | 上架 | 商品可正常销售 |

```mermaid
stateDiagram-v2
[*] --> 下架
下架 --> 上架 : 更新状态为1
上架 --> 下架 : 更新状态为0
上架 --> 上架 : 继续销售
下架 --> 下架 : 继续下架
```

**图表来源**
- [product.service.ts:88-94](file://backend/src/modules/product/product.service.ts#L88-94)

**章节来源**
- [product.service.ts:88-94](file://backend/src/modules/product/product.service.ts#L88-94)

### 批量操作接口

系统支持多种批量操作场景：

1. **批量删除**: 通过删除多个商品ID实现
2. **批量状态更新**: 通过状态接口批量更新商品状态
3. **批量分类操作**: 通过分类树接口批量处理分类

**章节来源**
- [product.controller.ts:68-73](file://backend/src/modules/product/product.controller.ts#L68-73)
- [product.controller.ts:58-66](file://backend/src/modules/product/product.controller.ts#L58-66)

### 商品推荐和热销排行

系统提供基于销售量的商品推荐功能：

```mermaid
flowchart TD
Start([获取热销商品]) --> QueryProducts["查询商品按销量排序"]
QueryProducts --> LimitCount["限制数量"]
LimitCount --> CalculateRevenue["计算销售额"]
CalculateRevenue --> FormatResponse["格式化响应"]
FormatResponse --> ReturnData["返回推荐数据"]
ReturnData --> End([结束])
```

**图表来源**
- [dashboard.service.ts:124-142](file://backend/src/modules/dashboard/dashboard.service.ts#L124-142)

**章节来源**
- [dashboard.controller.ts:41-47](file://backend/src/modules/dashboard/dashboard.controller.ts#L41-47)
- [dashboard.service.ts:124-142](file://backend/src/modules/dashboard/dashboard.service.ts#L124-142)

## 依赖关系分析

商品管理模块的依赖关系如下：

```mermaid
graph TB
subgraph "外部依赖"
NESTJS[NestJS框架]
PRISMA[Prisma ORM]
SWAGGER[Swagger]
CLASS_VALIDATOR[Class Validator]
end
subgraph "内部模块"
AUTH[认证模块]
COMMON[公共模块]
PRODUCT[商品模块]
UPLOAD[上传模块]
DASHBOARD[仪表板模块]
end
NESTJS --> AUTH
NESTJS --> COMMON
NESTJS --> PRODUCT
NESTJS --> UPLOAD
NESTJS --> DASHBOARD
PRISMA --> PRODUCT
PRISMA --> UPLOAD
PRISMA --> DASHBOARD
SWAGGER --> PRODUCT
SWAGGER --> UPLOAD
CLASS_VALIDATOR --> PRODUCT
CLASS_VALIDATOR --> UPLOAD
```

**图表来源**
- [app.module.ts](file://backend/src/app.module.ts)
- [product.controller.ts:13-22](file://backend/src/modules/product/product.controller.ts#L13-22)

**章节来源**
- [product.controller.ts:13-22](file://backend/src/modules/product/product.controller.ts#L13-22)
- [upload.controller.ts:16-22](file://backend/src/modules/upload/upload.controller.ts#L16-22)

## 性能考虑

### 数据库优化

1. **索引策略**: 在常用查询字段上建立适当索引
2. **分页查询**: 使用skip/take模式实现高效分页
3. **连接查询**: 合理使用include避免N+1查询问题

### 缓存策略

1. **分类树缓存**: 分类树结构相对稳定，适合缓存
2. **商品详情缓存**: 高频访问的商品详情可缓存
3. **搜索结果缓存**: 热门搜索关键词结果可缓存

### 文件存储优化

1. **CDN集成**: 图片文件建议使用CDN加速
2. **压缩处理**: 图片自动压缩和格式转换
3. **清理策略**: 定期清理无效文件记录

## 故障排除指南

### 常见错误及解决方案

| 错误类型 | 错误码 | 描述 | 解决方案 |
|----------|--------|------|----------|
| 参数验证错误 | 400 | DTO验证失败 | 检查请求参数格式和范围 |
| 权限不足 | 403 | 无操作权限 | 检查用户权限配置 |
| 资源不存在 | 404 | 商品或分类不存在 | 确认ID有效性 |
| 数据库约束冲突 | 409 | 违反数据库约束 | 检查唯一性约束 |

### 调试建议

1. **启用日志**: 在开发环境启用详细的请求日志
2. **参数检查**: 严格验证所有输入参数
3. **异常捕获**: 实现统一的异常处理机制
4. **性能监控**: 监控关键API的响应时间和错误率

**章节来源**
- [product.service.ts:66-68](file://backend/src/modules/product/product.service.ts#L66-68)
- [product.service.ts:139-141](file://backend/src/modules/product/product.service.ts#L139-141)

## 结论

商品管理模块提供了完整的电商商品生命周期管理能力，包括基础CRUD操作、分类管理、状态控制、文件上传和推荐功能。系统采用模块化设计，具有良好的扩展性和维护性。通过合理的数据模型设计和API规范，能够满足大多数电商场景的需求。

未来可以考虑的功能增强：
1. 商品规格管理
2. 评价系统集成
3. 促销活动支持
4. 更丰富的搜索过滤选项
5. 商品版本管理