import { describe, expect, it } from "vitest";
import { createAnalyzer } from "../src/analyzer.ts";
import { excerpt, highlightParts, highlightRanges } from "../src/highlight.ts";
import { lexicon } from "../src/lexicon/index.ts";

describe("highlight", () => {
  const full = createAnalyzer({ profile: "full", lexicon });

  it("matches Arabic letters, plurals, half-spaces, digits, and glued scripts back to original offsets", () => {
    expect(highlightRanges("كتابهاي قديمي", "کتاب")).toEqual([[0, 7]]);
    expect(highlightRanges("قیمت ۳۰ هزار تومان", "30")).toEqual([[5, 7]]);
    expect(highlightRanges("مي روم به خانه", "می‌روم")).toEqual([[0, 6]]);
    expect(highlightRanges("گوشی آیفون16 پرو", "آیفون ۱۶")).toEqual([[5, 12]]);
    expect(highlightRanges("بررسی مسأله مهم", "مسئله", { analyzer: full })).toEqual([[6, 11]]);
  });

  it("handles emoji and supplementary Unicode characters with exact UTF-16 offsets", () => {
    const text = "😀 كتابهاي قديمي و 👨‍👩‍👧 کتاب";
    const parts = highlightParts(text, "کتاب");
    expect(parts.map((p) => p.text).join("")).toBe(text);
    expect(parts.filter((p) => p.match).map((p) => p.text)).toEqual(["كتابهاي", "کتاب"]);
  });

  it("merges overlapping spans from NFKC presentation-form expansions", () => {
    const text = "درود ﷺ بر شما";
    expect(highlightRanges(text, "صلی الله")).toEqual([[5, 6]]);
    expect(highlightParts(text, "صلی الله")).toEqual([
      { text: "درود ", match: false },
      { text: "ﷺ", match: true },
      { text: " بر شما", match: false },
    ]);
  });

  it("supports prefix matching mode", () => {
    expect(highlightRanges("کتابخانه مرکزی", "کتاب")).toEqual([]);
    expect(highlightRanges("کتابخانه مرکزی", "کتاب", { prefix: true })).toEqual([[0, 8]]);
  });

  it("centers excerpts around the densest cluster of matches without raw HTML", () => {
    const text = `${"کلمه ".repeat(25)}<script>كتابهاي</script> قديمي${" دیگر".repeat(25)}`;
    const parts = excerpt(text, "کتاب قدیمی", { words: 6 });
    expect(parts.some((p) => p.match && p.text === "كتابهاي")).toBe(true);
    expect(parts.some((p) => p.match && p.text === "قديمي")).toBe(true);
    // Plain text parts, never unescaped HTML markup injected by the helper.
    expect(parts.map((p) => p.text).join("")).not.toContain("<mark>");
  });
});
