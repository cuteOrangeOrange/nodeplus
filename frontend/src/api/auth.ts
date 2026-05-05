import request from "@/utils/request";
import type {
  LoginParams,
  RegisterParams,
  LoginResult,
  UserInfo,
} from "@/types";

export const authApi = {
  login: (params: LoginParams) =>
    request.post<LoginResult, LoginResult>("/auth/login", params),

  register: (params: RegisterParams) =>
    request.post<
      { id: number; username: string },
      { id: number; username: string }
    >("/auth/register", params),

  getProfile: () => request.get<UserInfo, UserInfo>("/auth/profile"),
};
