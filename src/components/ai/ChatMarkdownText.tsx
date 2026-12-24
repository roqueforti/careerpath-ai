"use client";

import React from "react";
import Link from "next/link";

function renderInlineMarkdown(
  text: string,
  keyPrefix: string,
  inverse = false
): React.ReactNode[] {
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
        <strong key={key} className={`font-bold ${inverse ? "text-white" : "text-[#172033]"}`}>
          {renderInlineMarkdown(token.slice(2, -2), `${key}-b`, inverse)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className={`rounded-md px-1.5 py-0.5 font-mono text-[0.9em] ${
            inverse
              ? "bg-white/20 text-white"
              : "bg-[#EFF6FF] border border-[#2563EB]/15 text-[#1E40AF]"
          }`}
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]\n]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const linkCls = inverse
          ? "font-semibold text-white underline underline-offset-2 hover:text-[#DBEAFE]"
          : "font-semibold text-[#2563EB] underline underline-offset-2 hover:text-[#1E40AF]";
        if (href.startsWith("/")) {
          nodes.push(
            <Link key={key} href={href} className={linkCls}>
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
              className={linkCls}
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
        <em key={key} className={`italic ${inverse ? "text-white/95" : "text-[#475569]"}`}>
          {renderInlineMarkdown(token.slice(1, -1), `${key}-i`, inverse)}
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
  inverse = false,
}: {
  content: string;
  className?: string;
  inverse?: boolean;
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
          className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#172554] p-3 font-mono text-[11.5px] leading-relaxed text-[#EFF6FF]"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(
        <hr key={`hr-${idx}`} className={inverse ? "border-white/25 my-1" : "border-[#E2E8F0] my-1"} />
      );
      idx++;
      continue;
    }

    // Headings (# .. ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const sizeClass = inverse
        ? "text-sm sm:text-base font-bold text-white"
        : level <= 2
          ? "text-sm sm:text-base font-bold text-[#172033]"
          : "text-xs sm:text-sm font-bold text-[#1E40AF]";
      blocks.push(
        <div key={`h-${idx}`} className={`${sizeClass} pt-1`}>
          {renderInlineMarkdown(text, `h-${idx}`, inverse)}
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
          className={`border-l-2 pl-3 py-1.5 rounded-r-lg ${
            inverse
              ? "border-white/70 bg-white/10 text-white"
              : "border-[#2563EB] bg-[#EFF6FF]/60 text-[#334155]"
          }`}
        >
          {quoteLines.map((ql, qi) => (
            <p key={qi}>{renderInlineMarkdown(ql, `q-${idx}-${qi}`, inverse)}</p>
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
              <span
                className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                  inverse ? "bg-white" : "bg-[#2563EB]"
                }`}
                aria-hidden="true"
              />
              <span className="flex-1 min-w-0">
                {renderInlineMarkdown(item.text, `ul-${idx}-${ii}`, inverse)}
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
              <span
                className={`font-mono text-[11px] font-bold shrink-0 mt-0.5 tabular-nums ${
                  inverse ? "text-[#DBEAFE]" : "text-[#2563EB]"
                }`}
              >
                {item.num}
              </span>
              <span className="flex-1 min-w-0">
                {renderInlineMarkdown(item.text, `ol-${idx}-${ii}`, inverse)}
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
            {renderInlineMarkdown(pl, `p-${idx}-${pi}`, inverse)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className={`space-y-2.5 ${className}`}>{blocks}</div>;
}
