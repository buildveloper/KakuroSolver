"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Table } from "@/components/admin/AdminDashboard";

const PLACEMENTS = ["sponsor", "article", "featured", "other"] as const;

type Placement = (typeof PLACEMENTS)[number];

/**
 * Managed affiliate links. Every click is measured through `/go/<code>`, which
 * is why the code cannot be edited after creation: changing it would break
 * already-published URLs and silently split the click history.
 */
export function LinkManager() {
  const links = useQuery(api.admin.listLinks, {});
  const create = useMutation(api.admin.createLink);
  const update = useMutation(api.admin.updateLink);
  const remove = useMutation(api.admin.deleteLink);

  const [code, setCode] = useState("");
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [placement, setPlacement] = useState<Placement>("other");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function onCreate(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setStatus(null);

    const result = await create({ code, label, url, placement });
    if (!result.ok) {
      setError(
        result.error === "bad_code"
          ? "Code must be 2–32 characters of a–z, 0–9 or hyphen."
          : result.error === "bad_url"
            ? "Destination must be a full http(s) URL."
            : "That code is already in use.",
      );
      return;
    }

    setStatus(`Created /go/${result.code}.`);
    setCode("");
    setLabel("");
    setUrl("");
  }

  if (links === undefined) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5">
        <h2 className="font-display text-lg font-semibold text-ink">New affiliate link</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Clicks to <code className="rounded bg-raised px-1.5 py-0.5 text-xs">/go/&lt;code&gt;</code> are
          recorded, then the visitor is redirected to the destination.
        </p>

        <form onSubmit={onCreate} className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Code" htmlFor="link-code" hint="appears in the URL">
            <Input
              id="link-code"
              required
              pattern="[a-z0-9\-]{2,32}"
              value={code}
              onChange={(event) => setCode(event.target.value.toLowerCase())}
              placeholder="sponsor"
            />
          </Field>

          <Field label="Label" htmlFor="link-label">
            <Input
              id="link-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="Sponsor page CTA"
            />
          </Field>

          <Field label="Destination URL" htmlFor="link-url">
            <Input
              id="link-url"
              type="url"
              required
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com/partner"
            />
          </Field>

          <Field label="Placement" htmlFor="link-placement">
            <Select
              id="link-placement"
              value={placement}
              onChange={(event) => setPlacement(event.target.value as Placement)}
            >
              {PLACEMENTS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </Field>

          <div className="sm:col-span-2">
            <Button type="submit">Create link</Button>
          </div>
        </form>

        <div aria-live="polite" className="mt-3 text-sm">
          {error && <p className="text-danger">{error}</p>}
          {status && <p className="text-ok">{status}</p>}
        </div>
      </Card>

      {links.length === 0 ? (
        <p className="text-sm text-ink-muted">No links yet. Create one above to start measuring clicks.</p>
      ) : (
        <Table
          caption="Affiliate links"
          head={["Code", "Label", "Destination", "Placement", "Status", ""]}
          rows={links.map((link) => [
            `/go/${link.code}`,
            link.label,
            link.url,
            link.placement,
            link.active ? "active" : "paused",
            <span key={link._id} className="flex justify-end gap-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => update({ id: link._id, active: !link.active })}
              >
                {link.active ? "Pause" : "Resume"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="danger"
                onClick={() => {
                  if (window.confirm(`Delete /go/${link.code}? Click history stays.`)) {
                    remove({ id: link._id });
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
