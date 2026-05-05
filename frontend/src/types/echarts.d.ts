declare module "echarts" {
  export interface EChartsOption {
    tooltip?: Record<string, unknown>;
    legend?: Record<string, unknown>;
    xAxis?: Record<string, unknown> | Record<string, unknown>[];
    yAxis?: Record<string, unknown> | Record<string, unknown>[];
    series?: Record<string, unknown>[];
    grid?: Record<string, unknown>;
    [key: string]: unknown;
  }
}

declare module "echarts-for-react" {
  import { ComponentType } from "react";
  interface ReactEChartsProps {
    option: Record<string, unknown>;
    style?: React.CSSProperties;
    className?: string;
    theme?: string | Record<string, unknown>;
    notMerge?: boolean;
    lazyUpdate?: boolean;
    onEvents?: Record<string, (params: unknown) => void>;
  }
  const ReactECharts: ComponentType<ReactEChartsProps>;
  export default ReactECharts;
}
