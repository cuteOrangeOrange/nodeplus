import React, { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { Spin } from "antd";
import { AuthGuard } from "@/components/AuthGuard";

const MainLayout = lazy(() => import("@/pages/layout/MainLayout"));
const LoginPage = lazy(() => import("@/pages/login/LoginPage"));
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage"));
const ProductPage = lazy(() => import("@/pages/product/ProductPage"));
const OrderPage = lazy(() => import("@/pages/order/OrderPage"));
const UserPage = lazy(() => import("@/pages/user/UserPage"));
const RolePage = lazy(() => import("@/pages/role/RolePage"));
const PermissionPage = lazy(() => import("@/pages/permission/PermissionPage"));

const LazyLoad: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense
    fallback={
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
          padding: 100,
        }}
      >
        <Spin size="large" />
      </div>
    }
  >
    {children}
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <LazyLoad>
        <LoginPage />
      </LazyLoad>
    ),
  },
  {
    path: "/",
    element: (
      <AuthGuard>
        <LazyLoad>
          <MainLayout />
        </LazyLoad>
      </AuthGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      {
        path: "dashboard",
        element: (
          <LazyLoad>
            <DashboardPage />
          </LazyLoad>
        ),
      },
      {
        path: "product",
        element: (
          <LazyLoad>
            <ProductPage />
          </LazyLoad>
        ),
      },
      {
        path: "order",
        element: (
          <LazyLoad>
            <OrderPage />
          </LazyLoad>
        ),
      },
      {
        path: "user",
        element: (
          <LazyLoad>
            <UserPage />
          </LazyLoad>
        ),
      },
      {
        path: "role",
        element: (
          <LazyLoad>
            <RolePage />
          </LazyLoad>
        ),
      },
      {
        path: "permission",
        element: (
          <LazyLoad>
            <PermissionPage />
          </LazyLoad>
        ),
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/dashboard" replace />,
  },
]);
