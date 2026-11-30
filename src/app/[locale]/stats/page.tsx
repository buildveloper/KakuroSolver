import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { StatsDashboard } from "@/components/stats/StatsDashboard";
import type { Locale } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "Your stats",
  robots: { index: false, follow: false },
};

export default async function StatsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <StatsDashboard />
    </div>
  );
}
