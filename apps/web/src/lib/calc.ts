/**
 * TUT-06: arithmetic is worked out by code, never by the language model. A small, safe parser for
 * what students type: Bangla or English digits, × ÷ − ^ ² ³ ½ √ and brackets. No eval.
 */

const BN = "০১২৩৪৫৬৭৮৯";

export function normalise(expr: string): string {
  return expr
    .replace(/[০-৯]/g, (d) => String(BN.indexOf(d)))
    .replace(/[×✕x](?=\s*[\d(.√])/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/½/g, "(1/2)")
    .replace(/¼/g, "(1/4)")
    .replace(/¾/g, "(3/4)")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/\s+/g, "");
}

/** Evaluates an arithmetic expression; undefined when it isn't one. */
export function calc(input: string): number | undefined {
  const s = normalise(input);
  if (!s || /[^0-9.+\-*/^()√]/.test(s)) return undefined;
  let i = 0;
  const peek = () => s[i];
  function number(): number {
    const m = /^\d*\.?\d+/.exec(s.slice(i));
    if (!m) throw new Error("number");
    i += m[0].length;
    return Number(m[0]);
  }
  function primary(): number {
    if (peek() === "(") {
      i++;
      const v = sum();
      if (peek() !== ")") throw new Error(")");
      i++;
      return v;
    }
    if (peek() === "√") {
      i++;
      return Math.sqrt(power());
    }
    if (peek() === "-") {
      i++;
      return -power();
    }
    return number();
  }
  function power(): number {
    const base = primary();
    if (peek() === "^") {
      i++;
      return base ** power();
    }
    return base;
  }
  function product(): number {
    let v = power();
    for (;;) {
      if (peek() === "*") {
        i++;
        v *= power();
      } else if (peek() === "/") {
        i++;
        v /= power();
      } else if (peek() === "(" || peek() === "√") v *= power();
      else return v;
    }
  }
  function sum(): number {
    let v = product();
    for (;;) {
      if (peek() === "+") {
        i++;
        v += product();
      } else if (peek() === "-") {
        i++;
        v -= product();
      } else return v;
    }
  }
  try {
    const v = sum();
    return i === s.length && Number.isFinite(v) ? v : undefined;
  } catch {
    return undefined;
  }
}

/** Rounds to what a student would write: whole numbers stay whole, others to 3 significant places. */
export function tidy(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return String(Number(n.toPrecision(4)));
}

/**
 * Finds sums in a message: "2 × 5 = 10" (a claim to check) or "৩.৫ × ৪" (something to work out).
 * Needs at least one operator between two numbers, so plain numbers and dates are left alone.
 */
export function findSums(text: string): { expression: string; claimed?: number }[] {
  const out: { expression: string; claimed?: number }[] = [];
  const re = /([\d০-৯.½¼¾√(][\d০-৯.\s+\-−×x*/÷^²³½¼¾√()]*[\d০-৯²³)])(?:\s*=\s*([\-−]?[\d০-৯.]+))?/g;
  for (const m of text.matchAll(re)) {
    const expr = m[1].trim();
    if (!/[+\-−×x*/÷^²³√]/.test(expr.replace(/^[\-−]/, ""))) continue;
    if (calc(expr) === undefined) continue;
    out.push({ expression: expr, claimed: m[2] !== undefined ? calc(m[2]) : undefined });
  }
  return out;
}
