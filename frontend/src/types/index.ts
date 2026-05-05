// ==================== 通用类型 ====================

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// ==================== 用户与认证 ====================

export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams {
  username: string;
  email: string;
  password: string;
}

export interface UserInfo {
  id: number;
  username: string;
  email: string;
  nickname: string | null;
  avatar: string | null;
  roleId: number;
  roleName: string;
  permissions: string[];
}

export interface LoginResult {
  accessToken: string;
  userInfo: UserInfo;
}

export interface User {
  id: number;
  username: string;
  email: string;
  nickname: string | null;
  avatar: string | null;
  phone: string | null;
  status: number;
  roleId: number;
  role?: { id: number; name: string; code: string };
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserParams {
  username: string;
  email: string;
  password: string;
  nickname?: string;
  phone?: string;
  roleId: number;
}

export interface UpdateUserParams extends Partial<CreateUserParams> {}

export interface QueryUserParams extends PaginationParams {
  username?: string;
  status?: number;
}

// ==================== 角色 ====================

export interface Role {
  id: number;
  name: string;
  code: string;
  description: string | null;
  status: number;
  permissions?: RolePermission[];
  _count?: { users: number };
  createdAt: string;
  updatedAt: string;
}

export interface RolePermission {
  roleId: number;
  permissionId: number;
  permission: Permission;
}

export interface CreateRoleParams {
  name: string;
  code: string;
  description?: string;
  permissionIds?: number[];
}

export interface UpdateRoleParams extends Partial<CreateRoleParams> {}

export interface QueryRoleParams extends PaginationParams {
  name?: string;
  status?: number;
}

// ==================== 权限 ====================

export type PermissionType = "MENU" | "BUTTON" | "API";

export interface Permission {
  id: number;
  name: string;
  code: string;
  type: PermissionType;
  parentId: number | null;
  path: string | null;
  icon: string | null;
  sort: number;
  status: number;
  children?: Permission[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePermissionParams {
  name: string;
  code: string;
  type: PermissionType;
  parentId?: number;
  path?: string;
  icon?: string;
  sort?: number;
}

export interface UpdatePermissionParams extends Partial<CreatePermissionParams> {}

// ==================== 商品 ====================

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  categoryId: number;
  category?: { id: number; name: string };
  images: string[];
  status: number;
  sales: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductParams {
  name: string;
  description?: string;
  price: number;
  stock: number;
  categoryId: number;
  images?: string[];
}

export interface UpdateProductParams extends Partial<CreateProductParams> {}

export interface QueryProductParams extends PaginationParams {
  name?: string;
  categoryId?: number;
  status?: number;
}

export interface Category {
  id: number;
  name: string;
  parentId: number | null;
  sort: number;
  status: number;
  children?: Category[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryParams {
  name: string;
  parentId?: number;
  sort?: number;
}

// ==================== 订单 ====================

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "SHIPPED"
  | "COMPLETED"
  | "CANCELLED";

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price: number;
  product?: { id: number; name: string; images: string[] };
}

export interface Order {
  id: number;
  orderNo: string;
  userId: number;
  user?: { id: number; username: string; nickname: string | null };
  totalAmount: number;
  status: OrderStatus;
  address: string | null;
  remark: string | null;
  items: OrderItem[];
  paidAt: string | null;
  shippedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderParams {
  userId: number;
  items: { productId: number; quantity: number; price: number }[];
  address?: string;
  remark?: string;
}

export interface QueryOrderParams extends PaginationParams {
  orderNo?: string;
  status?: OrderStatus;
  userId?: number;
}

// ==================== 文件上传 ====================

export interface FileRecord {
  id: number;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
  createdAt: string;
}

// ==================== 数据统计 ====================

export interface OverviewStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

export interface OrderStatusDistribution {
  status: OrderStatus;
  count: number;
}

export interface SalesTrendItem {
  date: string;
  amount: number;
  count: number;
}

export interface TopProduct {
  id: number;
  name: string;
  sales: number;
  revenue: number;
}

export interface RecentOrder {
  id: number;
  orderNo: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  username: string;
}

export interface DashboardData {
  overview: OverviewStats;
  orderStatusDistribution: OrderStatusDistribution[];
  salesTrend: SalesTrendItem[];
  topProducts: TopProduct[];
  recentOrders: RecentOrder[];
}
