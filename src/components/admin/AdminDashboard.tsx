"use client";

import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, EmptyState, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { hasConvex } from "@/components/providers/ConvexClientProvider";
import { LinkManager } from "@/components/admin/LinkManager";
import { PlacementManager } from "@/components/admin/PlacementManager";
import { LeadTable } from "@/components/admin/LeadTable";
import { TrendChart } from "@/components/admin/TrendChart";
import { ExportButton } from "@/components/admin/ExportButton";

type Range = 7 | 30 | 90;
type Tab = "overview" | "links" | "placements" | "leads";

const RANGES: Range[] = [7, 30, 90];

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "links", label: "Affiliate links" },
  { id: "placements", label: "Placements" },
  { id: "leads", label: "Leads" },
];

/**
 * The owner dashboard. Copy is intentionally plain English rather than
 * `t()`: it is a single-user, noindex page, and adding keys would force a
 * translation run across 24 locales for text one person reads.
 */
export function AdminDashboard() {
  if (!hasConvex()) {
    return (
      <EmptyState
        title="No backend connected"
        description="This dashboard reads from Convex. Set NEXT_PUBLIC_CONVEX_URL to use it."
      />
    );
  }
  return <Connected />;
}

function Connected() {
  const whoami = useQuery(api.admin.whoami, {});
  const [days, setDays] = useState<Range>(30);
  const [tab, setTab] = useState<Tab>("overview");

  if (whoami === undefined) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!whoami.isAdmin) {
    return (
      <EmptyState
        title="This dashboard is private"
        description={
          whoami.email
            ? `Signed in as ${whoami.email}, which is not the owner account.`
            : "Sign in with the owner account to see revenue data."
        }
        action={<Button href="/login">Sign in</Button>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
            Revenue proof
          </h1>
          <p className="mt-2 max-w-[60ch] text-ink-muted">
            Everything a buyer would want to verify: affiliate clicks, lead volume, and paid
            placements. Page views are first-party beacons counted once per path per session.
          </p>
        </div>

        <div role="tablist" aria-label="Reporting range" className="flex flex-wrap gap-1">
          {RANGES.map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={days === option}
              onClick={() => setDays(option)}
              className={[
                "rounded-control px-3 py-1.5 text-sm transition-colors",
                days === option
                  ? "bg-accent text-surface"
                  : "border border-line bg-surface text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {option} days
            </button>
          ))}
        </div>
      </header>

      <div role="tablist" aria-label="Dashboard sections" className="flex flex-wrap gap-1 border-b border-line pb-3">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={[
              "rounded-control px-3 py-1.5 text-sm transition-colors",
              tab === item.id
                ? "bg-accent text-surface"
                : "border border-line bg-surface text-ink-muted hover:text-ink",
            ].join(" ")}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <Overview days={days} />}
      {tab === "links" && <LinkManager />}
      {tab === "placements" && <PlacementManager />}
      {tab === "leads" && <LeadTable />}
    </div>
  );
}

function Overview({ days }: { days: Range }) {
  const data = useQuery(api.admin.overview, { days });

  if (data === undefined) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  const { totals, series } = data;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Page views" value={totals.pageViews.toLocaleString()} />
        <Kpi label="Affiliate clicks" value={totals.clicks.toLocaleString()} />
        <Kpi
          label="Click-through"
          value={`${(totals.clickThroughPermille / 10).toFixed(1)}%`}
          hint="clicks ÷ page views"
        />
        <Kpi label="Leads" value={totals.leads.toLocaleString()} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Kpi
          label="Monthly recurring revenue"
          value={formatMoney(totals.mrrCents)}
          hint={`${totals.activePlacements} live placement${totals.activePlacements === 1 ? "" : "s"}`}
        />
        <Kpi
          label="Annual run-rate"
          value={formatMoney(totals.mrrCents * 12)}
          hint="MRR × 12"
        />
      </div>

      <TrendChart series={series} />

      <div className="flex flex-wrap gap-2">
        <ExportButton kind="clicks" days={days} label="Export clicks (CSV)" />
        <ExportButton kind="leads" days={days} label="Export leads (CSV)" variant="secondary" />
        <ExportButton kind="placements" days={days} label="Export placements (CSV)" variant="secondary" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Top affiliate links">
          {data.topLinks.length === 0 ? (
            <p className="text-sm text-ink-muted">No clicks recorded in this window yet.</p>
          ) : (
            <Table
              caption="Affiliate links ranked by clicks"
              head={["Link", "Destination", "Clicks"]}
              rows={data.topLinks.map((link) => [
                link.label,
                link.url ? hostOf(link.url) : "—",
                link.clicks.toLocaleString(),
              ])}
              alignLast
            />
          )}
        </Panel>

        <Panel title="Top pages">
          {data.topPaths.length === 0 ? (
            <p className="text-sm text-ink-muted">No page views recorded in this window yet.</p>
          ) : (
            <Table
              caption="Pages ranked by views"
              head={["Path", "Views"]}
              rows={data.topPaths.map((row) => [row.path, row.views.toLocaleString()])}
              alignLast
            />
          )}
        </Panel>

        <Panel title="Clicks by country">
          {data.topCountries.length === 0 ? (
            <p className="text-sm text-ink-muted">No geo data yet — it is read from the host header.</p>
          ) : (
            <Table
              caption="Affiliate clicks by country"
              head={["Country", "Clicks"]}
              rows={data.topCountries.map((row) => [row.country, row.clicks.toLocaleString()])}
              alignLast
            />
          )}
        </Panel>

        <Panel title="Recent leads">
          {data.recentLeads.length === 0 ? (
            <p className="text-sm text-ink-muted">No leads captured yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.recentLeads.map((lead) => (
                <li key={lead.id} className="flex items-center justify-between gap-4 py-2">
                  <span className="truncate text-sm text-ink">{lead.email}</span>
                  <span className="shrink-0 text-xs text-ink-faint">
                    {lead.source} · {formatDate(lead.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-ink-faint">{label}</p>
      <p className="mt-1 text-2xl font-semibold tnum text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-faint">{hint}</p>}
    </Card>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <h2 className="mb-3 font-display text-lg font-semibold text-ink">{title}</h2>
      {children}
    </Card>
  );
}

export function Table({
  caption,
  head,
  rows,
  alignLast = false,
}: {
  caption: string;
  head: string[];
  rows: (string | React.ReactNode)[][];
  alignLast?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-card border border-line">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-surface">
            {head.map((cell, index) => (
              <th
                key={cell}
                scope="col"
                className={[
                  "px-4 py-2 font-medium text-ink",
                  alignLast && index === head.length - 1 ? "text-end" : "text-start",
                ].join(" ")}
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-line/60 last:border-0">
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={[
                    "px-4 py-2",
                    alignLast && cellIndex === row.length - 1 ? "text-end tnum" : "text-start",
                    cellIndex === 0 ? "text-ink" : "text-ink-muted",
                  ].join(" ")}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function formatMoney(cents: number): string {
  const dollars = cents / 100;
  return dollars.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: dollars % 1 === 0 ? 0 : 2,
  });
}

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
