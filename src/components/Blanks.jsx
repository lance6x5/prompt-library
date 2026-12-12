import { humanizeVariable, splitTemplate } from '../lib/template.js';

/**
 * Prompt text with every {{variable}} drawn as a dosage blank: a ruled line
 * with the variable's name under it, or the filled-in value once there is one.
 * `onPick(name)` makes blanks clickable (pointer convenience; fields stay the
 * keyboard path), `active` highlights one variable's blanks.
 */
export default function Blanks({ text, values, onPick, active }) {
  return splitTemplate(text).map((seg, i) => {
    if (seg.type === 'text') return <span key={i}>{seg.value}</span>;
    const value = values ? String(values[seg.name] ?? '') : '';
    const filled = value.trim() !== '';
    const cls = `blank${filled ? ' filled' : ''}${active === seg.name ? ' active' : ''}`;
    const label = humanizeVariable(seg.name);
    const content = filled ? value : label;
    if (onPick) {
      return (
        <span
          key={i}
          className={cls}
          data-var={seg.name}
          title={`{{${seg.name}}}`}
          onClick={() => onPick(seg.name)}
        >
          {content}
        </span>
      );
    }
    return (
      <span key={i} className={cls} data-var={seg.name} title={`{{${seg.name}}}`}>
        {content}
      </span>
    );
  });
}
