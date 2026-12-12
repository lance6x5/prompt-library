/**
 * Remembered fills: the last value poured into each {{variable}} name, kept
 * only in this browser (localStorage) so the next fill-in starts where you
 * left off. Never exported, never sent anywhere.
 */
export const FILLS_KEY = 'promptvault.fills';
export const FILLS_LIMIT = 200; // variable names kept
export const FILL_MAX_LENGTH = 4000; // longer values are not remembered

function safeStorage() {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Read the remembered map { name: { value, at } }. Bad data reads as empty. */
export function loadFills(storage = safeStorage()) {
  try {
    const raw = storage?.getItem(FILLS_KEY);
    const data = raw ? JSON.parse(raw) : {};
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

/** Starting values for a list of variable names: remembered value or ''. */
export function initialValues(vars, fills = {}) {
  return Object.fromEntries(vars.map((v) => [v, typeof fills[v]?.value === 'string' ? fills[v].value : '']));
}

/**
 * Merge newly used values into the map. Empty and very long values are
 * skipped; the oldest names are dropped beyond FILLS_LIMIT.
 */
export function mergeFills(fills = {}, values = {}, now = Date.now()) {
  const next = { ...fills };
  for (const [name, value] of Object.entries(values)) {
    const v = String(value ?? '');
    if (!v.trim() || v.length > FILL_MAX_LENGTH) continue;
    next[name] = { value: v, at: now };
  }
  const names = Object.keys(next);
  if (names.length > FILLS_LIMIT) {
    names
      .sort((a, b) => (next[a].at || 0) - (next[b].at || 0))
      .slice(0, names.length - FILLS_LIMIT)
      .forEach((n) => delete next[n]);
  }
  return next;
}

export function saveFills(fills, storage = safeStorage()) {
  try {
    storage?.setItem(FILLS_KEY, JSON.stringify(fills));
  } catch {
    /* storage full or unavailable - fills just won't be remembered */
  }
}

export function clearFills(storage = safeStorage()) {
  try {
    storage?.removeItem(FILLS_KEY);
  } catch {
    /* ignore */
  }
}
