"use client";

import type { Grid } from "@/lib/kakuro/types";
import { Solver } from "@/components/solver/Solver";

export function PuzzleFromLink({ grid }: { grid: Grid }) {
  return <Solver initialGrid={grid} />;
}
