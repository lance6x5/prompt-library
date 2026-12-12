import { useEffect, useRef } from 'react';
import { extractVariables } from '../lib/template.js';
import { formatLabelNumber, snippetText } from '../lib/labels.js';
import Blanks from './Blanks.jsx';
import { BottleIcon, StarIcon } from './Icons.jsx';

const TITLES = {
  all: 'All prompts',
  favorites: 'Favorites',
  recent: 'Recently used',
  examples: 'Examples',
};

/** Three empty bottles on a shelf, for the first-run state. */
function EmptyShelf() {
  return (
    <svg className="empty-art" viewBox="0 0 240 120" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M58 22h16M60 22v12c0 2-1 3-3 4-7 4-11 11-11 19v36a6 6 0 0 0 6 6h28a6 6 0 0 0 6-6V57c0-8-4-15-11-19-2-1-3-2-3-4V22" />
        <rect x="52" y="62" width="32" height="20" rx="2" className="empty-art-label" />
        <path d="M112 34h14M114 34v8c0 2-1 3-2 4-5 3-8 8-8 14v33a6 6 0 0 0 6 6h18a6 6 0 0 0 6-6V60c0-6-3-11-8-14-1-1-2-2-2-4v-8" />
        <path d="M160 14h20M163 14v16c0 2-1 3-3 4-9 5-14 13-14 23v36a6 6 0 0 0 6 6h36a6 6 0 0 0 6-6V57c0-10-5-18-14-23-2-1-3-2-3-4V14" />
        <rect x="154" y="62" width="32" height="20" rx="2" className="empty-art-label" />
        <path d="M20 106h200" strokeWidth="3" />
      </g>
    </svg>
  );
}

