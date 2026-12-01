/** Plain text for speech: LaTeX markers and commands stripped to something a voice can read. */
export function speakable(s: string, bn: boolean) {
  return s
    .replace(/\$+/g, "")
    .replace(/\\(text|mathrm)\{([^}]*)\}/g, "$2")
    .replace(/\\[dt]?frac\{([^}]*)\}\{([^}]*)\}/g, bn ? "$1 ভাগ $2" : "$1 over $2")
    .replace(/\\times/g, bn ? " গুণ " : " times ")
    .replace(/\^\{?-1\}?/g, bn ? " ইনভার্স " : " inverse ")
    .replace(/\^\{?2\}?/g, bn ? " স্কয়ার " : " squared ")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
