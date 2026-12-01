import katex from "katex";
import "katex/contrib/mhchem";
import { Fragment, memo } from "react";
import { cn } from "@/lib/utils";

/**
 * Renders text with inline $…$ and display $$…$$ LaTeX (QST-04, MED-02).
 * KaTeX output is generated at render time here; in production the API stores the
 * rendered HTML at save time so low-end phones don't parse LaTeX at all (OFF-01).
 */
const CACHE = new Map<string, string>();

function renderTex(tex: string, display: boolean) {
  const key = `${display ? "D" : "I"}${tex}`;
  let html = CACHE.get(key);
  if (!html) {
    html = katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: "ignore", output: "htmlAndMathml" });
    if (CACHE.size > 2000) CACHE.clear();
    CACHE.set(key, html);
  }
  return html;
}

const TOKEN = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;

function Inline({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("$$") && part.endsWith("$$")) {
          return <span key={i} className="block" dangerouslySetInnerHTML={{ __html: renderTex(part.slice(2, -2), true) }} />;
        }
        if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
          return <span key={i} dangerouslySetInnerHTML={{ __html: renderTex(part.slice(1, -1), false) }} />;
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

export const MathText = memo(function MathText({ text, className, as: Tag = "span" }: { text: string; className?: string; as?: "span" | "p" | "div" }) {
  if (!text.includes("\n")) {
    return (
      <Tag className={className}>
        <Inline text={text} />
      </Tag>
    );
  }
  return (
    <div className={cn("space-y-2", className)}>
      {text.split(/\n{1,}/).map((para, i) => (
        <p key={i}>
          <Inline text={para} />
        </p>
      ))}
    </div>
  );
});

/** A standalone formula in display style. */
export function Formula({ tex, className }: { tex: string; className?: string }) {
  return <span className={cn("block overflow-x-auto", className)} dangerouslySetInnerHTML={{ __html: renderTex(tex, true) }} />;
}
