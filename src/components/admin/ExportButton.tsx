"use client";

import { useState } from "react";
import { useConvex } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/Button";

type Kind = "clicks" | "leads" | "placements";

/**
 * Fetches a CSV string from Convex and hands it to the browser as a download.
 *
 * The admin gate is enforced server-side, so a non-admin calling this gets a
 * FORBIDDEN throw and no data. Nothing is exposed through a public route.
 */
export function ExportButton({
  kind,
  days,
  label,
  variant = "primary",
}: {
  kind: Kind;
  days: 7 | 30 | 90;
  label: string;
  variant?: "primary" | "secondary";
}) {
  const client = useConvex();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function download() {
    setBusy(true);
    setStatus(null);
    try {
      const result = await client.query(api.admin.exportCsv, { kind, days });
      const blob = new Blob([result.csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setStatus(`Exported ${result.rows} row${result.rows === 1 ? "" : "s"}.`);
    } catch {
      setStatus("Export failed — is this account still the admin?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <Button
        type="button"
        variant={variant}
        size="sm"
        onClick={download}
        disabled={busy}
      >
        {busy ? "Preparing…" : label}
      </Button>
      <span aria-live="polite" className="text-xs text-ink-faint">
        {status}
      </span>
    </span>
  );
}
