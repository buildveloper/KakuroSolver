import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import {
  combinationsForLength,
  digitsInEveryCombination,
  digitsInNoCombination,
  maskToDigits,
} from "@/lib/kakuro/combinations";
import { CheatSheetActions } from "@/components/combinations/CheatSheetActions";

/**
 * Printable reference for one run length. The rows come from the same
 * brute-forced table the solver and combination pages use; nothing is copied
 * from prose. Kept server-rendered so the table is in the HTML for crawlers and
 * for printing without JavaScript.
 */
export async function CombinationCheatSheet({
  length,
  locale,
  className = "",
}: {
  length: number;
  locale: string;
  className?: string;
}) {
  const t = await getTranslations({ locale, namespace: "combinationsPage" });
  const nav = await getTranslations({ locale, namespace: "nav" });

  const rows = combinationsForLength(length).map((item) => {
    const sets = item.masks.map((mask) => maskToDigits(mask).join(" ")).join(" | ");
    const always = digitsInEveryCombination(length, item.sum);
    const never = digitsInNoCombination(length, item.sum);
    return { sum: item.sum, count: item.count, sets, always, never };
  });

  const csv = [
    "length,sum,count,digit_sets,always_included,never_used",
    ...rows.map(
      (row) =>
        `${length},${row.sum},${row.count},"${row.sets}","${row.always.join(" ")}","${row.never.join(" ")}"`,
    ),
  ].join("\r\n");

  return (
    <section
      id="print-cheat-sheet"
      aria-labelledby="cheat-sheet-heading"
      data-cheat-sheet={length}
      className={`mt-10 rounded-card border border-line bg-surface p-5 sm:p-6 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            id="cheat-sheet-heading"
            className="font-display text-xl font-semibold text-ink"
          >
            {t("cheatSheetHeading", { length })}
          </h2>
          <p className="mt-2 max-w-[60ch] text-sm text-ink-muted">{t("cheatSheetNote")}</p>
        </div>
        <CheatSheetActions
          csv={csv}
          filename={`kakuro-${length}-cell-combinations.csv`}
          labels={{ print: t("printCheatSheet"), download: t("downloadCsv") }}
        />
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line text-start">
              <th className="px-2 py-2 text-start font-medium text-ink">{t("colSum")}</th>
              <th className="px-2 py-2 text-end font-medium text-ink">{t("colCount")}</th>
              <th className="px-2 py-2 text-start font-medium text-ink">{t("setsHeading")}</th>
              <th className="px-2 py-2 text-start font-medium text-ink">{t("colEvery")}</th>
              <th className="px-2 py-2 text-start font-medium text-ink">{t("colNever")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.sum} className="border-b border-line/60 last:border-0">
                <td className="px-2 py-1.5 tnum text-ink">{row.sum}</td>
                <td className="px-2 py-1.5 text-end tnum text-ink-muted">{row.count}</td>
                <td className="px-2 py-1.5 tnum text-ink-muted">{row.sets}</td>
                <td className="px-2 py-1.5 tnum text-ink-muted">
                  {row.always.length > 0 ? row.always.join(" ") : "—"}
                </td>
                <td className="px-2 py-1.5 tnum text-ink-muted">
                  {row.never.length > 0 ? row.never.join(" ") : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 print:hidden">
        <Button href="/" size="sm">
          {nav("solver")}
        </Button>
        <Link
          href="/kakuro-combinations"
          className="text-sm text-accent underline-offset-2 hover:underline"
        >
          {t("hubTitle")}
        </Link>
      </div>
    </section>
  );
}
