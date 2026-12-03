import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("errors");

  return (
    <div className="mx-auto flex max-w-xl flex-col items-start px-4 py-24 sm:px-6">
      <p className="text-sm font-medium uppercase tracking-wide text-accent">404</p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
        {t("notFound")}
      </h1>
      <p className="mt-3 text-ink-muted">{t("notFoundBody")}</p>
      <Link
        href="/"
        className="mt-8 rounded-control bg-accent px-4 py-2 text-sm font-medium text-surface transition-opacity hover:opacity-90"
      >
        {t("goHome")}
      </Link>
    </div>
  );
}
