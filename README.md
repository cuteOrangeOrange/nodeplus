# 企业级电商后台管理系统

## 技术栈

### 前端

- React 18 + TypeScript
- Ant Design 5 + Ant Design Pro Components
- Axios (请求拦截/响应拦截)
- ECharts (数据可视化)
- Zustand (状态管理)
- React Router 6 (路由守卫)
- Vite 5 (构建工具)

### 后端

- NestJS 10 + TypeScript
- Prisma ORM + PostgreSQL
- JWT 认证 (Passport.js)
- Swagger 自动文档
- class-validator 参数校验
- 统一异常处理 + 全局响应拦截

## 功能模块

| 模块     | 功能                                                        |
| -------- | ----------------------------------------------------------- |
| 数据看板 | 概览统计、销售趋势图、订单状态分布、热销商品排行、最近订单  |
| 商品管理 | 商品 CRUD、分类管理、上下架、图片管理                       |
| 订单管理 | 订单列表、详情查看、状态流转（待支付→已支付→已发货→已完成） |
| 用户管理 | 用户 CRUD、状态启用/禁用、角色分配                          |
| 角色管理 | 角色 CRUD、权限树分配                                       |
| 权限管理 | 权限树 CRUD、支持菜单/按钮/接口三种类型                     |
| 文件上传 | 单文件/批量上传、文件列表管理                               |

## 快速启动

### 方式一：Docker 一键启动（推荐）

```bash
# 克隆项目后在根目录执行
docker-compose up -d

# 等待服务启动完成后访问：
# 前端: http://localhost:8080
# 后端 API: http://localhost:3000/api
# Swagger 文档: http://localhost:3000/api/docs
```

### 方式二：本地开发启动

#### 前置条件

- Node.js >= 18
- PostgreSQL >= 14
- npm 或 yarn

#### 1. 启动数据库

确保 PostgreSQL 运行中，创建数据库：

```sql
CREATE DATABASE ecommerce_admin;
```

#### 2. 启动后端

```bash
cd backend

# 复制环境变量
cp .env.example .env
# 修改 .env 中的 DATABASE_URL 为你的数据库连接

# 安装依赖
npm install

# 生成 Prisma 客户端
npx prisma generate

# 执行数据库迁移
npx prisma migrate dev --name init

# 初始化种子数据
npm run prisma:seed

# 启动开发服务
npm run start:dev
```

后端将在 http://localhost:3000 启动
Swagger 文档: http://localhost:3000/api/docs

#### 3. 启动前端

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务
npm run dev
```

前端将在 http://localhost:5173 启动（已配置 API 代理到后端）

### 默认管理员账号

- 用户名: `admin`
- 密码: `admin123`

## 项目结构

```
node-plus/
├── docker-compose.yml          # Docker 编排配置
├── README.md                   # 项目说明
├── backend/                    # 后端项目
│   ├── prisma/
│   │   ├── schema.prisma       # 数据库模型定义
│   │   └── seed.ts             # 种子数据
│   ├── src/
│   │   ├── main.ts             # 应用入口
│   │   ├── app.module.ts       # 根模块
│   │   ├── common/             # 公共模块
│   │   │   ├── decorators/     # 自定义装饰器 (Public, RequirePermissions, CurrentUser)
│   │   │   ├── filters/        # 全局异常过滤器
│   │   │   ├── guards/         # 权限守卫
│   │   │   ├── interceptors/   # 响应拦截器
│   │   │   ├── dto/            # 通用 DTO (分页)
│   │   │   └── interfaces/     # TypeScript 接口定义
│   │   └── modules/
│   │       ├── auth/           # JWT 认证模块
│   │       ├── user/           # 用户管理
│   │       ├── role/           # 角色管理
│   │       ├── permission/     # 权限管理
│   │       ├── product/        # 商品管理
│   │       ├── order/          # 订单管理
│   │       ├── upload/         # 文件上传
│   │       └── dashboard/      # 数据统计
│   ├── package.json
│   ├── tsconfig.json
│   ├── nest-cli.json
│   ├── Dockerfile
│   └── .env.example
├── frontend/                   # 前端项目
│   ├── src/
│   │   ├── main.tsx            # 应用入口
│   │   ├── api/                # API 请求模块
│   │   ├── components/         # 公共组件 (AuthGuard, PermissionButton)
│   │   ├── hooks/              # 自定义 Hooks
│   │   ├── pages/              # 页面组件
│   │   │   ├── login/          # 登录页
│   │   │   ├── layout/         # 主布局
│   │   │   ├── dashboard/      # 数据看板 (ECharts)
│   │   │   ├── product/        # 商品管理
│   │   │   ├── order/          # 订单管理
│   │   │   ├── user/           # 用户管理
│   │   │   ├── role/           # 角色管理
│   │   │   └── permission/     # 权限管理
│   │   ├── router/             # 路由配置 (含路由守卫)
│   │   ├── store/              # Zustand 状态管理
│   │   ├── types/              # TypeScript 类型定义
│   │   └── utils/              # 工具函数 (Axios 请求封装)
│   ├── package.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   └── nginx.conf
```

## 数据库表结构

| 表名             | 说明               | 核心字段                                                                |
| ---------------- | ------------------ | ----------------------------------------------------------------------- |
| users            | 用户表             | id, username, email, password, nickname, avatar, phone, status, role_id |
| roles            | 角色表             | id, name, code, description, status                                     |
| permissions      | 权限表             | id, name, code, type(MENU/BUTTON/API), parent_id, path, icon, sort      |
| role_permissions | 角色权限关联表     | role_id, permission_id                                                  |
| categories       | 商品分类表         | id, name, parent_id, sort, status                                       |
| products         | 商品表             | id, name, description, price, stock, category_id, images, status, sales |
| orders           | 订单表             | id, order_no, user_id, total_amount, status, address, remark            |
| order_items      | 订单明细表         | id, order_id, product_id, quantity, price                               |
| file_records     | 文件记录表         | id, filename, original_name, mimetype, size, url                        |
| promotions       | 促销活动表（预留） | id, name, type, rules, start_time, end_time                             |
| payment_records  | 支付记录表（预留） | id, order_no, payment_no, amount, method, status                        |

## RBAC 权限设计

### 权限类型

- **MENU**: 菜单级别，控制侧边栏显示
- **BUTTON**: 按钮级别，控制页面操作按钮显示/隐藏
- **API**: 接口级别，控制后端接口访问

### 权限编码规范

格式: `模块:操作`，例如：

- `product:read` - 查看商品
- `product:create` - 创建商品
- `order:update` - 更新订单
- `user:delete` - 删除用户

### 预置角色

- **超级管理员 (admin)**: 拥有全部权限
- **普通用户 (user)**: 仅查看权限

## API 规范

- 基础路径: `/api`
- 认证方式: Bearer Token (JWT)
- 响应格式:

```json
{
  "code": 200,
  "message": "success",
  "data": {},
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

- 分页响应:

```json
{
  "code": 200,
  "data": {
    "list": [],
    "total": 100,
    "page": 1,
    "pageSize": 10,
    "totalPages": 10
  }
}
```

## 扩展接口

项目预留了促销活动和支付对接的扩展接口：

- `promotions` 表已建好模型，支持 DISCOUNT/COUPON/FLASH_SALE 类型
- `payment_records` 表已建好模型，支持 ALIPAY/WECHAT/STRIPE 支付方式

扩展时只需新增对应的 NestJS Module 即可。
