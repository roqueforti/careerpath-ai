"use client";

import React from "react";
import Link from "next/link";

function renderInlineMarkdown(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Match **bold**, __bold__, `code`, [label](url), *italic*, or _italic_ safely
  const tokenRegex =
    /(\*\*[^*\n]+?\*\*|__[^_\n]+?__|`[^`\n]+?`|\[[^\]\n]+\]\((?:https?:\/\/|\/)[^\s)]+\)|\*[^*\s][^*\n]*?\*|(?:^|(?<=\s))_[^_\s][^_\n]*?_(?=$|[\s.,!?;:)]))/g;

  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    if ((token.startsWith("**") && token.endsWith("**")) || (token.startsWith("__") && token.endsWith("__"))) {
      nodes.push(
        <strong key={key} className="font-bold text-white">
          {renderInlineMarkdown(token.slice(2, -2), `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded-md bg-white/12 px-1.5 py-0.5 font-mono text-[0.9em] text-[#FDE68A]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]\n]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith("/")) {
          nodes.push(
            <Link
              key={key}
              href={href}
              className="font-semibold text-[#93C5FD] underline underline-offset-2 hover:text-white"
            >
              {label}
            </Link>
          );
        } else {
          nodes.push(
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#93C5FD] underline underline-offset-2 hover:text-white"
            >
              {label}
            </a>
          );
        }
      } else {
        nodes.push(token);
      }
    } else if (
      (token.startsWith("*") && token.endsWith("*")) ||
      (token.startsWith("_") && token.endsWith("_"))
    ) {
      nodes.push(
        <em key={key} className="italic text-[#DBEAFE]">
          {renderInlineMarkdown(token.slice(1, -1), `${key}-i`)}
        </em>
      );
    } else {
      nodes.push(token);
    }

    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }

  return nodes;
}

export function ChatMarkdownText({
  content,
  className = "",
}: {
  content: string;
  className?: string;
}) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let idx = 0;

  while (idx < lines.length) {
    const rawLine = lines[idx];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      idx++;
      continue;
    }

    // Fenced code block ```
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      idx++;
      while (idx < lines.length && !lines[idx].trim().startsWith("```")) {
        codeLines.push(lines[idx]);
        idx++;
      }
      if (idx < lines.length) idx++;
      blocks.push(
        <pre
          key={`code-${idx}`}
          className="overflow-x-auto rounded-xl border border-white/12 bg-[#09111F]/90 p-3 font-mono text-[11.5px] leading-relaxed text-[#DBEAFE]"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${idx}`} className="border-white/14 my-1" />);
      idx++;
      continue;
    }

    // Headings (# .. ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const sizeClass =
        level <= 2 ? "text-sm sm:text-base font-bold text-white" : "text-xs sm:text-sm font-bold text-[#DBEAFE]";
      blocks.push(
        <div key={`h-${idx}`} className={`${sizeClass} pt-1`}>
          {renderInlineMarkdown(text, `h-${idx}`)}
        </div>
      );
      idx++;
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (idx < lines.length && lines[idx].trim().startsWith("> ")) {
        quoteLines.push(lines[idx].trim().slice(2));
        idx++;
      }
      blocks.push(
        <blockquote
          key={`q-${idx}`}
          className="border-l-2 border-[#93C5FD]/60 bg-white/[0.04] pl-3 py-1.5 rounded-r-lg text-white/85"
        >
          {quoteLines.map((ql, qi) => (
            <p key={qi}>{renderInlineMarkdown(ql, `q-${idx}-${qi}`)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered list (-, *, •)
    if (/^\s*[-*•]\s+/.test(rawLine)) {
      const items: Array<{ indent: number; text: string }> = [];
      while (idx < lines.length && /^\s*[-*•]\s+/.test(lines[idx])) {
        const line = lines[idx];
        const leadingSpaces = line.length - line.trimStart().length;
        const text = line.trim().replace(/^[-*•]\s+/, "");
        items.push({ indent: leadingSpaces >= 2 ? 1 : 0, text });
        idx++;
      }
      blocks.push(
        <ul key={`ul-${idx}`} className="space-y-1.5">
          {items.map((item, ii) => (
            <li
              key={ii}
              className={`flex items-start gap-2 ${item.indent > 0 ? "pl-4" : ""}`}
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#93C5FD]" aria-hidden="true" />
              <span className="flex-1 min-w-0">
                {renderInlineMarkdown(item.text, `ul-${idx}-${ii}`)}
              </span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. 2. ...)
    if (/^\s*\d+[.)]\s+/.test(rawLine)) {
      const items: Array<{ num: string; text: string }> = [];
      while (idx < lines.length && /^\s*\d+[.)]\s+/.test(lines[idx])) {
        const line = lines[idx].trim();
        const m = line.match(/^(\d+[.)])\s+(.+)$/);
        if (m) {
          items.push({ num: m[1], text: m[2] });
        }
        idx++;
      }
      blocks.push(
        <ol key={`ol-${idx}`} className="space-y-1.5">
          {items.map((item, ii) => (
            <li key={ii} className="flex items-start gap-2">
              <span className="font-mono text-[11px] font-bold text-[#FDE68A] shrink-0 mt-0.5 tabular-nums">
                {item.num}
              </span>
              <span className="flex-1 min-w-0">
                {renderInlineMarkdown(item.text, `ol-${idx}-${ii}`)}
              </span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Normal paragraph (collect consecutive non-special lines)
    const paraLines: string[] = [];
    while (
      idx < lines.length &&
      lines[idx].trim().length > 0 &&
      !lines[idx].trim().startsWith("```") &&
      !/^(-{3,}|\*{3,})$/.test(lines[idx].trim()) &&
      !/^(#{1,4})\s+/.test(lines[idx].trim()) &&
      !lines[idx].trim().startsWith("> ") &&
      !/^\s*[-*•]\s+/.test(lines[idx]) &&
      !/^\s*\d+[.)]\s+/.test(lines[idx])
    ) {
      paraLines.push(lines[idx].trim());
      idx++;
    }
    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {paraLines.map((pl, pi) => (
          <React.Fragment key={pi}>
            {pi > 0 && <br />}
            {renderInlineMarkdown(pl, `p-${idx}-${pi}`)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className={`space-y-2.5 ${className}`}>{blocks}</div>;
}
