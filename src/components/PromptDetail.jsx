import { useEffect, useRef, useState } from 'react';
import { renderMarkdown } from '../lib/markdown.js';
import { extractVariables, humanizeVariable } from '../lib/template.js';
import { promptToMarkdown } from '../lib/prompt.js';
import { formatLabelNumber } from '../lib/labels.js';
import { copyText, formatDate } from '../lib/browser.js';
import { BackIcon, BottleIcon, DuplicateIcon, MarkdownIcon, MoreIcon, PencilIcon, SparkIcon, StarIcon, TrashIcon } from './Icons.jsx';

/** Draw the renderer's {{variable}} marks as dosage blanks (name under a ruled line). */
function withBlanks(html) {
  return html.replace(
    /<span class="md-var">\{\{([A-Za-z_][\w.-]*)\}\}<\/span>/g,
    (_, name) => `<span class="md-var blank" title="{{${name}}}">${humanizeVariable(name)}</span>`
  );
}

/** "More" menu for the less frequent actions (duplicate, Markdown, delete). */
function MoreMenu({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    const onDoc = (e) => {
      if (d?.open && !d.contains(e.target)) d.open = false;
    };
    const onKey = (e) => {
      if (e.key === 'Escape' && d?.open) {
        d.open = false;
        d.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);
  return (
    <details className="more-menu" ref={ref}>
      <summary className="btn">
        <MoreIcon size={18} />
        <span>More</span>
      </summary>
      <div className="more-panel" onClick={() => ref.current && (ref.current.open = false)}>
        {children}
      </div>
    </details>
  );
}

/** Single prompt view: the label, its actions, the prompt with blanks, notes and history. */
export default function PromptDetail({ prompt, number, poured, onUse, onToggleFavorite, onDuplicate, onDelete, onRestore, notify }) {
  const [raw, setRaw] = useState(false);

  if (!prompt) {
    return (
      <section className="empty">
        <h1>Prompt not found</h1>
        <p>It may have been deleted.</p>
        <p>
          <a className="btn" href="#/">
            Back to all prompts
          </a>
        </p>
      </section>
    );
  }

  const vars = extractVariables(prompt.body);
  const copyMd = async () => {
    const ok = await copyText(promptToMarkdown(prompt));
    notify(ok ? 'Copied as Markdown' : 'Copy failed: your browser blocked clipboard access.');
  };
  const isPoured = poured?.id === prompt.id;

  return (
    <article className="detail" aria-labelledby="detail-title">
      <p className="back-link">
        <a href="#/">
          <BackIcon size={16} /> All prompts
        </a>
      </p>

      <header className="detail-label">
        {isPoured && <span className="pour" key={poured.n} aria-hidden="true" />}
        <p className="label-top">
          {prompt.category ? (
            <a className="label-cat" href={`#/category/${encodeURIComponent(prompt.category)}`}>
              {prompt.category}
            </a>
          ) : (
            <span className="label-cat">No category</span>
          )}
          {number && <span className="label-no">{formatLabelNumber(number)}</span>}
        </p>
        <div className="detail-head">
          <h1 id="detail-title">{prompt.title}</h1>
          <button
            type="button"
            className="icon-btn star big"
            aria-pressed={prompt.favorite}
            aria-label={prompt.favorite ? 'Remove from favorites' : 'Add to favorites'}
            onClick={() => onToggleFavorite(prompt)}
          >
            <StarIcon filled={prompt.favorite} size={24} />
          </button>
        </div>
        <div className="row-meta">
          {prompt.tags.map((t) => (
            <span key={t} className="tag">
              #{t}
            </span>
          ))}
          {prompt.model && <span className="meta-note">For {prompt.model}</span>}
        </div>
      </header>

      <div className="actions start detail-actions">
        <button type="button" className="btn primary pour-btn" onClick={() => onUse(prompt)}>
          <BottleIcon size={18} />
          <span>{vars.length ? `Fill in ${vars.length} blank${vars.length === 1 ? '' : 's'} and copy` : 'Copy prompt'}</span>
        </button>
        <button type="button" className="btn" onClick={() => onUse(prompt, true)}>
          <SparkIcon size={18} />
          <span>Run with AI</span>
        </button>
        <a className="btn" href={`#/edit/${encodeURIComponent(prompt.id)}`}>
          <PencilIcon size={18} />
          <span>Edit</span>
        </a>
        <MoreMenu>
          <button type="button" className="menu-item" onClick={() => onDuplicate(prompt)}>
            <DuplicateIcon size={18} /> Duplicate
          </button>
          <button type="button" className="menu-item" onClick={copyMd}>
            <MarkdownIcon size={18} /> Copy as Markdown
          </button>
          <button type="button" className="menu-item danger" onClick={() => onDelete(prompt)}>
            <TrashIcon size={18} /> Delete
          </button>
        </MoreMenu>
      </div>

      <section className="panel prompt-panel" aria-labelledby="prompt-h">
        <div className="panel-head">
          <h2 id="prompt-h">Prompt</h2>
          <button type="button" className="link-btn small" aria-pressed={raw} onClick={() => setRaw((r) => !r)}>
            {raw ? 'Show formatted' : 'Show raw text'}
          </button>
        </div>
        {raw ? (
          <pre className="raw">{prompt.body}</pre>
        ) : (
          // Safe: renderMarkdown escapes all HTML before applying formatting; withBlanks only rewrites its own spans.
          <div className="markdown" dangerouslySetInnerHTML={{ __html: withBlanks(renderMarkdown(prompt.body)) }} />
        )}
        {vars.length > 0 && (
          <p className="meta-note blanks-note">
            Blanks: {vars.map((v) => `{{${v}}}`).join(', ')}
          </p>
        )}
      </section>

      {prompt.notes?.trim() && (
        <section className="panel notes-panel" aria-labelledby="notes-h">
          <h2 id="notes-h">Notes</h2>
          <div className="markdown" dangerouslySetInnerHTML={{ __html: renderMarkdown(prompt.notes) }} />
        </section>
      )}

      <dl className="stats" aria-label="Record">
        <div>
          <dt>Shelved</dt>
          <dd>{formatDate(prompt.createdAt)}</dd>
        </div>
        <div>
          <dt>Last edited</dt>
          <dd>{formatDate(prompt.updatedAt)}</dd>
        </div>
        <div>
          <dt>Used</dt>
          <dd>
            {prompt.usageCount} time{prompt.usageCount === 1 ? '' : 's'}
          </dd>
        </div>
        <div>
          <dt>Last used</dt>
          <dd>{formatDate(prompt.lastUsedAt)}</dd>
        </div>
      </dl>

      <section className="panel" aria-labelledby="history-title">
        <h2 id="history-title">Version history</h2>
        {prompt.history?.length ? (
          <ol className="history">
            {prompt.history.map((h, i) => (
              <li key={`${h.savedAt}-${i}`}>
                <details>
                  <summary>
                    <strong>{h.title}</strong> <span className="meta-note">saved {formatDate(h.savedAt)}</span>
                  </summary>
                  <pre className="raw">{h.body}</pre>
                  <p className="meta-note">
                    {h.category && <>Category: {h.category}. </>}
                    {h.tags?.length > 0 && <>Tags: {h.tags.join(', ')}.</>}
                  </p>
                </details>
                <button type="button" className="btn small" onClick={() => onRestore(prompt, i)}>
                  Restore
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p className="meta-note">No earlier versions yet. Your last 10 edits are kept here.</p>
        )}
      </section>
    </article>
  );
}
