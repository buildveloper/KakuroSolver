/**
 * One-off: adds the comparison table and the "which to start with" section to
 * every translated copy of kakuro-vs-sudoku, mirroring the English structure
 * exactly (tests/unit/i18n-articles.test.ts asserts block, H2 and pipe parity).
 *
 * The prose below is machine translation and is flagged with `reviewTodo` on
 * each entry; docs/i18n-todos.md lists them for human review.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const REVIEW =
  "Machine-translated 2026-12-08 (comparison table + 'which to start with' section); needs human review.";

type Copy = { titleTag: string; metaDescription: string; table: string; section: string };

const COPY: Record<string, Copy> = {
  es: {
    titleTag: "Kakuro vs Sudoku: ¿cuál empezar primero?",
    metaDescription:
      "Kakuro vs Sudoku comparados: cuadrícula y pistas, cómo funcionan los números, dígitos repetidos, la lógica de cada uno y cuál probar primero.",
    table: [
      "| | Kakuro | Sudoku |",
      "|---|---|---|",
      "| Cuadrícula y pistas | Las casillas negras muestran dos totales: la serie a la derecha y la de abajo | Una cuadrícula de 9×9 con algunas casillas ya rellenas y sin totales impresos |",
      "| Cómo funcionan los números | Cada serie de dígitos debe sumar su pista | Los dígitos solo marcan posición; cualquier nueve símbolos distintos servirían igual |",
      "| Repetición de dígitos | Ningún dígito se repite dentro de una misma serie | Ningún dígito se repite en una fila, una columna o un bloque |",
      "| Lógica necesaria | Combinaciones de sumas y cruce de candidatos en cada casilla | Eliminación de candidatos y reconocimiento de patrones |",
      "| Prueba primero esto | Si te van bien la aritmética y los puntos de partida inmediatos | Si prefieres buscar patrones antes que sumar |",
    ].join("\n"),
    section: [
      "## ¿Con cuál deberías empezar?",
      "Si eres nuevo en ambos, empieza por la restricción que te resulte natural. Las dos primeras sesiones dicen más que cualquier comparación.",
      "- **Empieza con Kakuro** si la aritmética te resulta cómoda y te gusta un puzle que ofrece colocaciones forzadas de inmediato. Abre el [solucionador gratuito de Kakuro](/) con una cuadrícula de 7×7, o consulta un total en las [tablas de combinaciones](/kakuro-combinations) y comprueba si el razonamiento encaja.",
      "- **Empieza con Sudoku** si prefieres buscar patrones antes que sumar. Aquí nada resultará desconocido: filas, columnas y bloques, sin aritmética.",
      "- **Si ya resuelves uno**, prueba el otro durante una semana antes de decidir. La restricción desconocida se disipa antes de lo que se cree.",
      "Elijas lo que elijas, aprende primero las reglas. Las [reglas del Kakuro](/learn/kakuro-rules) son breves, y las [tablas de combinaciones](/kakuro-combinations) eliminan la consulta que ralentiza la primera semana.",
    ].join("\n\n"),
  },
  fr: {
    titleTag: "Kakuro vs Sudoku : par lequel commencer ?",
    metaDescription:
      "Kakuro et Sudoku comparés : grille et indices, rôle des chiffres, répétitions, logique de chacun et par lequel commencer.",
    table: [
      "| | Kakuro | Sudoku |",
      "|---|---|---|",
      "| Grille et indices | Les cases noires affichent deux totaux : la série à droite et celle du dessous | Une grille 9×9 avec quelques cases déjà remplies, sans totaux imprimés |",
      "| Rôle des chiffres | Chaque série de chiffres doit totaliser son indice | Les chiffres n'indiquent qu'une position ; neuf symboles distincts joueraient le même rôle |",
      "| Répétition des chiffres | Aucun chiffre ne se répète dans une même série | Aucun chiffre ne se répète dans une ligne, une colonne ou un bloc |",
      "| Logique nécessaire | Combinaisons de sommes et croisement des candidats à chaque case | Élimination de candidats et reconnaissance de motifs |",
      "| À essayer en premier | Si l'arithmétique et les points de départ immédiats vous parlent | Si vous préférez repérer des motifs plutôt qu'additionner |",
    ].join("\n"),
    section: [
      "## Par lequel commencer ?",
      "Si les deux sont nouveaux pour vous, commencez par la contrainte qui vous semble naturelle. Les deux premières séances en disent plus que n'importe quelle comparaison.",
      "- **Commencez par le Kakuro** si l'arithmétique vous met à l'aise et que vous aimez un puzzle qui offre aussitôt des placements forcés. Ouvrez le [solveur de Kakuro gratuit](/) avec une grille 7×7, ou lisez un total dans les [tables de combinaisons](/kakuro-combinations) et voyez si le raisonnement fait tilt.",
      "- **Commencez par le Sudoku** si vous préférez repérer des motifs plutôt qu'additionner. Rien ici ne vous sera étranger : lignes, colonnes et blocs, sans arithmétique.",
      "- **Si vous pratiquez déjà l'un**, essayez l'autre une semaine avant de trancher. La contrainte inconnue s'estompe plus vite qu'on ne le croit.",
      "Quel que soit votre choix, apprenez d'abord les règles. Les [règles du Kakuro](/learn/kakuro-rules) sont courtes, et les [tables de combinaisons](/kakuro-combinations) suppriment la recherche qui ralentit la première semaine.",
    ].join("\n\n"),
  },
  de: {
    titleTag: "Kakuro vs. Sudoku: Womit anfangen?",
    metaDescription:
      "Kakuro und Sudoku im Vergleich: Gitter und Hinweise, Rolle der Zahlen, Wiederholungen, die nötige Logik und womit man beginnt.",
    table: [
      "| | Kakuro | Sudoku |",
      "|---|---|---|",
      "| Gitter und Hinweise | Schwarze Zellen zeigen zwei Summen: die Reihe rechts und die darunter | Ein 9×9-Gitter mit einigen vorausgefüllten Zellen, ohne aufgedruckte Summen |",
      "| Rolle der Zahlen | Jede Zahlenreihe muss ihre Hinweissumme ergeben | Die Ziffern markieren nur Positionen; neun beliebige verschiedene Symbole wären gleichwertig |",
      "| Wiederholte Ziffern | Innerhalb einer Reihe wiederholt sich keine Ziffer | In einer Zeile, Spalte oder einem Block wiederholt sich keine Ziffer |",
      "| Nötige Logik | Summenkombinationen und Kandidatenschnitt an jeder Zelle | Kandidatenausschluss und Mustererkennung |",
      "| Womit zuerst anfangen | Wenn Rechnen und sofortige Zwangszüge zusagen | Wenn Sie lieber Muster suchen als addieren |",
    ].join("\n"),
    section: [
      "## Womit sollte man anfangen?",
      "Wenn beide neu für Sie sind, beginnen Sie mit der Bedingung, die Ihnen natürlich liegt. Die ersten beiden Sitzungen sagen mehr als jeder Vergleich.",
      "- **Beginnen Sie mit Kakuro**, wenn Ihnen Rechnen liegt und Sie ein Rätsel mögen, das sofort Zwangszüge liefert. Öffnen Sie den [kostenlosen Kakuro-Löser](/) mit einem 7×7-Gitter oder lesen Sie eine Summe in den [Kombinationstabellen](/kakuro-combinations) nach und prüfen Sie, ob die Denkweise klickt.",
      "- **Beginnen Sie mit Sudoku**, wenn Sie lieber Muster suchen als addieren. Hier ist nichts ungewohnt: Zeilen, Spalten und Blöcke, ohne Arithmetik.",
      "- **Wenn Sie bereits eines lösen**, probieren Sie das andere eine Woche lang aus, bevor Sie sich entscheiden. Die unbekannte Bedingung verliert schneller an Reiz, als man denkt.",
      "Was Sie auch wählen: Lernen Sie zuerst die Regeln. Die [Kakuro-Regeln](/learn/kakuro-rules) sind kurz, und die [Kombinationstabellen](/kakuro-combinations) ersparen das Nachschlagen, das die erste Woche bremst.",
    ].join("\n\n"),
  },
  pt: {
    titleTag: "Kakuro vs Sudoku: por qual começar?",
    metaDescription:
      "Kakuro e Sudoku comparados: grade e pistas, como os números funcionam, repetições, a lógica de cada um e por qual começar.",
    table: [
      "| | Kakuro | Sudoku |",
      "|---|---|---|",
      "| Grade e pistas | As células pretas mostram dois totais: a sequência à direita e a de baixo | Uma grade 9×9 com algumas células já preenchidas e sem totais impressos |",
      "| Como os números funcionam | Cada sequência de dígitos deve somar a sua pista | Os dígitos apenas marcam posição; quaisquer nove símbolos distintos serviriam |",
      "| Repetição de dígitos | Nenhum dígito se repete dentro de uma mesma sequência | Nenhum dígito se repete numa linha, coluna ou bloco |",
      "| Lógica necessária | Combinações de somas e cruzamento de candidatos em cada célula | Eliminação de candidatos e reconhecimento de padrões |",
      "| Experimente primeiro | Se a aritmética e os pontos de partida imediatos lhe agradam | Se prefere procurar padrões a somar |",
    ].join("\n"),
    section: [
      "## Por qual você deve começar?",
      "Se ambos são novos para você, comece pela restrição que lhe parecer natural. As duas primeiras sessões dizem mais do que qualquer comparação.",
      "- **Comece pelo Kakuro** se a aritmética for confortável e gostar de um puzzle que oferece colocações forçadas de imediato. Abra o [solucionador de Kakuro gratuito](/) com uma grade 7×7, ou leia um total nas [tabelas de combinações](/kakuro-combinations) e veja se o raciocínio encaixa.",
      "- **Comece pelo Sudoku** se preferir procurar padrões a somar. Nada aqui será estranho: linhas, colunas e blocos, sem aritmética.",
      "- **Se já resolve um**, experimente o outro durante uma semana antes de decidir. A restrição desconhecida desaparece mais depressa do que se espera.",
      "Seja qual for a escolha, aprenda primeiro as regras. As [regras do Kakuro](/learn/kakuro-rules) são curtas, e as [tabelas de combinações](/kakuro-combinations) eliminam a consulta que trava a primeira semana.",
    ].join("\n\n"),
  },
  it: {
    titleTag: "Kakuro vs Sudoku: da quale iniziare?",
    metaDescription:
      "Kakuro e Sudoku a confronto: griglia e indizi, come funzionano i numeri, ripetizioni, la logica di ciascuno e da quale iniziare.",
    table: [
      "| | Kakuro | Sudoku |",
      "|---|---|---|",
      "| Griglia e indizi | Le caselle nere mostrano due totali: la serie a destra e quella sotto | Una griglia 9×9 con alcune caselle già riempite e senza totali stampati |",
      "| Come funzionano i numeri | Ogni serie di cifre deve sommare il proprio indizio | Le cifre indicano solo la posizione; nove simboli distinti qualsiasi avrebbero lo stesso ruolo |",
      "| Ripetizione delle cifre | Nessuna cifra si ripete dentro una stessa serie | Nessuna cifra si ripete in una riga, una colonna o un blocco |",
      "| Logica necessaria | Combinazioni di somme e incrocio dei candidati in ogni casella | Eliminazione dei candidati e riconoscimento di schemi |",
      "| Prova prima questo | Se l'aritmetica e i punti di partenza immediati vi convincono | Se preferite cercare schemi invece di sommare |",
    ].join("\n"),
    section: [
      "## Da quale dovreste iniziare?",
      "Se entrambi sono nuovi per voi, iniziate dal vincolo che vi sembra naturale. Le prime due sessioni dicono più di qualsiasi confronto.",
      "- **Iniziate dal Kakuro** se l'aritmetica vi è comoda e vi piace un puzzle che offre subito collocazioni obbligate. Aprite il [risolutore di Kakuro gratuito](/) con una griglia 7×7, oppure leggete un totale nelle [tabelle di combinazioni](/kakuro-combinations) e verificate se il ragionamento scatta.",
      "- **Iniziate dal Sudoku** se preferite cercare schemi invece di sommare. Qui nulla sarà estraneo: righe, colonne e blocchi, senza aritmetica.",
      "- **Se già risolvete uno**, provate l'altro per una settimana prima di decidere. Il vincolo sconosciuto svanisce più in fretta di quanto si creda.",
      "Qualunque scegliate, imparate prima le regole. Le [regole del Kakuro](/learn/kakuro-rules) sono brevi, e le [tabelle di combinazioni](/kakuro-combinations) eliminano la consultazione che rallenta la prima settimana.",
    ].join("\n\n"),
  },
  nl: {
    titleTag: "Kakuro vs Sudoku: waar begin je?",
    metaDescription:
      "Kakuro en Sudoku vergeleken: raster en aanwijzingen, hoe de cijfers werken, herhaling, de logica van elk en waar je begint.",
    table: [
      "| | Kakuro | Sudoku |",
      "|---|---|---|",
      "| Raster en aanwijzingen | Zwarte vakken tonen twee totalen: de rij rechts en die eronder | Een 9×9-raster met enkele al gevulde vakken, zonder gedrukte totalen |",
      "| Hoe de cijfers werken | Elke cijferreeks moet op haar aanwijzing uitkomen | De cijfers geven alleen positie aan; negen willekeurige verschillende symbolen zouden hetzelfde doen |",
      "| Herhalende cijfers | Binnen één reeks herhaalt geen cijfer zich | In een rij, kolom of blok herhaalt geen cijfer zich |",
      "| Benodigde logica | Somcombinaties en het kruisen van kandidaten per vak | Kandidaten wegstrepen en patronen herkennen |",
      "| Probeer dit eerst | Als rekenen en meteen dwingende zetten je liggen | Als je liever patronen zoekt dan optelt |",
    ].join("\n"),
    section: [
      "## Waar zou je mee beginnen?",
      "Ben je nieuw in beide, begin dan met de beperking die je vanzelf ligt. De eerste twee sessies zeggen meer dan welke vergelijking ook.",
      "- **Begin met Kakuro** als rekenen je goed afgaat en je een puzzel wilt die meteen dwingende plaatsingen geeft. Open de [gratis Kakuro-oplosser](/) met een 7×7-raster, of lees een totaal op in de [combinatietabellen](/kakuro-combinations) en kijk of de redenering klikt.",
      "- **Begin met Sudoku** als je liever patronen zoekt dan optelt. Niets hier is onbekend: rijen, kolommen en blokken, zonder rekenwerk.",
      "- **Los je er al één op**, probeer de andere dan een week voordat je kiest. De onbekende beperking verdwijnt sneller dan je denkt.",
      "Wat je ook kiest, leer eerst de regels. De [Kakuro-regels](/learn/kakuro-rules) zijn kort, en de [combinatietabellen](/kakuro-combinations) nemen het opzoeken weg dat de eerste week vertraagt.",
    ].join("\n\n"),
  },
  ja: {
    titleTag: "Kakuro と Sudoku：どちらから始める？",
    metaDescription:
      "Kakuro と Sudoku を比較。マスとヒント、数字の役割、重複のルール、それぞれに必要な論理、そして先に始めるべき方。",
    table: [
      "| | Kakuro | Sudoku |",
      "|---|---|---|",
      "| マスとヒント | 黒マスに 2 つの合計が印刷される（右へ進む列と下へ進む列） | 9×9 のマスにいくつか数字が入っており、合計は印刷されない |",
      "| 数字の役割 | 各列の数字の合計がヒントと一致しなければならない | 数字は位置を示すだけで、9 種類の別の記号でも同じように解ける |",
      "| 数字の重複 | 同じ列の中で数字は重複しない | 同じ行・列・ブロックの中で数字は重複しない |",
      "| 必要な論理 | 合計の組み合わせと、各マスでの候補の交差 | 候補の除外とパターンの認識 |",
      "| 先に試すべき方 | 暗算が苦でなく、すぐに確定する配置が欲しいなら | 足し算よりパターン探しが好きなら |",
    ].join("\n"),
    section: [
      "## どちらから始めるべきか",
      "どちらも初めてなら、自分にとって自然に感じる制約から始めてください。最初の 2 回で、どんな比較よりも多くのことがわかります。",
      "- **カックロから始める**：暗算が苦でなく、すぐに確定する配置が欲しい場合に向いています。[無料のカックロソルバー](/) を 7×7 で開くか、[組み合わせ表](/kakuro-combinations)で合計を 1 つ読み、考え方が噛み合うか試してください。",
      "- **数独から始める**：足し算よりパターン探しが好きな場合に向いています。行・列・ブロックだけで、算術は使いません。",
      "- **すでに片方を解いている場合**は、決める前に 1 週間もう片方を試してください。慣れない制約は思ったより早く気にならなくなります。",
      "どちらを選んでも、まずルールを覚えてください。[カックロのルール](/learn/kakuro-rules)は短く、[組み合わせ表](/kakuro-combinations)があれば最初の 1 週間の照合作業を省けます。",
    ].join("\n\n"),
  },
  ko: {
    titleTag: "카쿠로 vs 스도쿠: 무엇부터 시작할까?",
    metaDescription:
      "카쿠로와 스도쿠 비교: 격자와 힌트, 숫자의 역할, 중복 규칙, 각각 필요한 논리, 그리고 먼저 시작할 퍼즐.",
    table: [
      "| | 카쿠로 | 스도쿠 |",
      "|---|---|---|",
      "| 격자와 힌트 | 검은 칸에 두 개의 합계가 적힌다(오른쪽 열과 아래 열) | 9×9 격자에 몇 칸이 미리 채워져 있고 합계는 없다 |",
      "| 숫자의 역할 | 각 열의 숫자 합이 힌트와 같아야 한다 | 숫자는 위치만 표시하며, 다른 기호 아홉 개로 바꿔도 같다 |",
      "| 숫자 중복 | 같은 열 안에서 숫자는 중복되지 않는다 | 같은 행·열·블록 안에서 숫자는 중복되지 않는다 |",
      "| 필요한 논리 | 합의 조합과 각 칸에서 후보의 교차 | 후보 제거와 패턴 인식 |",
      "| 먼저 해볼 것 | 암산이 편하고 바로 확정되는 배치가 좋다면 | 더하기보다 패턴 찾기가 좋다면 |",
    ].join("\n"),
    section: [
      "## 무엇부터 시작해야 할까?",
      "둘 다 처음이라면 자신에게 자연스러운 제약부터 시작하세요. 처음 두 번의 풀이가 어떤 비교보다 많은 것을 알려줍니다.",
      "- **카쿠로부터 시작하세요.** 암산이 편하고 바로 확정되는 배치를 좋아한다면 맞습니다. [무료 카쿠로 솔버](/)를 7×7로 열거나 [조합 표](/kakuro-combinations)에서 합계 하나를 읽고 사고방식이 맞는지 확인해 보세요.",
      "- **스도쿠부터 시작하세요.** 더하기보다 패턴 찾기를 좋아한다면 맞습니다. 행·열·블록만 있고 산술은 없습니다.",
      "- **한쪽을 이미 푼다면**, 결정하기 전에 일주일 동안 다른쪽을 시도해 보세요. 낯선 제약은 생각보다 빨리 익숙해집니다.",
      "무엇을 고르든 규칙을 먼저 익히세요. [카쿠로 규칙](/learn/kakuro-rules)은 짧고, [조합 표](/kakuro-combinations)가 첫 주의 조회 작업을 줄여 줍니다.",
    ].join("\n\n"),
  },
  "zh-CN": {
    titleTag: "Kakuro 与 Sudoku：先玩哪一个？",
    metaDescription:
      "Kakuro 与 Sudoku 对比：网格与提示、数字的作用、重复规则、各自需要的逻辑，以及先尝试哪一个。",
    table: [
      "| | Kakuro | Sudoku |",
      "|---|---|---|",
      "| 网格与提示 | 黑格印有两个合计：向右的序列和向下的序列 | 9×9 网格，部分格子已填好，没有印出合计 |",
      "| 数字的作用 | 每个序列的数字之和必须等于其提示 | 数字只表示位置，换成任意九个不同符号也一样 |",
      "| 数字重复 | 同一序列内数字不重复 | 同一行、列或宫格内数字不重复 |",
      "| 所需逻辑 | 和的组合，以及每个格子的候选数字交叉 | 排除候选数字与识别模式 |",
      "| 先试哪一个 | 如果你不怕心算，并喜欢立刻有强制落子 | 如果你更愿意找模式而不是做加法 |",
    ].join("\n"),
    section: [
      "## 你应该从哪一个开始？",
      "如果两者都是第一次玩，就从你觉得更自然的约束开始。前两次尝试比任何比较都更能说明问题。",
      "- **先从 Kakuro 开始**：如果你对心算不排斥，并且喜欢马上就能确定落子的谜题。用 7×7 打开[免费 Kakuro 解题器](/)，或在[组合表](/kakuro-combinations)里读一个合计，看看这种思路是否顺手。",
      "- **先从 Sudoku 开始**：如果你更愿意找模式而不是做加法。这里没有陌生规则：行、列和宫格，不做算术。",
      "- **如果已经会其中一种**，先尝试另一种一周再做决定。陌生的约束消失得比想象中快。",
      "无论选哪一个，都先学会规则。[Kakuro 规则](/learn/kakuro-rules)很短，而[组合表](/kakuro-combinations)能省掉拖慢第一周的查表工作。",
    ].join("\n\n"),
  },
};

const SLUG = "kakuro-vs-sudoku";
const root = process.cwd();
const dir = join(root, "content", "articles", "i18n");

for (const [locale, copy] of Object.entries(COPY)) {
  const path = join(dir, `${locale}.json`);
  const file = JSON.parse(readFileSync(path, "utf8")) as Record<string, any>;
  const entry = file[SLUG];
  if (!entry) {
    console.log(`${locale}: no ${SLUG} entry, skipped`);
    continue;
  }

  const blocks = entry.body.split("\n\n");
  const lastHeading = blocks.reduce(
    (found, block, index) => (block.startsWith("## ") ? index : found),
    -1,
  );
  if (lastHeading < 1) throw new Error(`${locale}: no closing H2 found`);

  const withTable = [...blocks.slice(0, 1), copy.table, ...blocks.slice(1)];
  const heading = withTable.reduce(
    (found, block, index) => (block.startsWith("## ") ? index : found),
    -1,
  );
  // English keeps this section as four blocks: the heading, the intro, one
  // block holding all the bullets, and the closing line. Mirror that exactly,
  // because tests/unit/i18n-articles compares block counts against English.
  const parts = copy.section.split("\n\n");
  const section = [
    parts[0],
    parts[1],
    parts.slice(2, -1).join("\n"),
    parts[parts.length - 1],
  ].join("\n\n");

  const next = [
    ...withTable.slice(0, heading),
    section,
    ...withTable.slice(heading),
  ];

  entry.titleTag = copy.titleTag;
  entry.metaDescription = copy.metaDescription;
  entry.body = next.join("\n\n");
  entry.reviewTodo = REVIEW;

  writeFileSync(path, `${JSON.stringify(file, null, 2)}\n`, "utf8");

  const pipe = (entry.body.match(/^\|/gm) ?? []).length;
  const h2 = (entry.body.match(/^## /gm) ?? []).length;
  const blockCount = entry.body.split(/\n\n+/).filter((b: string) => b.trim()).length;
  console.log(`${locale}: blocks=${blockCount} h2=${h2} pipes=${pipe}`);
}
