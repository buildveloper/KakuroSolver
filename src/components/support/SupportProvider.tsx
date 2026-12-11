"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useMutation } from "convex/react";
import { usePathname } from "@/i18n/navigation";
import { api } from "../../../convex/_generated/api";
import { hasConvex } from "@/components/providers/ConvexClientProvider";
import { isAutomation, isTypingTarget, SupportGate } from "@/lib/support";

export type SupportPlacement = "inline" | "card" | "footer" | "tab";

type SupportClick = (args: {
  placement: SupportPlacement;
  locale?: string;
  path?: string;
}) => Promise<unknown>;

interface SupportContextValue {
  visible: boolean;
  requestSupport: () => void;
  dismissSupport: () => void;
  logSupportClick: (placement: SupportPlacement) => void;
}

const SupportContext = createContext<SupportContextValue | null>(null);

function SupportStateProvider({
  locale,
  supportClick,
  children,
}: {
  locale: string;
  supportClick: SupportClick | null;
  children: ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const gateRef = useRef<SupportGate | null>(null);
  const pathname = usePathname();

  const getGate = useCallback(() => {
    if (!gateRef.current) gateRef.current = SupportGate.fromWindow();
    return gateRef.current;
  }, []);

  const requestSupport = useCallback(() => {
    if (typeof window === "undefined") return;
    if (isAutomation()) return;
    if (isTypingTarget(document.activeElement)) return;
    if (getGate().request()) setVisible(true);
  }, [getGate]);

  const dismissSupport = useCallback(() => {
    getGate().dismiss();
    setVisible(false);
  }, [getGate]);

  const logSupportClick = useCallback(
    (placement: SupportPlacement) => {
      if (!supportClick) return;
      void supportClick({
        placement,
        locale,
        path: pathname ?? undefined,
      }).catch(() => {
        // Best effort: a click must still open the support page if logging fails.
      });
    },
    [supportClick, locale, pathname],
  );

  const value = useMemo(
    () => ({ visible, requestSupport, dismissSupport, logSupportClick }),
    [visible, requestSupport, dismissSupport, logSupportClick],
  );

  return <SupportContext.Provider value={value}>{children}</SupportContext.Provider>;
}

function ConnectedSupportProvider({
  locale,
  children,
}: {
  locale: string;
  children: ReactNode;
}) {
  const supportClick = useMutation(api.tracking.supportClick);
  return (
    <SupportStateProvider locale={locale} supportClick={supportClick}>
      {children}
    </SupportStateProvider>
  );
}

export function SupportProvider({
  locale,
  children,
}: {
  locale: string;
  children: ReactNode;
}) {
  if (!hasConvex()) {
    return (
      <SupportStateProvider locale={locale} supportClick={null}>
        {children}
      </SupportStateProvider>
    );
  }

  return (
    <ConnectedSupportProvider locale={locale}>{children}</ConnectedSupportProvider>
  );
}

export function useSupport(): SupportContextValue {
  const context = useContext(SupportContext);
  if (!context) throw new Error("useSupport must be used inside SupportProvider");
  return context;
}
