import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";
import { message } from "antd";
import type { ApiResponse } from "@/types";

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<unknown>>) => {
    const { data } = response;
    if (data.code === 200) {
      return data.data as AxiosResponse<unknown>;
    }
    message.error(data.message || "请求失败");
    return Promise.reject(new Error(data.message));
  },
  (error: AxiosError<ApiResponse<null>>) => {
    if (error.response) {
      const { status, data } = error.response;
      switch (status) {
        case 401:
          message.error("登录已过期，请重新登录");
          localStorage.removeItem("token");
          localStorage.removeItem("userInfo");
          window.location.href = "/login";
          break;
        case 403:
          message.error("权限不足");
          break;
        case 404:
          message.error("请求资源不存在");
          break;
        default:
          message.error(data?.message || "服务器错误");
      }
    } else {
      message.error("网络连接失败");
    }
    return Promise.reject(error);
  },
);

export default request;
