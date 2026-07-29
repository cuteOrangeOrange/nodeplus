import type { ReactNode } from "react";
import { Suspense } from "react";
import { Spin } from "antd";

interface LazyLoadProps {
  children: ReactNode;
}

export const LazyLoad = ({ children }: LazyLoadProps) => (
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
