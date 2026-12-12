import { describe, it, expect } from 'vitest';
import { splitTemplate, isLongVariable, extractVariables } from './template.js';
import { labelNumbers, formatLabelNumber, snippetText } from './labels.js';
import { loadFills, initialValues, mergeFills, saveFills, clearFills, FILLS_KEY, FILLS_LIMIT, FILL_MAX_LENGTH } from './fills.js';

function memoryStorage(init = {}) {
  const m = new Map(Object.entries(init));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    has: (k) => m.has(k),
  };
}

describe('splitTemplate (dosage blanks)', () => {
  it('splits text and variables in order', () => {
    expect(splitTemplate('Hi {{name}}, re {{ topic }}.')).toEqual([
      { type: 'text', value: 'Hi ' },
      { type: 'var', name: 'name' },
      { type: 'text', value: ', re ' },
      { type: 'var', name: 'topic' },
      { type: 'text', value: '.' },
    ]);
  });
  it('keeps repeated variables and handles edges', () => {
    expect(splitTemplate('{{a}}{{a}}')).toEqual([
      { type: 'var', name: 'a' },
      { type: 'var', name: 'a' },
    ]);
    expect(splitTemplate('')).toEqual([]);
    expect(splitTemplate('no vars {single} {{ }}')).toEqual([{ type: 'text', value: 'no vars {single} {{ }}' }]);
  });
  it('agrees with extractVariables', () => {
    const body = 'Write {{job_title}} for {{company.type}} about {{job_title}}';
    const names = [...new Set(splitTemplate(body).filter((s) => s.type === 'var').map((s) => s.name))];
    expect(names).toEqual(extractVariables(body));
  });
  it('flags long variables for multi-line fields', () => {
    expect(isLongVariable('text')).toBe(true);
    expect(isLongVariable('code_snippet')).toBe(true);
    expect(isLongVariable('job_title')).toBe(false);
  });
});

describe('label numbers', () => {
  it('numbers prompts oldest first, ties by id', () => {
    const n = labelNumbers([
      { id: 'b', createdAt: 5 },
      { id: 'c', createdAt: 1 },
      { id: 'a', createdAt: 5 },
    ]);
    expect(n.get('c')).toBe(1);
    expect(n.get('a')).toBe(2);
    expect(n.get('b')).toBe(3);
  });
  it('formats with three digits', () => {
    expect(formatLabelNumber(7)).toBe('No. 007');
    expect(formatLabelNumber(1234)).toBe('No. 1234');
  });
});

describe('snippetText', () => {
  it('keeps underscores inside variables (regression: {{job_title}} showed as {{jobtitle}})', () => {
    expect(snippetText('Write a **{{job_title}}** at {{company_type}}.')).toBe('Write a {{job_title}} at {{company_type}}.');
  });
  it('drops Markdown marks and code blocks', () => {
    expect(snippetText('# Title\n- one\n- *two*\n```js\nx()\n```\n> quote')).toBe('Title one two quote');
  });
  it('never cuts a variable in half', () => {
    const s = snippetText('a'.repeat(150) + ' {{a_long_variable_name}} end', 160);
    expect(s.endsWith('…')).toBe(true);
    expect(s).not.toContain('{{a_long');
  });
});

describe('remembered fills', () => {
  it('starts empty and survives bad data', () => {
    expect(loadFills(memoryStorage())).toEqual({});
    expect(loadFills(memoryStorage({ [FILLS_KEY]: 'not json' }))).toEqual({});
    expect(loadFills(memoryStorage({ [FILLS_KEY]: '[1,2]' }))).toEqual({});
    expect(loadFills(null)).toEqual({});
  });
  it('round-trips values and prefills by variable name', () => {
    const s = memoryStorage();
    const fills = mergeFills({}, { tone: 'warm', topic: '' }, 10);
    expect(fills).toEqual({ tone: { value: 'warm', at: 10 } });
    saveFills(fills, s);
    expect(initialValues(['tone', 'topic'], loadFills(s))).toEqual({ tone: 'warm', topic: '' });
    clearFills(s);
    expect(s.has(FILLS_KEY)).toBe(false);
  });
  it('skips very long values and caps the number of names', () => {
    expect(mergeFills({}, { big: 'x'.repeat(FILL_MAX_LENGTH + 1) })).toEqual({});
    let f = {};
    for (let i = 0; i < FILLS_LIMIT + 5; i++) f = mergeFills(f, { [`v${i}`]: 'x' }, i);
    expect(Object.keys(f)).toHaveLength(FILLS_LIMIT);
    expect(f.v0).toBeUndefined();
    expect(f[`v${FILLS_LIMIT + 4}`].value).toBe('x');
  });
});
