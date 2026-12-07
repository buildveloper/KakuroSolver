"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Table, formatMoney } from "@/components/admin/AdminDashboard";

const KINDS = ["sponsor", "featured", "newsletter", "other"] as const;
const STATUSES = ["draft", "live", "ended"] as const;

type Kind = (typeof KINDS)[number];
type Status = (typeof STATUSES)[number];

/**
 * Paid placements. `monthlyCents` on a live row is the only input to the MRR
 * tile, so the dashboard never estimates revenue from traffic.
 */
export function PlacementManager() {
  const placements = useQuery(api.admin.listPlacements, {});
  const create = useMutation(api.admin.createPlacement);
  const update = useMutation(api.admin.updatePlacement);
  const remove = useMutation(api.admin.deletePlacement);

  const [name, setName] = useState("");
  const [kind, setKind] = useState<Kind>("featured");
  const [slot, setSlot] = useState("");
  const [linkCode, setLinkCode] = useState("");
  const [status, setStatus] = useState<Status>("draft");
  const [dollars, setDollars] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  async function onCreate(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(null);

    const cents = dollars.trim() ? Math.round(Number(dollars) * 100) : undefined;
    if (cents !== undefined && (!Number.isFinite(cents) || cents < 0)) {
      setError("Monthly value must be a positive amount.");
      return;
    }

    const result = await create({
      name,
      kind,
      slot,
      linkCode: linkCode || undefined,
      status,
      monthlyCents: cents,
    });

    if (!result.ok) {
      setError("Check the name, link code and amount.");
      return;
    }

    setSaved(`Added ${name}.`);
    setName("");
    setSlot("");
    setLinkCode("");
    setDollars("");
  }

  if (placements === undefined) return <Skeleton className="h-64 w-full" />;

  const mrr = placements
    .filter((placement) => placement.status === "live")
    .reduce((sum, placement) => sum + (placement.monthlyCents ?? 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-ink">Record a placement</h2>
          <p className="text-sm text-ink-muted">
            Live MRR <strong className="tnum text-ink">{formatMoney(mrr)}</strong>
          </p>
        </div>

        <form onSubmit={onCreate} className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="placement-name">
            <Input
              id="placement-name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Acme Puzzle Co."
            />
          </Field>

          <Field label="Kind" htmlFor="placement-kind">
            <Select
              id="placement-kind"
              value={kind}
              onChange={(event) => setKind(event.target.value as Kind)}
            >
              {KINDS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Slot" htmlFor="placement-slot" hint="where it appears">
            <Input
              id="placement-slot"
              value={slot}
              onChange={(event) => setSlot(event.target.value)}
              placeholder="Article mid"
            />
          </Field>

          <Field label="Link code" htmlFor="placement-link" hint="optional, attributes clicks">
            <Input
              id="placement-link"
              value={linkCode}
              onChange={(event) => setLinkCode(event.target.value.toLowerCase())}
              placeholder="sponsor"
            />
          </Field>

          <Field label="Status" htmlFor="placement-status">
            <Select
              id="placement-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as Status)}
            >
              {STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Monthly value (USD)" htmlFor="placement-dollars" hint="only live rows count">
            <Input
              id="placement-dollars"
              type="number"
              min="0"
              step="0.01"
              value={dollars}
              onChange={(event) => setDollars(event.target.value)}
              placeholder="250"
            />
          </Field>

          <div className="sm:col-span-2">
            <Button type="submit">Add placement</Button>
          </div>
        </form>

        <div aria-live="polite" className="mt-3 text-sm">
          {error && <p className="text-danger">{error}</p>}
          {saved && <p className="text-ok">{saved}</p>}
        </div>
      </Card>

      {placements.length === 0 ? (
        <p className="text-sm text-ink-muted">
          No placements recorded. Add a live row with a monthly value and the MRR tile fills in.
        </p>
      ) : (
        <Table
          caption="Paid placements"
          head={["Name", "Kind", "Slot", "Link", "Status", "Monthly", ""]}
          rows={placements.map((placement) => [
            placement.name,
            placement.kind,
            placement.slot,
            placement.linkCode ? `/go/${placement.linkCode}` : "—",
            <Select
              key={`status-${placement._id}`}
              aria-label={`Status for ${placement.name}`}
              value={placement.status}
              onChange={(event) =>
                update({ id: placement._id, status: event.target.value as Status })
              }
              className="h-8 w-24 text-xs"
            >
              {STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>,
            formatMoney(placement.monthlyCents ?? 0),
            <span key={`actions-${placement._id}`} className="flex justify-end">
              <Button
                type="button"
                size="sm"
                variant="danger"
                onClick={() => {
                  if (window.confirm(`Delete ${placement.name}?`)) {
                    remove({ id: placement._id });
                  }
                }}
              >
                Delete
              </Button>
            </span>,
          ])}
        />
      )}
    </div>
  );
}
