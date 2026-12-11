"use client";

import { useTranslations } from "next-intl";
import { SupportLink } from "@/components/support/SupportLink";

export function SupportInline({ className = "" }: { className?: string }) {
  const t = useTranslations("support");

  return (
    <p
      className={`flex h-10 min-w-0 items-center text-xs leading-snug text-ink-faint sm:h-6 ${className}`}
    >
      <span className="line-clamp-2 sm:line-clamp-1">
        {t.rich("inline", {
          link: (chunks) => (
            <SupportLink
              placement="inline"
              className="underline underline-offset-2 transition-colors hover:text-ink"
            >
              {chunks}
            </SupportLink>
          ),
        })}
      </span>
    </p>
  );
}
