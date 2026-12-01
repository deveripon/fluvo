/* Spelling-tolerant matching for Bangla and English text (SRC-01, TUT-04, PHO-02). */

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
/**
 * Folds the spellings students mix up into one form, so a search finds the word however it was
 * typed: long and short vowel signs, the three sibilants, the two n's, ড়/র, chandrabindu, khanda ta.
 */
export function fold(text: string) {
  return text
    .toLowerCase()
    .normalize("NFC")
    .replace(/[‌‍]/g, "")
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
    .replace(/ী/g, "ি")
    .replace(/ূ/g, "ু")
    .replace(/ঈ/g, "ই")
    .replace(/ঊ/g, "উ")
    .replace(/[ষস]/g, "শ")
    .replace(/ণ/g, "ন")
    .replace(/[ড়ঢ়]/g, "র")
    .replace(/য়/g, "য")
    .replace(/ৎ/g, "ত")
    .replace(/ং/g, "ঙ")
    .replace(/ঁ/g, "")
    .replace(/্/g, "");
}

export function within1(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/** Words of a text after folding, without the short joiners that match everything. */
export function words(text: string): string[] {
  return fold(text)
    .split(/[\s,।?!.()“”"'$\\{}:;=+\-*/×÷]+/)
    .filter((w) => w.length >= 2);
}
