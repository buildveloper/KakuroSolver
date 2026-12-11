"use client";

import type { ReactNode } from "react";
import { SUPPORT_URL } from "@/lib/support";
import { useSupport, type SupportPlacement } from "@/components/support/SupportProvider";

export function SupportLink({
  placement,
  className = "",
  ariaLabel,
  children,
}: {
  placement: SupportPlacement;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  const { logSupportClick } = useSupport();

  return (
    <a
      href={SUPPORT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={className}
      onClick={() => logSupportClick(placement)}
    >
      {children}
    </a>
  );
}
