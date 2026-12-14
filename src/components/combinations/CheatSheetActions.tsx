"use client";

import { useCallback } from "react";
import { Button } from "@/components/ui/Button";

/**
 * Print and CSV actions for a server-rendered cheat sheet. The CSV text is
 * generated on the server from the same data as the table, so a download can
 * never drift from what the page displays.
 */
export function CheatSheetActions({
  csv,
  filename,
  labels,
}: {
  csv: string;
  filename: string;
  labels: { print: string; download: string };
}) {
  const download = useCallback(() => {
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }, [csv, filename]);

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Button type="button" variant="secondary" size="sm" onClick={() => window.print()}>
        {labels.print}
      </Button>
      <Button type="button" variant="secondary" size="sm" onClick={download}>
        {labels.download}
      </Button>
    </div>
  );
}
