"use client";

import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { hasConvex } from "@/components/providers/ConvexClientProvider";

const STORAGE_KEY = "kks:feedback-sent";
const KINDS = ["bug", "idea", "content", "other"] as const;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;

type Kind = (typeof KINDS)[number];

export function FeedbackDialog({ locale }: { locale: string }) {
  const t = useTranslations("feedback");
  const pathname = usePathname();
  const submit = useMutation(api.feedback.submit);

  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind>("idea");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function reset() {
    setMessage("");
    setEmail("");
    setKind("idea");
    setStatus("idle");
    setError(null);
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "sending") return;

    setStatus("sending");
    setError(null);

    try {
      const result = await submit({
        kind,
        message,
        email: email.trim() || undefined,
        page: pathname ?? "/",
        locale,
      });

      if (!result.ok) {
        setStatus("idle");
        setError(
          result.error === "rate_limited"
            ? t("errorRateLimited")
            : result.error === "too_short"
              ? t("errorTooShort")
              : result.error === "bad_email"
                ? t("errorEmail")
                : t("errorGeneric"),
        );
        return;
      }

      try {
        window.localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Non-fatal: the confirmation still shows for this session.
      }
      setStatus("sent");
    } catch {
      setStatus("idle");
      setError(t("errorGeneric"));
    }
  }

  if (!hasConvex()) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          reset();
          setOpen(true);
        }}
        className="text-sm text-ink-muted transition-colors hover:text-ink"
      >
        {t("trigger")}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 sm:items-center"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-title"
            className="w-full max-w-lg rounded-card border border-line bg-surface p-6"
          >
            {status === "sent" ? (
              <div role="status">
                <h2
                  id="feedback-title"
                  className="font-display text-lg font-semibold text-ink"
                >
                  {t("thanksTitle")}
                </h2>
                <p className="mt-2 text-sm text-ink-muted">{t("thanksBody")}</p>
                <Button
                  variant="secondary"
                  className="mt-5 w-full"
                  onClick={() => setOpen(false)}
                >
                  {t("close")}
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit}>
                <h2
                  id="feedback-title"
                  className="font-display text-lg font-semibold text-ink"
                >
                  {t("title")}
                </h2>
                <p className="mt-1 text-sm text-ink-muted">{t("body")}</p>

                <div className="mt-4 flex flex-col gap-4">
                  <Field label={t("kindLabel")} htmlFor="feedback-kind">
                    <Select
                      id="feedback-kind"
                      value={kind}
                      onChange={(event) => setKind(event.target.value as Kind)}
                    >
                      <option value="bug">{t("kindBug")}</option>
                      <option value="idea">{t("kindIdea")}</option>
                      <option value="content">{t("kindContent")}</option>
                      <option value="other">{t("kindOther")}</option>
                    </Select>
                  </Field>

                  <Field
                    label={t("messageLabel")}
                    htmlFor="feedback-message"
                    hint={t("messageHint", {
                      count: message.length,
                      max: MESSAGE_MAX,
                    })}
                    error={error ?? undefined}
                  >
                    <textarea
                      id="feedback-message"
                      required
                      minLength={MESSAGE_MIN}
                      maxLength={MESSAGE_MAX}
                      rows={5}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder={t("messagePlaceholder")}
                      className="w-full resize-y rounded-control border border-line bg-raised px-3 py-2 text-[0.9375rem] text-ink transition-colors duration-[120ms] placeholder:text-ink-faint hover:border-line-strong focus:border-accent focus:outline-none"
                    />
                  </Field>

                  <Field
                    label={t("emailLabel")}
                    htmlFor="feedback-email"
                    hint={t("emailHint")}
                  >
                    <Input
                      id="feedback-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                    />
                  </Field>
                </div>

                <div className="mt-5 flex gap-2">
                  <Button
                    type="submit"
                    disabled={status === "sending" || message.trim().length < MESSAGE_MIN}
                    className="flex-1"
                  >
                    {status === "sending" ? t("sending") : t("submit")}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setOpen(false)}
                    disabled={status === "sending"}
                  >
                    {t("cancel")}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
