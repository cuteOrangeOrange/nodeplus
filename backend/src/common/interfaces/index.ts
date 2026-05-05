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

export interface PaginationQuery {
  page?: number;
  pageSize?: number;
}

export interface JwtPayload {
  sub: number;
  username: string;
  roleId: number;
}

export interface RequestUser {
  id: number;
  username: string;
  roleId: number;
}
