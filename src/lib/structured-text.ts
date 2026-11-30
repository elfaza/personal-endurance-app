export type TextStep = {
  label?: string;
  text: string;
  items: string[];
};

const BULLET = /^\s*(?:[-*•–]|\d+[.)])\s+/;

function splitTopLevel(text: string, separator: ";" | ","): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of text) {
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    if (ch === separator && depth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** Split prose into sentences without breaking decimals such as "2.5 kg". */
function sentences(block: string): string[] {
  return block
    .split(/(?<=[.!?])\s+(?=[A-Z0-9“"(])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function toStep(raw: string): TextStep {
  let line = raw.replace(/[.;]+$/, "").trim();
  let label: string | undefined;
  const dash = line.match(/^(.{1,24}?)\s[—–]\s(.+)$/);
  const colon = line.match(/^([^:()]{1,40}):\s+(.+)$/);
  if (dash) {
    label = dash[1];
    line = dash[2];
  } else if (colon) {
    label = colon[1];
    line = colon[2];
  }
  let items = splitTopLevel(line, ";");
  // A leftover ":" means a long lead-in ("If poor sleep, legs heavy: cap at 3 km"), not a list.
  if (items.length < 2 && !line.includes(":")) {
    const commas = splitTopLevel(line, ",");
    items = commas.length >= 3 ? commas : [];
  }
  return items.length >= 2
    ? { label, text: "", items: items.map((i) => i.replace(/[.]+$/, "")) }
    : { label, text: line, items: [] };
}

/**
 * Turns free text into readable steps. Explicit lines or bullet markers are
 * kept as written; a single paragraph is split by sentence, with "Label:" and
 * "a; b; c" structure surfaced as sub-items. The stored text is never changed.
 */
export function parseSteps(value: string | null | undefined): TextStep[] {
  const text = (value ?? "").trim();
  if (!text) return [];
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(BULLET, "").trim())
    .filter(Boolean);
  // Split every line into sentences too, so "a; b. c; d" never swallows the ".".
  // A leading clock time ("05:10–06:20. Warm-up") becomes a label like "05:10 WIB —".
  return lines
    .flatMap((l) =>
      sentences(l.replace(/^(\d{1,2}:\d{2}(?:–\d{1,2}:\d{2})?)\.\s+/, "$1 — ")),
    )
    .map(toStep);
}