/** List view with keyboard selection (↑/↓ or j/k, Enter copies). Each prompt is a labelled bottle. */
export default function PromptList({
  view,
  prompts,
  total,
  query,
  selectedIndex,
  onSelect,
  sort,
  onSort,
  selectedTags,
  onClearFilters,
  onUse,
  onToggleFavorite,
  onAddExamples,
  numbers,
  poured,
}) {
  const listRef = useRef(null);
  const title = view.type === 'category' ? view.name || 'No category' : TITLES[view.type];
  const filtered = Boolean(query.trim()) || selectedTags.length > 0;

  // Keep the selected row visible.
  useEffect(() => {
    const el = listRef.current?.querySelector('[data-selected="true"]');
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  if (total === 0) {
    return (
      <section className="empty first-run">
        <EmptyShelf />
        <h1>An empty cabinet</h1>
        <p>
          Keep the prompts you reach for again and again. Mark the parts that change as <code>{'{{blanks}}'}</code>,
          and Promptvault asks for them each time you copy.
        </p>
        <div className="actions center">
          <a className="btn primary" href="#/new">
            Write your first prompt
          </a>
          <button type="button" className="btn" onClick={onAddExamples}>
            Stock the shelves with examples
          </button>
          <a className="btn quiet" href="#/data">
            Import a backup
          </a>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="list-title">
      <div className="list-head">
        <h1 id="list-title">
          {view.type === 'category' && <span className="list-kicker">Shelf: </span>}
          {title} <span className="count">{prompts.length}</span>
        </h1>
        {view.type !== 'recent' && !query.trim() && (
          <label className="inline-field">
            <span>Sort by</span>
            <select value={sort} onChange={(e) => onSort(e.target.value)}>
              <option value="updated">Recently edited</option>
              <option value="created">Newest</option>
              <option value="title">Title A–Z</option>
              <option value="usage">Most used</option>
            </select>
          </label>
        )}
      </div>
      {filtered && (
        <p className="filter-note">
          {query.trim() && (
            <>
              Matching “<strong>{query.trim()}</strong>”.{' '}
            </>
          )}
          {selectedTags.length > 0 && <>Tags: {selectedTags.map((t) => `#${t}`).join(', ')}. </>}
          <button type="button" className="link-btn" onClick={onClearFilters}>
            Clear filters
          </button>
        </p>
      )}
      <p className="hint" id="list-hint">
        <kbd>/</kbd> search · <kbd>↑</kbd>
        <kbd>↓</kbd> choose · <kbd>Enter</kbd> copy · <kbd>n</kbd> new prompt
      </p>

      {view.type === 'examples' && (
        <p className="shelf-note">
          Ready-made prompts to copy, run or adapt, tagged <span className="tag">#example</span>. Many come from the
          public-domain awesome-chatgpt-prompts collection (CC0 1.0); edit them freely.{' '}
          <button type="button" className="link-btn" onClick={onAddExamples}>
            Add any missing examples
          </button>
        </p>
      )}
      {prompts.length === 0 ? (
        <div className="empty no-results">
          {filtered ? (
            <>
              <h2>Nothing on the shelves matches</h2>
              <p>Try fewer words, another tag, or look in all prompts.</p>
              <div className="actions center">
                <button type="button" className="btn" onClick={onClearFilters}>
                  Clear search and filters
                </button>
                <a className="btn quiet" href="#/new">
                  New prompt
                </a>
              </div>
            </>
          ) : view.type === 'recent' ? (
            <>
              <h2>Nothing used yet</h2>
              <p>Copy or run a prompt and it lands here, newest first.</p>
            </>
          ) : view.type === 'favorites' ? (
            <>
              <h2>No favorites yet</h2>
              <p>Star the prompts you use most and they wait for you here.</p>
            </>
          ) : view.type === 'examples' ? (
            <>
              <h2>No example prompts in your library</h2>
              <div className="actions center">
                <button type="button" className="btn" onClick={onAddExamples}>
                  Add the examples
                </button>
              </div>
            </>
          ) : (
            <>
              <h2>This shelf is empty</h2>
              <p>Give a prompt this category to put it here.</p>
            </>
          )}
        </div>
      ) : (
        <ul className="prompt-list" ref={listRef} aria-describedby="list-hint">
          {prompts.map((p, i) => {
            const selected = i === selectedIndex;
            const vars = extractVariables(p.body).length;
            const isPoured = poured?.id === p.id;
            const n = numbers?.get(p.id);
            return (
              <li
                key={p.id}
                className={`label-card${selected ? ' selected' : ''}`}
                data-selected={selected}
                onMouseEnter={() => onSelect(i)}
              >
                {isPoured && <span className="pour" key={poured.n} aria-hidden="true" />}
                <div className="label-body">
                  <p className="label-top">
                    <span className="label-cat">{p.category || 'No category'}</span>
                    {n && <span className="label-no">{formatLabelNumber(n)}</span>}
                  </p>
                  <h2 className="label-title">
                    <a href={`#/prompt/${encodeURIComponent(p.id)}`} className="row-title" onFocus={() => onSelect(i)}>
                      {p.title}
                      {selected && <span className="visually-hidden"> (selected)</span>}
                    </a>
                  </h2>
                  <p className="row-snippet">{p.body.trim() ? <Blanks text={snippetText(p.body)} /> : <em>Empty prompt</em>}</p>
                  <div className="row-meta">
                    {p.tags.map((t) => (
                      <span key={t} className="tag">
                        #{t}
                      </span>
                    ))}
                    {vars > 0 && (
                      <span className="meta-note">
                        {vars} blank{vars === 1 ? '' : 's'}
                      </span>
                    )}
                    {p.usageCount > 0 && <span className="meta-note">used {p.usageCount}×</span>}
                  </div>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-btn star"
                    aria-pressed={p.favorite}
                    aria-label={p.favorite ? `Remove ${p.title} from favorites` : `Add ${p.title} to favorites`}
                    onClick={() => onToggleFavorite(p)}
                  >
                    <StarIcon filled={p.favorite} />
                  </button>
                  <button
                    type="button"
                    className={`btn pour-btn${isPoured ? ' is-pouring' : ''}`}
                    key={isPoured ? `b${poured.n}` : 'b'}
                    onClick={() => onUse(p)}
                    aria-label={vars ? `Fill in and copy ${p.title}` : `Copy ${p.title}`}
                  >
                    <BottleIcon size={18} />
                    <span>{vars ? 'Fill in' : 'Copy'}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
