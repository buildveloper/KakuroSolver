"use client";

import { useId } from "react";
import { Card } from "@/components/ui/Card";

interface Point {
  dayKey: string;
  views: number;
  clicks: number;
  leads: number;
}

/**
 * Hand-rolled SVG trend. No chart library: the dependency would be larger than
 * the component, and the flat two-colour design has nothing to configure.
 *
 * The chart is decorative in the accessibility sense — every number it draws is
 * also in the tables below, and the aria-label summarises the range — so no
 * value is available only as a colour or a shape.
 */
export function TrendChart({ series }: { series: Point[] }) {
  const gradientId = useId();
  const width = 720;
  const height = 220;
  const padding = { top: 16, right: 12, bottom: 28, left: 12 };

  const plotW = width - padding.left - padding.right;
  const plotH = height - padding.top - padding.bottom;

  const maxViews = Math.max(1, ...series.map((point) => point.views));
  const maxClicks = Math.max(1, ...series.map((point) => point.clicks));
  const slot = plotW / Math.max(1, series.length);
  const barW = Math.max(1, Math.min(slot * 0.62, 22));

  const x = (index: number) => padding.left + index * slot + slot / 2;
  const yViews = (value: number) => padding.top + plotH - (value / maxViews) * plotH;

  const lineFor = (key: "clicks" | "leads", max: number) =>
    series
      .map((point, index) => {
        const value = point[key];
        const y = padding.top + plotH - (value / max) * plotH;
        return `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  const summary = [
    `Page views ${series.reduce((sum, point) => sum + point.views, 0)}.`,
    `Affiliate clicks ${series.reduce((sum, point) => sum + point.clicks, 0)}.`,
    `Leads ${series.reduce((sum, point) => sum + point.leads, 0)}.`,
    `Across ${series.length} days.`,
  ].join(" ");

  const labelEvery = Math.max(1, Math.ceil(series.length / 8));

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold text-ink">Traffic and clicks</h2>
        <ul className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
          <Legend swatch="bg-accent/25" label="Page views" />
          <Legend swatch="bg-accent" label="Clicks" />
          <Legend swatch="bg-ok" label="Leads" />
        </ul>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={summary}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const y = padding.top + plotH * fraction;
          return (
            <line
              key={fraction}
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              stroke="var(--color-line)"
              strokeWidth="1"
            />
          );
        })}

        {series.map((point, index) => {
          const y = yViews(point.views);
          return (
            <rect
              key={`bar-${point.dayKey}`}
              x={x(index) - barW / 2}
              y={y}
              width={barW}
              height={Math.max(0, padding.top + plotH - y)}
              rx="2"
              fill={`url(#${gradientId})`}
            />
          );
        })}

        <path
          d={lineFor("clicks", maxClicks)}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <path
          d={lineFor("leads", maxClicks)}
          fill="none"
          stroke="var(--color-ok)"
          strokeWidth="2"
          strokeDasharray="4 3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {series.map((point, index) =>
          index % labelEvery === 0 || index === series.length - 1 ? (
            <text
              key={`tick-${point.dayKey}`}
              x={x(index)}
              y={height - 8}
              textAnchor="middle"
              fontSize="10"
              fill="var(--color-ink-faint)"
            >
              {point.dayKey.slice(5)}
            </text>
          ) : null,
        )}
      </svg>
    </Card>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 rounded-pill ${swatch}`} />
      {label}
    </li>
  );
}
