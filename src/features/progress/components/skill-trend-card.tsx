"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import type { TrendPoint } from "@/server/db/queries/analytics";

export function SkillTrendCard({
  label,
  color,
  points,
}: {
  label: string;
  color: string;
  points: TrendPoint[];
}) {
  const latest = points.at(-1);
  const first = points[0];
  const delta = latest && first ? latest.band - first.band : 0;

  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {points.length > 1 && (
            <span
              className={`text-xs font-medium ${delta >= 0 ? "text-primary" : "text-destructive"}`}
            >
              {delta >= 0 ? "+" : ""}
              {delta.toFixed(1)}
            </span>
          )}
        </div>
        <p className="mt-1 font-mono text-3xl font-semibold tabular-nums" style={{ color }}>
          {latest ? latest.band.toFixed(1) : "—"}
        </p>

        {points.length >= 2 ? (
          <div className="mt-3 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                <XAxis dataKey="date" hide />
                <YAxis domain={[0, 9]} hide />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "var(--muted-foreground)" }}
                />
                <Line
                  type="monotone"
                  dataKey="band"
                  stroke={color}
                  strokeWidth={2}
                  dot={{ r: 3, fill: color }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">
            {points.length === 1
              ? "Complete another attempt to see a trend."
              : "Not tested yet."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
