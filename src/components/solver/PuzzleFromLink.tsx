"use client";

import type { Grid } from "@/lib/kakuro/types";
import { Solver } from "@/components/solver/Solver";
import { useRealmFeedback } from "@/components/world/RealmFeedbackProvider";

export function PuzzleFromLink({ grid }: { grid: Grid }) {
  const { showConquest } = useRealmFeedback();
  return (
    <Solver
      initialGrid={grid}
      onSolveRecorded={(result) => {
        if (result) showConquest(result);
      }}
    />
  );
}
