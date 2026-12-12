/**
 * Template variables use the {{variable_name}} syntax.
 * Names may contain letters, digits, underscores, dashes and dots.
 */
const VAR_RE = /\{\{\s*([A-Za-z_][\w.-]*)\s*\}\}/g;

/** Return the unique variable names in order of first appearance. */
export function extractVariables(text = '') {
  const seen = new Set();
  const out = [];
  for (const m of String(text).matchAll(VAR_RE)) {
    if (!seen.has(m[1])) {
      seen.add(m[1]);
      out.push(m[1]);
    }
  }
  return out;
}

/**
 * Replace variables with supplied values. Missing values are left as the
 * original {{placeholder}} so the user can see what still needs filling.
 */
export function fillTemplate(text = '', values = {}) {
  return String(text).replace(VAR_RE, (whole, name) => {
    const v = values[name];
    return v === undefined || v === null || v === '' ? whole : String(v);
  });
}

/** Turn "user_name" into "User name" for form labels. */
export function humanizeVariable(name) {
  const s = String(name).replace(/[_.-]+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Split a template into text and variable segments, in order, so a view can
 * draw each {{variable}} as a blank: [{ type: 'text', value }, { type: 'var', name }].
 */
export function splitTemplate(text = '') {
  const out = [];
  const src = String(text);
  let last = 0;
  for (const m of src.matchAll(VAR_RE)) {
    if (m.index > last) out.push({ type: 'text', value: src.slice(last, m.index) });
    out.push({ type: 'var', name: m[1] });
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push({ type: 'text', value: src.slice(last) });
  return out;
}

/** Variables whose values are usually long (pasted text, code) get a multi-line field. */
export function isLongVariable(name) {
  return /text|body|code|content|notes|document|input|description|draft|data|transcript|diff/i.test(String(name));
}
