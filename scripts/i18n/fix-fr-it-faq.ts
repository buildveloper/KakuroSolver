/**
 * Repairs the FAQ / internalLinks shift in fr and it for kakuro-vs-sudoku.
 *
 * A translation run merged the paragraph before the FAQ into the FAQ array, so
 * question held the closing paragraph, answer held the question, and the third
 * internal link was pushed into a different article's entry.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const dir = join(root, "content", "articles", "i18n");
const SLUG = "kakuro-vs-sudoku";

const FIXES: Record<string, { faq: { question: string; answer: string }[]; links: string[] }> = {
  fr: {
    faq: [
      {
        question: "Le Kakuro est-il plus difficile que le Sudoku ?",
        answer:
          "Ils sont difficiles de manières différentes. Le Sudoku repose sur des motifs positionnels ; le Kakuro sur des combinaisons arithmétiques. La plupart des solveurs trouvent l'arithmétique du Kakuro plus facile au début, et la logique de motifs plus facile ensuite.",
      },
      {
        question: "Les compétences du Sudoku se transfèrent-elles au Kakuro ?",
        answer:
          "En partie. L'élimination de candidats et le raisonnement par singleton caché se transfèrent directement ; la substitution et les motifs de type X-Wing, non, car le Kakuro n'a pas d'équivalent d'une contrainte de ligne partagée.",
      },
    ],
    links: ["Règles du Kakuro", "comment résoudre le Kakuro", "Kakuro vs sommes croisées"],
  },
  it: {
    faq: [
      {
        question: "Il Kakuro è più difficile del Sudoku?",
        answer:
          "Sono difficili in modi diversi. Il Sudoku si basa su schemi posizionali; il Kakuro su combinazioni aritmetiche. Molti solutori trovano l'aritmetica del Kakuro più facile all'inizio e la logica degli schemi più facile in seguito.",
      },
      {
        question: "Le capacità del Sudoku si trasferiscono al Kakuro?",
        answer:
          "In parte. L'eliminazione dei candidati e il ragionamento sui singoli nascosti si trasferiscono direttamente; la sostituzione e gli schemi in stile X-wing no, perché il Kakuro non ha un equivalente di un vincolo di riga condiviso.",
      },
    ],
    links: ["Regole del Kakuro", "come risolvere il Kakuro", "Kakuro vs somme incrociate"],
  },
};

for (const [locale, fix] of Object.entries(FIXES)) {
  const path = join(dir, `${locale}.json`);
  const file = JSON.parse(readFileSync(path, "utf8")) as Record<string, any>;
  const entry = file[SLUG];
  if (!entry) throw new Error(`${locale}: missing ${SLUG}`);
  entry.faq = fix.faq;
  entry.internalLinks = fix.links;
  writeFileSync(path, `${JSON.stringify(file, null, 2)}\n`, "utf8");
  console.log(`${locale}: faq=${entry.faq.length} links=${entry.internalLinks.length}`);
}

// The link pushed past the end of the fr/it entry landed inside another
// article. Report it rather than deleting blindly.
for (const locale of ["fr", "it"]) {
  const file = JSON.parse(readFileSync(join(dir, `${locale}.json`), "utf8")) as Record<string, any>;
  for (const [slug, entry] of Object.entries<any>(file)) {
    const suspicious = (entry.internalLinks ?? []).filter(
      (link: string) => link.length > 120,
    );
    if (suspicious.length) {
      console.log(`${locale}/${slug}: ${suspicious.length} link(s) look like stray prose`);
    }
  }
}

/**
 * `fr/unique-sums-in-kakuro` has the same shift: a 200-character paragraph
 * sits in internalLinks[0], pushing the three real anchors down by one.
 * Restore the anchors the English source expects.
 */
const LINK_FIXES: Record<string, Record<string, string[]>> = {
  fr: {
    "unique-sums-in-kakuro": [
      "la technique de la combinaison unique",
      "tableau des combinaisons de Kakuro",
      "l'échelle des techniques",
    ],
  },
};

for (const [locale, bySlug] of Object.entries(LINK_FIXES)) {
  const path = join(dir, `${locale}.json`);
  const file = JSON.parse(readFileSync(path, "utf8")) as Record<string, any>;
  for (const [slug, links] of Object.entries(bySlug)) {
    file[slug].internalLinks = links;
    console.log(`${locale}/${slug}: links restored to ${links.length}`);
  }
  writeFileSync(path, `${JSON.stringify(file, null, 2)}\n`, "utf8");
}
