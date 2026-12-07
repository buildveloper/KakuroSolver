import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { canonicalOnly } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Revenue proof",
    robots: { index: false, follow: false },
    alternates: canonicalOnly("/admin", locale),
  };
}

/**
 * Owner-only analytics. The route renders for anyone; the Convex query behind
 * it refuses every caller except the verified admin identity, so this page
 * exposes nothing a signed-out visitor could read.
 */
export default async function AdminPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <AdminDashboard />
    </div>
  );
}
