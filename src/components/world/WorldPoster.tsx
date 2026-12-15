"use client";

import type { DistrictId, WorldBuildingId, WorldSnapshot } from "@/lib/gamification/types";

const POSITIONS: Record<WorldBuildingId, readonly [number, number]> = {
  streetlights: [206, 262],
  "harbor-pier": [142, 292],
  "solar-cottage": [158, 192],
  "market-hall": [222, 212],
  "wind-turbine": [112, 142],
  "water-tower": [186, 122],
  workshop: [252, 154],
  library: [292, 192],
  observatory: [344, 154],
  "energy-vault": [332, 242],
  "great-bridge": [392, 214],
  "geothermal-plant": [424, 182],
  "research-lab": [482, 210],
  "signal-tower": [420, 126],
  "festival-hall": [500, 150],
  "glass-conservatory": [308, 106],
  "sky-beacon": [382, 82],
  "aurora-citadel": [470, 80],
};

const DISTRICT_COLOR: Record<DistrictId, string> = {
  landing: "#c96f4a",
  "solar-row": "#d49a45",
  "civic-hill": "#6f9a86",
  powerworks: "#b65e3f",
  summit: "#786ba6",
};

export function WorldPoster({
  snapshot,
  className = "",
  ariaLabel,
}: {
  snapshot: WorldSnapshot;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <svg
      viewBox="0 0 640 360"
      className={`h-full w-full ${className}`}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="640" height="360" fill="#f0ede4" />
      <path
        d="M28 262C82 188 184 132 328 124C472 116 586 184 612 262C572 330 432 350 308 344C174 352 62 326 28 262Z"
        fill="#c9ddd8"
      />
      <path
        d="M68 260C118 204 208 160 326 154C448 148 540 200 568 260C534 310 424 326 316 322C206 328 106 306 68 260Z"
        fill="#ddcba8"
      />
      <path
        d="M108 254C150 210 224 176 326 172C428 168 506 206 532 254C504 292 414 304 322 300C228 304 144 290 108 254Z"
        fill="#93aa79"
      />
      <path
        d="M166 252C202 218 252 198 326 196C400 194 456 216 480 252C452 282 390 288 320 286C250 288 192 278 166 252Z"
        fill="#9eb484"
      />
      <path
        d="M232 184C272 152 352 138 402 162C434 178 458 202 466 226"
        fill="none"
        stroke="#e3d5b7"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M214 272C250 240 292 220 342 208"
        fill="none"
        stroke="#e3d5b7"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M342 208C382 200 422 192 474 184"
        fill="none"
        stroke="#e3d5b7"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.8"
      />
      {snapshot.buildings.map((building) => {
        const position = POSITIONS[building.id];
        const color = DISTRICT_COLOR[building.district];
        const powered = building.powered;
        return (
          <g key={building.id} transform={`translate(${position[0]} ${position[1]})`}>
            <ellipse cx="0" cy="12" rx="19" ry="7" fill="#1b1a17" opacity="0.08" />
            <rect
              x="-12"
              y="-4"
              width="24"
              height="16"
              rx="2.5"
              fill={powered ? color : "#d1ccc0"}
              stroke={powered ? "rgba(27,26,23,0.18)" : "#b7b1a5"}
              strokeWidth="1"
            />
            <path
              d="M-16 -4L0 -19L16 -4Z"
              fill={powered ? "#f1e8d7" : "#c3beb2"}
              stroke={powered ? "rgba(27,26,23,0.16)" : "#b7b1a5"}
              strokeWidth="1"
            />
            {powered && (
              <>
                <rect x="-5" y="1" width="4" height="5" rx="0.8" fill="#f6d27a" />
                <rect x="2" y="1" width="4" height="5" rx="0.8" fill="#f6d27a" />
                <circle cx="0" cy="-8" r="2.4" fill="#e8b95b" opacity="0.85" />
              </>
            )}
          </g>
        );
      })}
      {snapshot.achievements
        .filter((achievement) => achievement.unlocked)
        .slice(0, 10)
        .map((achievement, index) => (
          <circle
            key={achievement.code}
            cx={548 + (index % 5) * 11}
            cy={296 + Math.floor(index / 5) * 11}
            r="3.5"
            fill="#e1b655"
            stroke="#f8efd8"
            strokeWidth="1"
          />
        ))}
    </svg>
  );
}
