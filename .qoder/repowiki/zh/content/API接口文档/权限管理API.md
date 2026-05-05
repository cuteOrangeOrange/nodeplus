# 权限管理API

<cite>
**本文引用的文件**
- [backend/src/modules/permission/permission.controller.ts](file://backend/src/modules/permission/permission.controller.ts)
- [backend/src/modules/permission/permission.service.ts](file://backend/src/modules/permission/permission.service.ts)
- [backend/src/modules/permission/dto/permission.dto.ts](file://backend/src/modules/permission/dto/permission.dto.ts)
- [backend/src/modules/permission/permission.module.ts](file://backend/src/modules/permission/permission.module.ts)
- [backend/src/common/guards/permissions.guard.ts](file://backend/src/common/guards/permissions.guard.ts)
- [backend/src/common/decorators/permissions.decorator.ts](file://backend/src/common/decorators/permissions.decorator.ts)
- [backend/src/common/interfaces/index.ts](file://backend/src/common/interfaces/index.ts)
- [backend/src/modules/role/role.controller.ts](file://backend/src/modules/role/role.controller.ts)
- [backend/src/modules/role/role.service.ts](file://backend/src/modules/role/role.service.ts)
- [backend/src/modules/user/user.controller.ts](file://backend/src/modules/user/user.controller.ts)
- [backend/prisma/schema.prisma](file://backend/prisma/schema.prisma)
- [frontend/src/api/permission.ts](file://frontend/src/api/permission.ts)
- [frontend/src/pages/permission/PermissionPage.tsx](file://frontend/src/pages/permission/PermissionPage.tsx)
- [frontend/src/components/PermissionButton.tsx](file://frontend/src/components/PermissionButton.tsx)
- [frontend/src/router/index.tsx](file://frontend/src/router/index.tsx)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本文件为权限管理模块的完整API文档，覆盖以下内容：
- 权限树结构查询与层级关系
- 权限的创建、读取、更新、删除（CRUD）
- 菜单权限、按钮权限、接口权限（API）三类权限类型
- 基于角色的权限分配与继承
- 动态权限验证与权限不足拦截
- 前端权限按钮组件与页面集成
- 权限变更后的实时生效与冲突处理

## 项目结构
后端采用NestJS + Prisma架构，权限管理涉及以下关键模块与文件：
- 权限模块：控制器、服务、DTO、模块
- 角色模块：控制器、服务（负责角色与权限的绑定）
- 用户模块：控制器（用户与角色关联）
- 守卫：权限守卫用于动态校验用户是否具备所需权限
- 前端：权限API封装、权限页面、权限按钮组件

```mermaid
graph TB
subgraph "后端"
PC["PermissionController<br/>权限控制器"]
PS["PermissionService<br/>权限服务"]
PD["Create/Update DTO<br/>权限DTO"]
PM["PermissionModule<br/>权限模块"]
RC["RoleController<br/>角色控制器"]
RS["RoleService<br/>角色服务"]
UC["UserController<br/>用户控制器"]
PG["PermissionsGuard<br/>权限守卫"]
DEC["RequirePermissions<br/>权限装饰器"]
IF["RequestUser/JwtPayload 接口"]
PRISMA["Prisma Schema<br/>权限/角色/用户模型"]
end
subgraph "前端"
FE_API["permission.ts<br/>权限API封装"]
FE_PAGE["PermissionPage.tsx<br/>权限管理页面"]
FE_BTN["PermissionButton.tsx<br/>权限按钮组件"]
ROUTER["router/index.tsx<br/>路由配置"]
end
PC --> PS
PS --> PRISMA
RC --> RS
RS --> PRISMA
UC --> PRISMA
PG --> PRISMA
DEC --> PG
PC --> DEC
RC --> DEC
UC --> DEC
FE_API --> FE_PAGE
FE_BTN --> FE_PAGE
ROUTER --> FE_PAGE
```

图表来源
- [backend/src/modules/permission/permission.controller.ts:1-48](file://backend/src/modules/permission/permission.controller.ts#L1-L48)
- [backend/src/modules/permission/permission.service.ts:1-105](file://backend/src/modules/permission/permission.service.ts#L1-L105)
- [backend/src/modules/permission/dto/permission.dto.ts:1-49](file://backend/src/modules/permission/dto/permission.dto.ts#L1-L49)
- [backend/src/modules/permission/permission.module.ts:1-11](file://backend/src/modules/permission/permission.module.ts#L1-L11)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/src/common/interfaces/index.ts:1-32](file://backend/src/common/interfaces/index.ts#L1-L32)
- [backend/src/modules/role/role.controller.ts:1-58](file://backend/src/modules/role/role.controller.ts#L1-L58)
- [backend/src/modules/role/role.service.ts:1-120](file://backend/src/modules/role/role.service.ts#L1-L120)
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)
- [backend/prisma/schema.prisma:44-77](file://backend/prisma/schema.prisma#L44-L77)
- [frontend/src/api/permission.ts:1-23](file://frontend/src/api/permission.ts#L1-L23)
- [frontend/src/pages/permission/PermissionPage.tsx:1-230](file://frontend/src/pages/permission/PermissionPage.tsx#L1-L230)
- [frontend/src/components/PermissionButton.tsx:1-23](file://frontend/src/components/PermissionButton.tsx#L1-L23)
- [frontend/src/router/index.tsx:1-110](file://frontend/src/router/index.tsx#L1-L110)

章节来源
- [backend/src/modules/permission/permission.controller.ts:1-48](file://backend/src/modules/permission/permission.controller.ts#L1-L48)
- [backend/src/modules/permission/permission.service.ts:1-105](file://backend/src/modules/permission/permission.service.ts#L1-L105)
- [backend/src/modules/permission/dto/permission.dto.ts:1-49](file://backend/src/modules/permission/dto/permission.dto.ts#L1-L49)
- [backend/src/modules/permission/permission.module.ts:1-11](file://backend/src/modules/permission/permission.module.ts#L1-L11)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/src/common/interfaces/index.ts:1-32](file://backend/src/common/interfaces/index.ts#L1-L32)
- [backend/src/modules/role/role.controller.ts:1-58](file://backend/src/modules/role/role.controller.ts#L1-L58)
- [backend/src/modules/role/role.service.ts:1-120](file://backend/src/modules/role/role.service.ts#L1-L120)
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)
- [backend/prisma/schema.prisma:44-77](file://backend/prisma/schema.prisma#L44-L77)
- [frontend/src/api/permission.ts:1-23](file://frontend/src/api/permission.ts#L1-L23)
- [frontend/src/pages/permission/PermissionPage.tsx:1-230](file://frontend/src/pages/permission/PermissionPage.tsx#L1-L230)
- [frontend/src/components/PermissionButton.tsx:1-23](file://frontend/src/components/PermissionButton.tsx#L1-L23)
- [frontend/src/router/index.tsx:1-110](file://frontend/src/router/index.tsx#L1-L110)

## 核心组件
- 权限控制器：提供权限树查询、权限详情、创建、更新、删除接口，并使用权限装饰器标注所需权限码。
- 权限服务：实现权限树构建、权限CRUD逻辑、父子关系约束检查。
- 角色服务：支持在创建/更新角色时批量绑定权限，实现角色到权限的多对多映射。
- 权限守卫：在请求进入业务方法前，从当前用户的角色关联权限中校验是否满足所需权限集合。
- 前端权限API与页面：封装权限树获取、权限增删改；页面展示权限树并支持编辑、删除；权限按钮组件根据用户权限显示/隐藏UI元素。

章节来源
- [backend/src/modules/permission/permission.controller.ts:1-48](file://backend/src/modules/permission/permission.controller.ts#L1-L48)
- [backend/src/modules/permission/permission.service.ts:1-105](file://backend/src/modules/permission/permission.service.ts#L1-L105)
- [backend/src/modules/role/role.service.ts:1-120](file://backend/src/modules/role/role.service.ts#L1-L120)
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [frontend/src/api/permission.ts:1-23](file://frontend/src/api/permission.ts#L1-L23)
- [frontend/src/pages/permission/PermissionPage.tsx:1-230](file://frontend/src/pages/permission/PermissionPage.tsx#L1-L230)
- [frontend/src/components/PermissionButton.tsx:1-23](file://frontend/src/components/PermissionButton.tsx#L1-L23)

## 架构总览
权限系统围绕“用户—角色—权限”三层关系展开，权限类型分为菜单、按钮、接口三类。权限树通过parentId形成层级结构，权限守卫基于用户角色所拥有的权限编码集合进行动态校验。

```mermaid
classDiagram
class User {
+int id
+string username
+int roleId
}
class Role {
+int id
+string name
+string code
}
class Permission {
+int id
+string name
+string code
+PermissionType type
+int? parentId
+int sort
}
class RolePermission {
+int roleId
+int permissionId
}
User --> Role : "拥有"
Role ||--o{ RolePermission : "绑定"
Permission ||--o{ RolePermission : "被绑定"
Permission o--|o Permission : "父子层级(parentId)"
```

图表来源
- [backend/prisma/schema.prisma:12-77](file://backend/prisma/schema.prisma#L12-L77)

章节来源
- [backend/prisma/schema.prisma:44-77](file://backend/prisma/schema.prisma#L44-L77)

## 详细组件分析

### 权限树结构查询与层级关系
- 后端通过权限服务将扁平的权限列表转换为树形结构，根节点为parentId为空的权限，子节点通过parentId关联。
- 查询接口返回按sort升序、创建时间升序排列的权限树，确保稳定展示顺序。
- 前端权限页面调用权限树接口，渲染树形表格并支持展开/折叠。

```mermaid
sequenceDiagram
participant FE as "前端页面"
participant API as "权限API"
participant PC as "PermissionController"
participant PS as "PermissionService"
FE->>API : "GET /permissions"
API->>PC : "转发请求"
PC->>PS : "findAll()"
PS->>PS : "查询所有权限并排序"
PS->>PS : "buildTree() 构建树结构"
PS-->>PC : "返回权限树"
PC-->>API : "返回权限树"
API-->>FE : "返回权限树"
```

图表来源
- [frontend/src/api/permission.ts:9-9](file://frontend/src/api/permission.ts#L9-L9)
- [backend/src/modules/permission/permission.controller.ts:20-25](file://backend/src/modules/permission/permission.controller.ts#L20-L25)
- [backend/src/modules/permission/permission.service.ts:35-40](file://backend/src/modules/permission/permission.service.ts#L35-L40)

章节来源
- [backend/src/modules/permission/permission.controller.ts:20-25](file://backend/src/modules/permission/permission.controller.ts#L20-L25)
- [backend/src/modules/permission/permission.service.ts:35-40](file://backend/src/modules/permission/permission.service.ts#L35-L40)
- [frontend/src/api/permission.ts:9-9](file://frontend/src/api/permission.ts#L9-L9)
- [frontend/src/pages/permission/PermissionPage.tsx:39-51](file://frontend/src/pages/permission/PermissionPage.tsx#L39-L51)

### 权限CRUD操作
- 创建权限：校验权限编码唯一性，支持设置名称、编码、类型、父级ID、路由路径、图标、排序等字段。
- 更新权限：支持部分字段更新，避免覆盖未修改字段。
- 删除权限：若存在子权限则禁止删除；同时清理角色权限关联，保证数据一致性。
- 详情查询：返回权限及其子节点信息。

```mermaid
flowchart TD
Start(["开始"]) --> Create["创建权限"]
Create --> CheckCode["校验权限编码唯一"]
CheckCode --> |重复| Conflict["抛出冲突异常"]
CheckCode --> |不重复| Save["保存权限记录"]
Save --> End(["结束"])
Start2(["开始"]) --> Update["更新权限"]
Update --> Partial["部分字段更新"]
Partial --> End2(["结束"])
Start3(["开始"]) --> Remove["删除权限"]
Remove --> HasChildren{"是否存在子权限?"}
HasChildren --> |是| Conflict2["抛出冲突异常"]
HasChildren --> |否| CleanRP["清理角色权限关联"]
CleanRP --> DelPerm["删除权限记录"]
DelPerm --> End3(["结束"])
```

图表来源
- [backend/src/modules/permission/permission.service.ts:14-33](file://backend/src/modules/permission/permission.service.ts#L14-L33)
- [backend/src/modules/permission/permission.service.ts:53-67](file://backend/src/modules/permission/permission.service.ts#L53-L67)
- [backend/src/modules/permission/permission.service.ts:69-78](file://backend/src/modules/permission/permission.service.ts#L69-L78)

章节来源
- [backend/src/modules/permission/permission.controller.ts:13-46](file://backend/src/modules/permission/permission.controller.ts#L13-L46)
- [backend/src/modules/permission/permission.service.ts:14-78](file://backend/src/modules/permission/permission.service.ts#L14-L78)
- [backend/src/modules/permission/dto/permission.dto.ts:6-49](file://backend/src/modules/permission/dto/permission.dto.ts#L6-L49)

### 权限类型与数据模型
- 权限类型枚举包括：菜单、按钮、接口（API）。类型决定权限在前端的呈现方式与后端的校验粒度。
- 数据模型中，权限通过parentId建立父子关系，支持多级树形结构；排序字段用于控制展示顺序。

```mermaid
erDiagram
USER {
int id PK
string username
int role_id FK
}
ROLE {
int id PK
string name
string code
}
PERMISSION {
int id PK
string name
string code UK
enum type
int parent_id
int sort
}
ROLE_PERMISSION {
int role_id PK,FK
int permission_id PK,FK
}
USER }o--|| ROLE : "属于"
ROLE ||--o{ ROLE_PERMISSION : "绑定"
PERMISSION ||--o{ ROLE_PERMISSION : "被绑定"
PERMISSION o--|o PERMISSION : "父子层级"
```

图表来源
- [backend/prisma/schema.prisma:44-77](file://backend/prisma/schema.prisma#L44-L77)

章节来源
- [backend/prisma/schema.prisma:73-77](file://backend/prisma/schema.prisma#L73-L77)

### 权限分配：角色与用户
- 角色到权限：创建/更新角色时可传入权限ID数组，服务会先清空旧绑定再批量写入新绑定，实现精确替换。
- 用户到角色：用户模型包含roleId外键，用户登录后携带roleId，权限守卫据此加载其角色的权限集合。
- 权限继承：当前实现为“角色直接授权”，即用户最终权限集合等于其角色授予的权限集合。如需更复杂的继承策略（如多层角色链），可在守卫中扩展。

```mermaid
sequenceDiagram
participant Admin as "管理员"
participant RC as "RoleController"
participant RS as "RoleService"
participant DB as "数据库"
Admin->>RC : "POST /roles (含permissionIds)"
RC->>RS : "create(dto)"
RS->>DB : "创建角色"
RS->>DB : "批量插入角色-权限关联"
DB-->>RS : "返回角色"
RS-->>RC : "返回角色"
RC-->>Admin : "返回角色"
```

图表来源
- [backend/src/modules/role/role.controller.ts:23-28](file://backend/src/modules/role/role.controller.ts#L23-L28)
- [backend/src/modules/role/role.service.ts:11-37](file://backend/src/modules/role/role.service.ts#L11-L37)

章节来源
- [backend/src/modules/role/role.controller.ts:1-58](file://backend/src/modules/role/role.controller.ts#L1-L58)
- [backend/src/modules/role/role.service.ts:11-37](file://backend/src/modules/role/role.service.ts#L11-L37)
- [backend/src/modules/user/user.controller.ts:1-69](file://backend/src/modules/user/user.controller.ts#L1-L69)

### 动态权限验证与拦截
- 权限装饰器：通过RequirePermissions在控制器方法上声明所需权限码数组。
- 权限守卫：在请求进入业务方法前，从请求上下文中获取用户信息，查询该用户角色所拥有的权限编码集合，判断是否满足所有必需权限。
- 未认证与权限不足：分别抛出未认证与权限不足异常，由全局过滤器统一处理。

```mermaid
sequenceDiagram
participant Client as "客户端"
participant Guard as "PermissionsGuard"
participant Reflect as "Reflector"
participant DB as "数据库"
Client->>Guard : "访问受控接口"
Guard->>Reflect : "读取方法/类上的权限元数据"
Reflect-->>Guard : "返回所需权限码数组"
Guard->>DB : "查询用户角色的权限集合"
DB-->>Guard : "返回权限码集合"
Guard->>Guard : "校验是否包含所有必需权限"
alt 不满足
Guard-->>Client : "拒绝访问(权限不足)"
else 满足
Guard-->>Client : "放行"
end
```

图表来源
- [backend/src/common/guards/permissions.guard.ts:14-44](file://backend/src/common/guards/permissions.guard.ts#L14-L44)
- [backend/src/common/decorators/permissions.decorator.ts:4-5](file://backend/src/common/decorators/permissions.decorator.ts#L4-L5)
- [backend/src/common/interfaces/index.ts:27-31](file://backend/src/common/interfaces/index.ts#L27-L31)

章节来源
- [backend/src/common/guards/permissions.guard.ts:1-46](file://backend/src/common/guards/permissions.guard.ts#L1-L46)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [backend/src/common/interfaces/index.ts:21-31](file://backend/src/common/interfaces/index.ts#L21-L31)

### 前端集成与实时生效
- 权限API封装：提供树查询、详情、创建、更新、删除接口，供页面调用。
- 权限页面：拉取权限树并以表格形式展示，支持新增、编辑、删除；父级选择器基于权限树扁平化生成。
- 权限按钮组件：根据用户权限显示/隐藏按钮，避免用户看到无权限的操作入口。
- 实时生效：权限变更后，前端重新拉取权限树并刷新页面组件，按钮组件即时根据最新权限集合判断显示。

```mermaid
sequenceDiagram
participant Page as "权限页面"
participant API as "权限API"
participant Ctrl as "PermissionController"
participant Svc as "PermissionService"
Page->>API : "GET /permissions"
API->>Ctrl : "转发请求"
Ctrl->>Svc : "findAll()"
Svc-->>Ctrl : "返回权限树"
Ctrl-->>API : "返回权限树"
API-->>Page : "更新表格数据"
Page->>API : "POST/PUT/DELETE"
API->>Ctrl : "转发请求"
Ctrl-->>Page : "返回结果并提示"
```

图表来源
- [frontend/src/pages/permission/PermissionPage.tsx:39-104](file://frontend/src/pages/permission/PermissionPage.tsx#L39-L104)
- [frontend/src/api/permission.ts:9-22](file://frontend/src/api/permission.ts#L9-L22)
- [backend/src/modules/permission/permission.controller.ts:13-46](file://backend/src/modules/permission/permission.controller.ts#L13-L46)
- [backend/src/modules/permission/permission.service.ts:35-78](file://backend/src/modules/permission/permission.service.ts#L35-L78)

章节来源
- [frontend/src/api/permission.ts:1-23](file://frontend/src/api/permission.ts#L1-L23)
- [frontend/src/pages/permission/PermissionPage.tsx:1-230](file://frontend/src/pages/permission/PermissionPage.tsx#L1-L230)
- [frontend/src/components/PermissionButton.tsx:1-23](file://frontend/src/components/PermissionButton.tsx#L1-L23)

## 依赖分析
- 控制器依赖服务：权限控制器依赖权限服务执行业务逻辑；角色控制器依赖角色服务。
- 服务依赖Prisma：权限服务与角色服务均通过Prisma访问数据库，权限服务负责树构建，角色服务负责角色-权限关联。
- 守卫依赖反射与Prisma：权限守卫通过反射读取权限元数据，并查询用户角色的权限集合。
- 前端依赖后端API：权限页面与按钮组件通过封装好的API与后端交互。

```mermaid
graph LR
PC["PermissionController"] --> PS["PermissionService"]
RC["RoleController"] --> RS["RoleService"]
PS --> PRISMA["PrismaService"]
RS --> PRISMA
PG["PermissionsGuard"] --> PRISMA
DEC["RequirePermissions"] --> PG
FE_PAGE["PermissionPage"] --> FE_API["permission.ts"]
FE_BTN["PermissionButton"] --> FE_PAGE
```

图表来源
- [backend/src/modules/permission/permission.controller.ts:1-11](file://backend/src/modules/permission/permission.controller.ts#L1-L11)
- [backend/src/modules/permission/permission.service.ts:1-12](file://backend/src/modules/permission/permission.service.ts#L1-L12)
- [backend/src/modules/role/role.controller.ts:1-14](file://backend/src/modules/role/role.controller.ts#L1-L14)
- [backend/src/modules/role/role.service.ts:1-9](file://backend/src/modules/role/role.service.ts#L1-L9)
- [backend/src/common/guards/permissions.guard.ts:1-12](file://backend/src/common/guards/permissions.guard.ts#L1-L12)
- [backend/src/common/decorators/permissions.decorator.ts:1-6](file://backend/src/common/decorators/permissions.decorator.ts#L1-L6)
- [frontend/src/api/permission.ts:1-23](file://frontend/src/api/permission.ts#L1-L23)
- [frontend/src/pages/permission/PermissionPage.tsx:1-230](file://frontend/src/pages/permission/PermissionPage.tsx#L1-L230)
- [frontend/src/components/PermissionButton.tsx:1-23](file://frontend/src/components/PermissionButton.tsx#L1-L23)

章节来源
- [backend/src/modules/permission/permission.controller.ts:1-11](file://backend/src/modules/permission/permission.controller.ts#L1-L11)
- [backend/src/modules/role/role.controller.ts:1-14](file://backend/src/modules/role/role.controller.ts#L1-L14)
- [backend/src/common/guards/permissions.guard.ts:1-12](file://backend/src/common/guards/permissions.guard.ts#L1-L12)
- [frontend/src/api/permission.ts:1-23](file://frontend/src/api/permission.ts#L1-L23)

## 性能考虑
- 权限树构建：服务端一次性查询所有权限并使用哈希表+两遍扫描构建树，时间复杂度O(n)，空间复杂度O(n)。
- 权限查询：权限守卫每次请求都会查询角色权限集合，建议在应用层引入权限缓存（如Redis）存储用户权限码集合，降低数据库压力并提升响应速度。
- 分页与排序：权限列表查询已按sort与创建时间排序，建议在前端分页或后端分页接口中保持一致的排序策略，避免重复计算。
- 并发与事务：角色权限批量写入使用createMany，注意数据库事务与并发写入的隔离级别，避免脏写。

## 故障排除指南
- 权限编码冲突：创建权限时若编码已存在，抛出冲突异常。解决：更换唯一编码或删除重复项后再试。
- 存在子权限不可删除：删除权限前必须先删除子权限，否则抛出冲突异常。解决：先删除子权限，再删除父权限。
- 角色仍有用户不可删除：删除角色前需清理用户，否则抛出冲突异常。解决：迁移或移除用户后再删除角色。
- 权限不足：权限守卫校验失败时抛出权限不足异常。解决：为角色添加缺失的权限码或调整所需权限。
- 未认证用户：请求未携带有效用户信息时抛出未认证异常。解决：完成登录流程并正确传递令牌。

章节来源
- [backend/src/modules/permission/permission.service.ts:18-20](file://backend/src/modules/permission/permission.service.ts#L18-L20)
- [backend/src/modules/permission/permission.service.ts:71-74](file://backend/src/modules/permission/permission.service.ts#L71-L74)
- [backend/src/modules/role/role.service.ts:111-114](file://backend/src/modules/role/role.service.ts#L111-L114)
- [backend/src/common/guards/permissions.guard.ts:27-41](file://backend/src/common/guards/permissions.guard.ts#L27-L41)

## 结论
本权限管理模块提供了完整的权限树查询、CRUD与角色绑定能力，结合权限守卫实现了动态权限验证。前端通过API与组件实现权限的可视化与按钮级控制。建议在生产环境中引入权限缓存与更细粒度的数据权限策略，以进一步提升性能与安全性。

## 附录

### API定义与示例路径
- 获取权限树
  - 方法：GET
  - 路径：/permissions
  - 权限：permission:read
  - 示例路径：[backend/src/modules/permission/permission.controller.ts:20-25](file://backend/src/modules/permission/permission.controller.ts#L20-L25)
- 获取权限详情
  - 方法：GET
  - 路径：/permissions/:id
  - 权限：permission:read
  - 示例路径：[backend/src/modules/permission/permission.controller.ts:27-32](file://backend/src/modules/permission/permission.controller.ts#L27-L32)
- 创建权限
  - 方法：POST
  - 路径：/permissions
  - 权限：permission:create
  - 请求体：CreatePermissionDto
  - 示例路径：[backend/src/modules/permission/permission.controller.ts:13-18](file://backend/src/modules/permission/permission.controller.ts#L13-L18)，[backend/src/modules/permission/dto/permission.dto.ts:6-49](file://backend/src/modules/permission/dto/permission.dto.ts#L6-L49)
- 更新权限
  - 方法：PUT
  - 路径：/permissions/:id
  - 权限：permission:update
  - 请求体：UpdatePermissionDto
  - 示例路径：[backend/src/modules/permission/permission.controller.ts:34-39](file://backend/src/modules/permission/permission.controller.ts#L34-L39)，[backend/src/modules/permission/dto/permission.dto.ts:48-49](file://backend/src/modules/permission/dto/permission.dto.ts#L48-L49)
- 删除权限
  - 方法：DELETE
  - 路径：/permissions/:id
  - 权限：permission:delete
  - 示例路径：[backend/src/modules/permission/permission.controller.ts:41-46](file://backend/src/modules/permission/permission.controller.ts#L41-L46)

### 权限类型说明
- 菜单：用于前端导航与页面级权限控制
- 按钮：用于按钮级权限控制
- 接口：用于后端接口级权限控制

章节来源
- [backend/prisma/schema.prisma:73-77](file://backend/prisma/schema.prisma#L73-L77)
- [frontend/src/pages/permission/PermissionPage.tsx:26-30](file://frontend/src/pages/permission/PermissionPage.tsx#L26-L30)