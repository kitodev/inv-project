import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  ResponsiveContainer,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ChartProps {
  title: string;
  data: Record<string, number | string>[];
  dataKey: string;
  label: string;
  colorVar: string;
}

function AreaChartCard({ title, data, dataKey, label, colorVar }: ChartProps) {
  const config = {
    [dataKey]: { label, color: colorVar },
  } satisfies ChartConfig;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {data && data.length > 0 ? (
          <ChartContainer config={config}>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data} margin={{ left: 12, right: 12 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <ChartTooltip
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Area
                  dataKey={dataKey}
                  type="monotone"
                  fill={colorVar}
                  stroke={colorVar}
                  fillOpacity={0.35}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        ) : (
          <div className="flex min-h-[75px] items-center justify-center text-muted-foreground">
            No data available for this chart.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function MonthlyConversionsChart({
  data,
}: {
  data: { month: string; converted: number }[];
}) {
  return (
    <AreaChartCard
      title="Monthly Conversions"
      data={data}
      dataKey="converted"
      label="Converted"
      colorVar="var(--chart-1)"
    />
  );
}

export function MonthlyEarningsChart({
  data,
}: {
  data: { month: string; earnings: number }[];
}) {
  return (
    <AreaChartCard
      title="Monthly Earnings"
      data={data}
      dataKey="earnings"
      label="Earnings"
      colorVar="var(--chart-2)"
    />
  );
}
