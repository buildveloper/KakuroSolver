"use client";

import { useTranslations } from "next-intl";
import { Solver } from "@/components/solver/Solver";
import { useRealmFeedback } from "@/components/world/RealmFeedbackProvider";
import { defaultGrid } from "@/lib/kakuro/defaultGrid";

export function SolverHome() {
  const { showConquest } = useRealmFeedback();
  return (
    <Solver
      initialGrid={defaultGrid}
      onSolveRecorded={(result) => {
        if (result) showConquest(result);
      }}
    />
  );
}

export function FeatureGrid() {
  const t = useTranslations("home");
  const items = [
    { title: t("feature1Title"), body: t("feature1Body") },
    { title: t("feature2Title"), body: t("feature2Body") },
    { title: t("feature3Title"), body: t("feature3Body") },
  ];

  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <li key={item.title} className="rounded-card border border-line p-4">
          <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
          <p className="mt-2 text-sm text-ink-muted">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}
