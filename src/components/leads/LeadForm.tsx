"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { hasConvex } from "@/components/providers/ConvexClientProvider";

/**
 * Footer email capture.
 *
 * The address is the only thing stored: no cookie, no identifier, no tracking
 * pixel. Submitting the same address twice is one lead, because the mutation
 * dedupes on write.
 */
export function LeadForm({ locale }: { locale: string }) {
  const t = useTranslations("footer");
  const pathname = usePathname();
  const subscribe = useMutation(api.tracking.subscribe);

  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  if (!hasConvex()) return null;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");

    try {
      const result = await subscribe({
        email,
        locale,
        path: pathname ?? "/",
        source: "footer",
      });
      if (!result.ok) {
        setState("error");
        return;
      }
      setState("done");
      setEmail("");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="mt-4 max-w-[34ch] text-sm text-ok">
        {t("leadThanks")}
      </p>
    );
  }

  return (
    <div className="mt-4 max-w-[34ch]">
      <h3 className="text-sm font-semibold text-ink">{t("leadTitle")}</h3>
      <p className="mt-1 text-sm text-ink-muted">{t("leadBody")}</p>

      <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="lead-email" className="sr-only">
          {t("leadPlaceholder")}
        </label>
        <Input
          id="lead-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t("leadPlaceholder")}
          className="h-9"
        />
        <Button type="submit" size="sm" disabled={state === "sending"}>
          {state === "sending" ? "…" : t("leadCta")}
        </Button>
      </form>

      <p aria-live="polite" className="mt-2 min-h-4 text-xs text-danger">
        {state === "error" ? t("leadPrivacy") : ""}
      </p>
    </div>
  );
}
