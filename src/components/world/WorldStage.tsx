"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { WorldPoster } from "./WorldPoster";
import type { WorldController } from "./world-controller";
import type {
  WorldBuildingId,
  WorldSnapshot,
} from "@/lib/gamification/types";

const WorldCanvas = dynamic(() => import("./WorldCanvas"), { ssr: false });

export interface WorldStageProps {
  snapshot: WorldSnapshot;
  mode?: "full" | "celebration";
  focusBuildingId?: WorldBuildingId | null;
  selectedBuildingId?: WorldBuildingId | null;
  onSelectBuilding?: (id: WorldBuildingId) => void;
  className?: string;
}

export default function WorldStage({
  snapshot,
  mode = "full",
  focusBuildingId = null,
  selectedBuildingId = null,
  onSelectBuilding,
  className = "",
}: WorldStageProps) {
  const t = useTranslations("world");
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const controllerRef = useRef<WorldController | null>(null);

  const canvasLabel = t("canvasLabel", {
    powered: snapshot.poweredCount,
    total: snapshot.totalBuildings,
  });

  const handleReady = useCallback(() => setReady(true), []);
  const handleUnavailable = useCallback(() => {
    setUnavailable(true);
    setReady(false);
  }, []);

  const handleTour = () => {
    const powered = snapshot.buildings.filter((building) => building.powered);
    const candidates = powered.length > 0 ? powered : snapshot.buildings;
    if (candidates.length === 0) return;
    const currentIndex = candidates.findIndex((building) => building.id === selectedBuildingId);
    const next = candidates[(currentIndex + 1) % candidates.length];
    if (onSelectBuilding) onSelectBuilding(next.id);
    controllerRef.current?.focusBuilding(next.id);
  };

  const isFull = mode === "full";

  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      <div className="absolute inset-0">
        <WorldPoster
          snapshot={snapshot}
          ariaLabel={unavailable || !ready ? canvasLabel : undefined}
        />
      </div>

      {!unavailable && (
        <WorldCanvas
          key={`${mode}-${focusBuildingId ?? "all"}`}
          snapshot={snapshot}
          mode={mode}
          focusBuildingId={focusBuildingId}
          selectedBuildingId={selectedBuildingId}
          onSelectBuilding={onSelectBuilding}
          controllerRef={controllerRef}
          canvasLabel={canvasLabel}
          onReady={handleReady}
          onUnavailable={handleUnavailable}
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
            ready ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />
      )}

      {isFull && ready && !unavailable && (
        <>
          <div className="absolute end-3 top-3 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => controllerRef.current?.resetView()}
              className="rounded-control border border-line bg-paper/90 px-3 py-2 text-xs font-medium text-ink-muted backdrop-blur-sm transition-colors hover:border-line-strong hover:text-ink"
            >
              {t("resetView")}
            </button>
            <button
              type="button"
              onClick={handleTour}
              className="rounded-control border border-line bg-paper/90 px-3 py-2 text-xs font-medium text-ink-muted backdrop-blur-sm transition-colors hover:border-line-strong hover:text-ink"
            >
              {t("tour")}
            </button>
          </div>
          <p className="pointer-events-none absolute bottom-3 start-3 rounded-control bg-paper/85 px-3 py-1.5 text-xs text-ink-muted backdrop-blur-sm">
            {t("dragHint")}
          </p>
        </>
      )}
    </div>
  );
}
