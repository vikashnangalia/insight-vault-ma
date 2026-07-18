import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { Deal, TimeRange } from "@/data/deals";

interface Props {
  deals: Deal[];
  range: TimeRange;
}

const TrendChart = ({ deals, range }: Props) => {
  const data = useMemo(() => {
    const span = Math.max(1, range.maxDays - range.minDays);

    // Choose bucketing strategy from the selected timeline span
    let bucketCount: number;
    let bucketSize: number;
    let mode: "day" | "date" | "month";

    if (span <= 7) {
      bucketCount = 7;
      bucketSize = 1;
      mode = "day";
    } else if (span <= 30) {
      bucketCount = 6;
      bucketSize = 5;
      mode = "date";
    } else if (span <= 90) {
      bucketCount = 12;
      bucketSize = Math.ceil(span / 12);
      mode = "date";
    } else {
      bucketCount = Math.max(6, Math.min(12, Math.round(span / 30)));
      bucketSize = Math.ceil(span / bucketCount);
      mode = "month";
    }

    const buckets: { label: string; value: number; count: number }[] = [];

    for (let i = bucketCount - 1; i >= 0; i--) {
      const dayStart = range.minDays + i * bucketSize;
      const dayEnd = dayStart + bucketSize;

      const matching = deals.filter(
        (d) => d.daysAgo >= dayStart && d.daysAgo < dayEnd
      );
      const totalVal = matching.reduce((s, d) => s + d.dealValue, 0);

      const date = new Date();
      // Anchor label on bucket midpoint for nicer spacing
      date.setDate(date.getDate() - (dayStart + Math.floor(bucketSize / 2)));

      let label: string;
      if (mode === "day") {
        label = date.toLocaleDateString("en-US", { weekday: "short" });
      } else if (mode === "date") {
        label = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      } else {
        label = date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      }

      buckets.push({
        label,
        value: Math.round(totalVal * 10) / 10,
        count: matching.length,
      });
    }

    return buckets;
  }, [deals, range]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
        <p className="text-xs font-medium text-foreground">{label}</p>
        <p className="text-xs text-[#d4a843]">
          Deal Value: ${payload[0]?.value ?? 0}B
        </p>
        {payload[1] && (
          <p className="text-xs text-muted-foreground">
            Deals: {payload[1].value}
          </p>
        )}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="mt-4 rounded-lg border border-border bg-gradient-to-br from-card to-card/60 p-4 md:p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-heading text-sm font-bold tracking-tight text-foreground">
          M&amp;A Activity Trend
        </h4>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {range.label}
        </span>
      </div>

      <div className="h-52 w-full md:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d4a843" stopOpacity={0.55} />
                <stop offset="60%" stopColor="#d4a843" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#d4a843" stopOpacity={0.0} />
              </linearGradient>
              <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <CartesianGrid
              strokeDasharray="3 5"
              stroke="hsl(var(--border))"
              opacity={0.4}
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              interval="preserveStartEnd"
              minTickGap={20}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}B`}
              width={48}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#d4a843", strokeOpacity: 0.3, strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#d4a843"
              strokeWidth={2.75}
              fill="url(#goldGradient)"
              filter="url(#goldGlow)"
              dot={{ r: 3, fill: "#d4a843", stroke: "#1a1a2e", strokeWidth: 1.5 }}
              activeDot={{ r: 6, fill: "#d4a843", stroke: "#1a1a2e", strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="hsl(var(--muted-foreground))"
              strokeWidth={1}
              strokeDasharray="4 4"
              fill="none"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default TrendChart;
