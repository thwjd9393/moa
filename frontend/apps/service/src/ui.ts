import { createElement } from "react";
import { createUI } from "../../../packages/ui";

export const { Button, Badge, DataTable, ProgressBar, BarChart } = createUI(createElement);
export type {
  ButtonProps, BadgeProps, Column, DataTableProps, ProgressBarProps, BarChartProps,
} from "../../../packages/ui";
