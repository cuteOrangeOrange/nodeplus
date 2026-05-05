# 文件上传API

<cite>
**本文档引用的文件**
- [backend/src/modules/upload/upload.controller.ts](file://backend/src/modules/upload/upload.controller.ts)
- [backend/src/modules/upload/upload.service.ts](file://backend/src/modules/upload/upload.service.ts)
- [backend/src/modules/upload/upload.module.ts](file://backend/src/modules/upload/upload.module.ts)
- [backend/src/common/guards/permissions.guard.ts](file://backend/src/common/guards/permissions.guard.ts)
- [backend/src/common/decorators/permissions.decorator.ts](file://backend/src/common/decorators/permissions.decorator.ts)
- [backend/src/app.module.ts](file://backend/src/app.module.ts)
- [backend/prisma/schema.prisma](file://backend/prisma/schema.prisma)
- [backend/src/common/dto/pagination.dto.ts](file://backend/src/common/dto/pagination.dto.ts)
- [backend/package.json](file://backend/package.json)
- [frontend/src/api/upload.ts](file://frontend/src/api/upload.ts)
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
本文件上传API文档面向后端与前端开发者，系统性说明文件上传模块的接口设计、数据模型、安全与权限控制、存储与访问机制，以及当前实现范围内的能力边界。根据仓库现有代码，该模块支持：
- 单文件上传与批量上传
- 文件类型与大小限制
- 基于权限的访问控制
- 本地磁盘存储与静态资源服务
- 文件列表查询与删除

尚未实现的功能包括：上传进度监控、断点续传、文件预览、图片处理（缩略图、水印）、云存储集成与本地存储配置切换。

## 项目结构
文件上传模块位于后端的 modules/upload 目录，采用标准的 NestJS 控制器-服务分层，并通过 Prisma 进行数据库持久化。前端通过独立的 API 模块调用后端接口。

```mermaid
graph TB
subgraph "后端"
UM["UploadModule<br/>注册控制器与服务"]
UC["UploadController<br/>HTTP 接口"]
US["UploadService<br/>业务逻辑与持久化"]
PS["PrismaService<br/>数据库访问"]
PG["PermissionsGuard<br/>权限守卫"]
PD["RequirePermissions<br/>权限装饰器"]
AM["AppModule<br/>静态资源挂载"]
end
subgraph "前端"
FA["upload.ts<br/>API 调用封装"]
FT["types/index.ts<br/>FileRecord 类型"]
end
UM --> UC
UM --> US
UC --> US
US --> PS
UC -. 使用 .-> PG
UC -. 使用 .-> PD
AM --> UC
FA --> UC
FT --> FA
```

**图表来源**
- [backend/src/modules/upload/upload.module.ts:1-11](file://backend/src/modules/upload/upload.module.ts#L1-L11)
- [backend/src/modules/upload/upload.controller.ts:61-134](file://backend/src/modules/upload/upload.controller.ts#L61-L134)
- [backend/src/modules/upload/upload.service.ts:13-76](file://backend/src/modules/upload/upload.service.ts#L13-L76)
- [backend/src/common/guards/permissions.guard.ts:7-46](file://backend/src/common/guards/permissions.guard.ts#L7-L46)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/src/app.module.ts:17-45](file://backend/src/app.module.ts#L17-L45)
- [frontend/src/api/upload.ts:4-36](file://frontend/src/api/upload.ts#L4-L36)
- [frontend/src/types/index.ts:246-256](file://frontend/src/types/index.ts#L246-L256)

**章节来源**
- [backend/src/modules/upload/upload.module.ts:1-11](file://backend/src/modules/upload/upload.module.ts#L1-L11)
- [backend/src/app.module.ts:17-45](file://backend/src/app.module.ts#L17-L45)

## 核心组件
- UploadController：提供上传、列表查询、删除等 HTTP 接口；使用 Multer 配置存储目录、文件过滤与大小限制；通过服务保存文件记录。
- UploadService：负责将上传文件信息写入数据库，返回标准化的文件记录结构；支持单文件与批量文件记录保存；提供分页查询与删除。
- PermissionsGuard：基于角色的权限守卫，校验用户是否具备指定权限码。
- RequirePermissions：装饰器，用于在控制器方法上声明所需权限。
- Prisma 模式：定义 FileRecord 模型，存储文件元数据与访问 URL。
- 前端 API：封装上传单文件、批量上传、获取列表、删除等请求。

**章节来源**
- [backend/src/modules/upload/upload.controller.ts:61-134](file://backend/src/modules/upload/upload.controller.ts#L61-L134)
- [backend/src/modules/upload/upload.service.ts:13-76](file://backend/src/modules/upload/upload.service.ts#L13-L76)
- [backend/src/common/guards/permissions.guard.ts:7-46](file://backend/src/common/guards/permissions.guard.ts#L7-L46)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/prisma/schema.prisma:155-167](file://backend/prisma/schema.prisma#L155-L167)
- [frontend/src/api/upload.ts:4-36](file://frontend/src/api/upload.ts#L4-L36)

## 架构总览
文件上传流程从客户端发起 multipart/form-data 请求，经由 UploadController 的拦截器进行文件过滤与大小限制，随后由 UploadService 将文件信息持久化到数据库，并返回统一格式的响应。静态资源通过 ServeStaticModule 对外提供访问。

```mermaid
sequenceDiagram
participant FE as "前端应用"
participant BE as "UploadController"
participant MS as "Multer 存储"
participant SV as "UploadService"
participant DB as "PrismaService/数据库"
FE->>BE : "POST /upload/single 或 /upload/multiple"
BE->>MS : "写入磁盘(按配置)"
MS-->>BE : "文件信息(含唯一文件名)"
BE->>SV : "saveFileRecord/saveMultipleFileRecords"
SV->>DB : "创建文件记录"
DB-->>SV : "返回记录"
SV-->>BE : "标准化文件信息"
BE-->>FE : "返回上传结果"
```

**图表来源**
- [backend/src/modules/upload/upload.controller.ts:65-115](file://backend/src/modules/upload/upload.controller.ts#L65-L115)
- [backend/src/modules/upload/upload.service.ts:17-50](file://backend/src/modules/upload/upload.service.ts#L17-L50)
- [backend/src/app.module.ts:19-22](file://backend/src/app.module.ts#L19-L22)

## 详细组件分析

### 上传接口
- 单文件上传
  - 路径：POST /upload/single
  - 参数：multipart/form-data，字段名为 file
  - 安全与限制：需要具备 upload:create 权限；仅允许特定 MIME 类型；默认最大 10MB（可由环境变量覆盖）
  - 返回：标准化文件记录，包含 id、原始名、类型、大小、URL 等
- 批量上传
  - 路径：POST /upload/multiple
  - 参数：multipart/form-data，字段名为 files（最多 10 个）
  - 安全与限制：需要具备 upload:create 权限；同上文件类型与大小限制
  - 返回：文件记录数组

文件类型与大小限制
- 允许的 MIME 列表：图像类（jpeg、png、gif、webp、svg+xml）、PDF、Word、Excel 及其对应 Office Open XML 版本
- 默认大小限制：10MB（可通过环境变量 UPLOAD_MAX_SIZE 覆盖）
- 存储目录：可通过环境变量 UPLOAD_DIR 指定，默认为 ./uploads

**章节来源**
- [backend/src/modules/upload/upload.controller.ts:65-115](file://backend/src/modules/upload/upload.controller.ts#L65-L115)
- [backend/src/modules/upload/upload.controller.ts:35-57](file://backend/src/modules/upload/upload.controller.ts#L35-L57)
- [backend/src/modules/upload/upload.controller.ts:24](file://backend/src/modules/upload/upload.controller.ts#L24)

### 列表与删除
- 获取文件列表
  - 路径：GET /upload?page=...&pageSize=...
  - 权限：需要 upload:read
  - 分页参数：page、pageSize（后端 DTO 校验）
  - 返回：分页结构（list、total、page、pageSize、totalPages）
- 删除文件记录
  - 路径：DELETE /upload/:id
  - 权限：需要 upload:delete
  - 行为：删除数据库中的文件记录

**章节来源**
- [backend/src/modules/upload/upload.controller.ts:117-132](file://backend/src/modules/upload/upload.controller.ts#L117-L132)
- [backend/src/modules/upload/upload.service.ts:52-74](file://backend/src/modules/upload/upload.service.ts#L52-L74)
- [backend/src/common/dto/pagination.dto.ts:5-19](file://backend/src/common/dto/pagination.dto.ts#L5-L19)

### 数据模型与存储
- FileRecord 模型
  - 字段：id、filename、originalName、mimetype、size、url、createdAt
  - 用途：记录上传文件的元数据与访问 URL
- 本地存储与访问
  - 服务器通过 ServeStaticModule 将 uploads 目录映射为 /uploads 前缀对外提供静态访问
  - 服务端生成的 URL 为 baseUrl + /uploads + /唯一文件名

**章节来源**
- [backend/prisma/schema.prisma:155-167](file://backend/prisma/schema.prisma#L155-L167)
- [backend/src/app.module.ts:19-22](file://backend/src/app.module.ts#L19-L22)
- [backend/src/modules/upload/upload.service.ts:17-38](file://backend/src/modules/upload/upload.service.ts#L17-L38)

### 权限与安全
- 权限装饰器 RequirePermissions：在控制器方法上声明所需权限码
- 权限守卫 PermissionsGuard：从请求上下文提取用户角色，查询角色关联的权限集合，判断是否满足所有必需权限
- JWT 与权限守卫：全局注册了 JWT 守卫与权限守卫，确保受保护路由生效

**章节来源**
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/src/common/guards/permissions.guard.ts:7-46](file://backend/src/common/guards/permissions.guard.ts#L7-L46)
- [backend/src/app.module.ts:33-42](file://backend/src/app.module.ts#L33-L42)

### 前端对接
- 单文件上传：构造 FormData，字段名为 file，Content-Type 保持 multipart/form-data
- 批量上传：构造 FormData，字段名为 files，可追加多个文件
- 列表查询：GET /upload，携带 page、pageSize 查询参数
- 删除：DELETE /upload/:id

**章节来源**
- [frontend/src/api/upload.ts:4-36](file://frontend/src/api/upload.ts#L4-L36)
- [frontend/src/types/index.ts:246-256](file://frontend/src/types/index.ts#L246-L256)

## 依赖关系分析
- 后端依赖
  - @nestjs/platform-express：提供文件上传中间件与拦截器
  - @nestjs/serve-static：提供静态资源服务
  - multer：文件流处理与存储
  - uuid：生成唯一文件名后缀
  - @prisma/client：数据库访问
- 前端依赖
  - axios：HTTP 请求封装
  - TypeScript 类型：FileRecord、分页响应等

```mermaid
graph LR
PKG["package.json 依赖"]
EX["@nestjs/platform-express"]
SS["@nestjs/serve-static"]
MU["multer"]
UU["uuid"]
PC["@prisma/client"]
AX["axios"]
PKG --> EX
PKG --> SS
PKG --> MU
PKG --> UU
PKG --> PC
PKG --> AX
```

**图表来源**
- [backend/package.json:21-40](file://backend/package.json#L21-L40)
- [frontend/package.json:12-38](file://frontend/package.json#L12-L38)

**章节来源**
- [backend/package.json:21-40](file://backend/package.json#L21-L40)
- [frontend/package.json:12-38](file://frontend/package.json#L12-L38)

## 性能考虑
- 上传大小限制：默认 10MB，建议结合业务场景调整环境变量以平衡带宽与存储成本
- 批量上传数量：后端限制为最多 10 个文件，避免单次请求过大导致内存压力
- 数据库分页：列表查询使用分页 DTO，建议前端按需加载，减少一次性传输
- 静态资源服务：ServeStaticModule 提供高效静态文件服务，建议配合 CDN 加速生产环境访问

[本节为通用指导，无需具体文件分析]

## 故障排除指南
- 未选择文件或空请求
  - 现象：抛出“请选择文件”错误
  - 处理：确认前端正确构造 FormData 并设置 Content-Type
- 不支持的文件类型
  - 现象：抛出“不支持的文件类型”错误
  - 处理：检查文件 MIME 是否在允许列表内
- 超过大小限制
  - 现象：Multer 抛出大小限制错误
  - 处理：调整环境变量 UPLOAD_MAX_SIZE 或压缩文件
- 权限不足
  - 现象：抛出“权限不足”或“未认证用户”
  - 处理：确认登录状态与角色权限，确保具备 upload:create/upload:read/upload:delete 权限
- 静态资源无法访问
  - 现象：访问 /uploads/<filename> 返回 404
  - 处理：确认 ServeStaticModule 已正确挂载 uploads 目录且文件确实在该目录存在

**章节来源**
- [backend/src/modules/upload/upload.controller.ts:82-88](file://backend/src/modules/upload/upload.controller.ts#L82-L88)
- [backend/src/modules/upload/upload.controller.ts:109-115](file://backend/src/modules/upload/upload.controller.ts#L109-L115)
- [backend/src/modules/upload/upload.controller.ts:35-57](file://backend/src/modules/upload/upload.controller.ts#L35-L57)
- [backend/src/common/guards/permissions.guard.ts:24-44](file://backend/src/common/guards/permissions.guard.ts#L24-L44)
- [backend/src/app.module.ts:19-22](file://backend/src/app.module.ts#L19-L22)

## 结论
该文件上传模块提供了基础而完整的上传、存储、查询与删除能力，结合权限守卫与静态资源服务，能够满足一般后台管理系统的文件管理需求。对于更高级的功能（如进度监控、断点续传、图片处理、云存储），可在现有架构基础上扩展：引入前端进度上报与后端会话记录、图片处理库与缩略图生成、以及可插拔的存储适配器。

[本节为总结，无需具体文件分析]

## 附录

### API 定义概览
- 单文件上传
  - 方法：POST
  - 路径：/upload/single
  - 权限：upload:create
  - 参数：multipart/form-data，字段 file
  - 响应：FileRecord
- 批量上传
  - 方法：POST
  - 路径：/upload/multiple
  - 权限：upload:create
  - 参数：multipart/form-data，字段 files（最多 10 个）
  - 响应：FileRecord[]
- 获取文件列表
  - 方法：GET
  - 路径：/upload
  - 权限：upload:read
  - 查询参数：page、pageSize
  - 响应：分页结构（list、total、page、pageSize、totalPages）
- 删除文件记录
  - 方法：DELETE
  - 路径：/upload/:id
  - 权限：upload:delete
  - 响应：{ id: number }

**章节来源**
- [backend/src/modules/upload/upload.controller.ts:65-132](file://backend/src/modules/upload/upload.controller.ts#L65-L132)
- [frontend/src/api/upload.ts:4-36](file://frontend/src/api/upload.ts#L4-L36)

### 文件类型与大小限制
- 允许的 MIME 类型：image/jpeg、image/png、image/gif、image/webp、image/svg+xml、application/pdf、application/msword、application/vnd.openxmlformats-officedocument.wordprocessingml.document、application/vnd.ms-excel、application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
- 默认大小限制：10MB（可通过环境变量 UPLOAD_MAX_SIZE 覆盖）
- 存储目录：./uploads（可通过环境变量 UPLOAD_DIR 覆盖）

**章节来源**
- [backend/src/modules/upload/upload.controller.ts:35-57](file://backend/src/modules/upload/upload.controller.ts#L35-L57)
- [backend/src/modules/upload/upload.controller.ts:79](file://backend/src/modules/upload/upload.controller.ts#L79)
- [backend/src/modules/upload/upload.controller.ts:24](file://backend/src/modules/upload/upload.controller.ts#L24)

### 存储路径与访问
- 本地存储：文件写入 UPLOAD_DIR 目录（默认 ./uploads）
- 静态访问：/uploads 前缀映射至 uploads 目录
- URL 组成：协议 + 主机 + /uploads + /唯一文件名

**章节来源**
- [backend/src/app.module.ts:19-22](file://backend/src/app.module.ts#L19-L22)
- [backend/src/modules/upload/upload.service.ts:17-18](file://backend/src/modules/upload/upload.service.ts#L17-L18)