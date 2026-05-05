import { create } from "zustand";
import { authApi } from "@/api/auth";
import type { UserInfo, LoginParams } from "@/types";

interface AuthState {
  token: string | null;
  userInfo: UserInfo | null;
  permissions: string[];
  isAuthenticated: boolean;
  login: (params: LoginParams) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
  hasPermission: (code: string) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: localStorage.getItem("token"),
  userInfo: JSON.parse(
    localStorage.getItem("userInfo") || "null",
  ) as UserInfo | null,
  permissions: JSON.parse(
    localStorage.getItem("permissions") || "[]",
  ) as string[],
  isAuthenticated: !!localStorage.getItem("token"),

  login: async (params: LoginParams) => {
    const result = await authApi.login(params);
    localStorage.setItem("token", result.accessToken);
    localStorage.setItem("userInfo", JSON.stringify(result.userInfo));
    localStorage.setItem(
      "permissions",
      JSON.stringify(result.userInfo.permissions),
    );
    set({
      token: result.accessToken,
      userInfo: result.userInfo,
      permissions: result.userInfo.permissions,
      isAuthenticated: true,
    });
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");
    localStorage.removeItem("permissions");
    set({
      token: null,
      userInfo: null,
      permissions: [],
      isAuthenticated: false,
    });
  },

  fetchProfile: async () => {
    const userInfo = await authApi.getProfile();
    localStorage.setItem("userInfo", JSON.stringify(userInfo));
    localStorage.setItem("permissions", JSON.stringify(userInfo.permissions));
    set({
      userInfo,
      permissions: userInfo.permissions,
    });
  },

  hasPermission: (code: string) => {
    const { permissions } = get();
    return permissions.includes(code);
  },
}));
