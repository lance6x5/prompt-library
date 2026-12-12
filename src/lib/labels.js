/**
 * Label numbers: every prompt gets a number in the order it joined the
 * library (oldest first; ties broken by id), shown on its label as "No. 14".
 */
export function labelNumbers(prompts = []) {
  const order = [...prompts].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0) || String(a.id).localeCompare(String(b.id)));
  return new Map(order.map((p, i) => [p.id, i + 1]));
}

/** "No. 7" -> "No. 007" style, padded to at least three digits. */
export function formatLabelNumber(n) {
  return `No. ${String(n).padStart(3, '0')}`;
}

/** Plain-text snippet of a prompt body: Markdown marks removed, variables kept intact. */
export function snippetText(body = '', max = 160) {
  const s = String(body)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/(^|\n)\s{0,3}(#{1,6}|>|[-*+]|\d+[.)])\s+/g, '$1')
    .replace(/(\*\*|__|`)/g, '')
    .replace(/(^|[\s(])[*_]([^*_\s][^*_]*)[*_]/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length <= max) return s;
  // Never cut a {{variable}} in half.
  let cut = s.slice(0, max - 1);
  const open = cut.lastIndexOf('{{');
  if (open > cut.lastIndexOf('}}')) cut = cut.slice(0, open);
  return cut.trimEnd() + '…';
}
