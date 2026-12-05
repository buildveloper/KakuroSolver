"use client";

import { useRef, useState } from "react";
import { useAction, useQuery } from "convex/react";
import { useTranslations } from "next-intl";
import { api } from "../../../convex/_generated/api";
import type { Grid } from "@/lib/kakuro/types";
import { validateGrid } from "@/lib/kakuro/grid";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const MAX_EDGE = 1600;

/**
 * Client-side downscale keeps uploads small and cheap to transcribe. Printed
 * clue digits survive resizing well; sending a 12MP photo does not help.
 */
async function toBase64(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("CANVAS_UNAVAILABLE");
  ctx.drawImage(bitmap, 0, 0, width, height);

  const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
  return dataUrl.split(",")[1] ?? "";
}

export function OcrImport({
  open,
  onClose,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  onApply: (grid: Grid) => void;
}) {
  const t = useTranslations("solver");
  const common = useTranslations("common");
  const parsePhoto = useAction(api.ai.parsePuzzlePhoto);
  const quota = useQuery(api.ai.quotaStatus, {});

  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "reading" | "review" | "failed">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [parsed, setParsed] = useState<Grid | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);

  if (!open) return null;

  async function handleFile(file: File) {
    setStatus("reading");
    setMessage(null);
    setParsed(null);

    try {
      const imageBase64 = await toBase64(file);
      const result = await parsePhoto({
        imageBase64,
        locale: document.documentElement.lang || "en",
      });

      if (!result.ok) {
        setStatus("failed");
        setMessage(
          result.reason === "quota"
            ? t("ocrLimitReached")
            : result.reason === "signin"
              ? t("ocrSignIn")
              : result.reason === "too-large"
                ? t("ocrTooLarge")
                : result.reason === "not-configured"
                  ? t("ocrNotConfigured")
                  : t("ocrFailedHelp"),
        );
        return;
      }

      const grid = result.grid as Grid;
      const validation = validateGrid(grid);
      setParsed(grid);
      setConfidence(result.confidence);
      setStatus("review");
      if (!validation.ok) {
        setMessage(
          `The photo parsed, but the grid has a problem: ${validation.issues[0]?.message ?? ""} Correct it after applying.`,
        );
      }
    } catch {
      setStatus("failed");
      setMessage(t("ocrFailedHelp"));
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ocr-title"
    >
      <Card className="w-full max-w-lg p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="ocr-title" className="font-display text-lg font-semibold text-ink">
            {t("upload")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={common("close")}
            className="rounded-control p-1 text-ink-muted hover:bg-accent-soft hover:text-ink"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <p className="mt-2 text-sm text-ink-muted">{t("uploadHelp")}</p>

        {quota && quota.allowed && (
          <p className="mt-2 text-xs text-ink-faint">
            {t("ocrRemaining", { remaining: quota.remaining })}
          </p>
        )}

        {quota && quota.reason === "signin" && (
          <p className="mt-2 text-xs text-ink-muted">{t("ocrSignIn")}</p>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />

        {status === "idle" && (
          <div className="mt-6 flex flex-col gap-2">
            <Button onClick={() => inputRef.current?.click()}>
              Choose a photo
            </Button>
            <Button variant="ghost" onClick={onClose}>
              {t("ocrDiscard")}
            </Button>
          </div>
        )}

        {status === "reading" && (
          <p className="mt-6 text-sm text-ink-muted" role="status">
            {t("ocrPending")}
          </p>
        )}

        {status === "failed" && (
          <div className="mt-6 flex flex-col gap-3">
            <div role="alert" className="rounded-control border border-line px-3 py-2">
              <p className="text-sm font-medium text-danger">{t("ocrFailed")}</p>
              {message && <p className="mt-1 text-sm text-ink-muted">{message}</p>}
            </div>
            <Button variant="secondary" onClick={() => inputRef.current?.click()}>
              Try another photo
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Enter clues manually
            </Button>
          </div>
        )}

        {status === "review" && parsed && (
          <div className="mt-6 flex flex-col gap-3">
            <p className="text-sm font-medium text-ink">{t("ocrReview")}</p>
            {confidence != null && (
              <p className="text-xs text-ink-faint">
                Transcription confidence: {Math.round(confidence * 100)}%
              </p>
            )}
            {message && (
              <p className="rounded-control border border-line px-3 py-2 text-sm text-warn">
                {message}
              </p>
            )}
            <p className="text-sm text-ink-muted">
              {parsed.width} × {parsed.height} ·{" "}
              {parsed.cells.filter((cell) => cell.kind === "white").length} play cells
            </p>
            <Button
              onClick={() => {
                onApply(parsed);
                setStatus("idle");
                setParsed(null);
                onClose();
              }}
            >
              {t("ocrApply")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setStatus("idle");
                setParsed(null);
                setMessage(null);
              }}
            >
              {t("ocrDiscard")}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
