import type { ReactNode } from "react";
import Link from "next/link";

interface Block {
  type: "heading" | "paragraph" | "list" | "table" | "quote" | "callout";
  level?: number;
  text?: string;
  items?: string[];
  rows?: string[][];
  header?: string[];
  ordered?: boolean;
  kind?: "tip" | "mistake";
  blocks?: Block[];
}

function parseTable(lines: string[]): Block {
  const rows = lines
    .filter((line) => !/^\|[\s:|-]+\|$/.test(line.trim()))
    .map((line) =>
      line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim()),
    );
  return { type: "table", header: rows[0], rows: rows.slice(1) };
}

export function parseMarkdown(markdown: string): Block[] {
  const lines = markdown.split("\n");
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let listItems: string[] = [];
  let ordered = false;
  let tableLines: string[] = [];
  let paragraphIsQuote = false;
  let callout: { kind: "tip" | "mistake"; lines: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({
        type: paragraphIsQuote ? "quote" : "paragraph",
        text: paragraph.join(" ").trim(),
      });
      paragraph = [];
      paragraphIsQuote = false;
    }
  };

  const flushList = () => {
    if (listItems.length) {
      blocks.push({ type: "list", items: listItems, ordered });
      listItems = [];
    }
  };

  const flushTable = () => {
    if (tableLines.length) {
      blocks.push(parseTable(tableLines));
      tableLines = [];
    }
  };

  const flushCallout = () => {
    if (callout) {
      blocks.push({
        type: "callout",
        kind: callout.kind,
        blocks: parseMarkdown(callout.lines.join("\n")),
      });
      callout = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (callout) {
      if (line.startsWith(":::") || line.trim() === ":::") {
        flushCallout();
        continue;
      }
      callout.lines.push(line);
      continue;
    }

    const calloutStart = /^:::(tip|mistake)\s*(.*)$/.exec(line.trim());
    if (calloutStart) {
      flushParagraph();
      flushList();
      flushTable();
      callout = { kind: calloutStart[1] as "tip" | "mistake", lines: [] };
      if (calloutStart[2]) callout.lines.push(calloutStart[2]);
      continue;
    }

    if (line.startsWith("|")) {
      flushParagraph();
      flushList();
      tableLines.push(line);
      continue;
    }
    flushTable();

    if (line.trim() === "") {
      flushParagraph();
      flushList();
      continue;
    }

    const headingMatch = /^(#{2,4})\s+(.*)$/.exec(line);
    if (headingMatch) {
      flushParagraph();
      flushList();
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2],
      });
      continue;
    }

    if (line.startsWith("> ")) {
      flushList();
      paragraphIsQuote = true;
      paragraph.push(line.slice(2));
      continue;
    }

    const orderedMatch = /^(\d+)\.\s+(.*)$/.exec(line);
    if (orderedMatch) {
      flushParagraph();
      if (!ordered) {
        flushList();
        ordered = true;
      }
      listItems.push(orderedMatch[2]);
      continue;
    }

    const bulletMatch = /^[-*]\s+(.*)$/.exec(line);
    if (bulletMatch) {
      flushParagraph();
      if (ordered) {
        flushList();
        ordered = false;
      }
      listItems.push(bulletMatch[1]);
      continue;
    }

    if (listItems.length) flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  flushTable();
  flushCallout();

  return blocks;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${index++}`;

    if (token.startsWith("**")) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("[")) {
      const linkMatch = /\[([^\]]+)\]\(([^)]+)\)/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isInternal = href.startsWith("/");
        nodes.push(
          isInternal ? (
            <Link key={key} href={href}>
              {label}
            </Link>
          ) : (
            <a key={key} href={href} rel="noopener noreferrer sponsored">
              {label}
            </a>
          ),
        );
      }
    } else {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

export function Markdown({
  content,
  tipLabel,
  mistakeLabel,
}: {
  content: string;
  tipLabel: string;
  mistakeLabel: string;
}) {
  return (
    <div className="prose-content">
      <Blocks blocks={parseMarkdown(content)} tipLabel={tipLabel} mistakeLabel={mistakeLabel} />
    </div>
  );
}

function Blocks({
  blocks,
  tipLabel,
  mistakeLabel,
}: {
  blocks: Block[];
  tipLabel: string;
  mistakeLabel: string;
}) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `block-${index}`;

        switch (block.type) {
          case "heading": {
            const text = renderInline(block.text ?? "", key);
            if (block.level === 2) return <h2 key={key}>{text}</h2>;
            if (block.level === 3) return <h3 key={key}>{text}</h3>;
            return <h4 key={key}>{text}</h4>;
          }
          case "paragraph":
            return <p key={key}>{renderInline(block.text ?? "", key)}</p>;
          case "quote":
            return (
              <blockquote
                key={key}
                className="my-6 border-s-2 border-accent ps-4 text-ink-muted"
              >
                {renderInline(block.text ?? "", key)}
              </blockquote>
            );
          case "callout": {
            const isTip = block.kind === "tip";
            return (
              <aside
                key={key}
                className={`my-6 rounded-card border p-4 ${
                  isTip ? "border-ok/30 bg-ok/[0.04]" : "border-warn/30 bg-warn/[0.04]"
                }`}
              >
                <p
                  className={`mb-2 text-xs font-semibold uppercase tracking-wide ${
                    isTip ? "text-ok" : "text-warn"
                  }`}
                >
                  {isTip ? tipLabel : mistakeLabel}
                </p>
                <div className="[&_p]:mb-2 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-ink-muted last:[&_p]:mb-0 [&_ul]:mb-0 [&_ul]:text-sm [&_li]:text-ink-muted">
                  <Blocks
                    blocks={block.blocks ?? []}
                    tipLabel={tipLabel}
                    mistakeLabel={mistakeLabel}
                  />
                </div>
              </aside>
            );
          }
          case "list": {
            const items = (block.items ?? []).map((item, itemIndex) => (
              <li key={`${key}-${itemIndex}`}>{renderInline(item, `${key}-${itemIndex}`)}</li>
            ));
            return block.ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>;
          }
          case "table":
            return (
              <div key={key} className="my-6 overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-line">
                      {(block.header ?? []).map((cell, cellIndex) => (
                        <th
                          key={`${key}-h-${cellIndex}`}
                          className="px-3 py-2 text-start font-semibold text-ink"
                        >
                          {renderInline(cell, `${key}-h-${cellIndex}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(block.rows ?? []).map((row, rowIndex) => (
                      <tr
                        key={`${key}-r-${rowIndex}`}
                        className="border-b border-line/60"
                      >
                        {row.map((cell, cellIndex) => (
                          <td
                            key={`${key}-r-${rowIndex}-${cellIndex}`}
                            className="px-3 py-2 text-ink-muted tnum"
                          >
                            {renderInline(cell, `${key}-r-${rowIndex}-${cellIndex}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </>
  );
}

export function extractHeadings(markdown: string): { id: string; text: string }[] {
  const blocks = parseMarkdown(markdown);
  return blocks
    .filter((block) => block.type === "heading" && block.level === 2)
    .map((block) => ({
      id: (block.text ?? "")
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-"),
      text: block.text ?? "",
    }));
}
