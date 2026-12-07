"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import { Table } from "@/components/admin/AdminDashboard";
import { ExportButton } from "@/components/admin/ExportButton";

const PAGE = 200;

/** Every captured address, newest first. Deduped on write, so each row is a person. */
export function LeadTable() {
  const [limit, setLimit] = useState(PAGE);
  const leads = useQuery(api.admin.listLeads, { limit });

  if (leads === undefined) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Captured leads</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Footer sign-ups and feedback addresses, deduplicated by email.
          </p>
        </div>

        <div className="flex items-end gap-2">
          <label className="flex flex-col gap-1 text-xs text-ink-faint">
            Show
            <Select
              value={limit}
              onChange={(event) => setLimit(Number(event.target.value))}
              className="h-8 w-24 text-xs"
            >
              <option value={100}>100</option>
              <option value={200}>200</option>
            </Select>
          </label>
          <ExportButton kind="leads" days={90} label="Export (CSV)" variant="secondary" />
        </div>
      </div>

      {leads.length === 0 ? (
        <p className="text-sm text-ink-muted">No leads captured yet.</p>
      ) : (
        <Table
          caption="Captured leads"
          head={["Email", "Source", "Locale", "Path", "Captured"]}
          rows={leads.map((lead) => [
            lead.email,
            lead.source,
            lead.locale ?? "—",
            lead.path ?? "—",
            new Date(lead.createdAt).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            }),
          ])}
        />
      )}
    </div>
  );
}
