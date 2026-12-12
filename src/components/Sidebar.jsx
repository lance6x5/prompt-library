import { useEffect, useRef } from 'react';
import { filterByView } from '../lib/filter.js';
import { CloseIcon } from './Icons.jsx';
import FeedbackMenu from './FeedbackMenu.jsx';

/** The cabinet: views, category shelves, tag filters (match all / any) and utility pages. */
export default function Sidebar({
  open,
  route,
  prompts,
  categories,
  allTags,
  selectedTags,
  onToggleTag,
  onClearTags,
  tagMode,
  onTagMode,
  version,
  onClose,
}) {
  const closeRef = useRef(null);
  // On phones the cabinet opens as a drawer: move focus into it.
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);
  const isList = route.name === 'list';
  const v = route.view || {};
  const cur = (cond) => (cond ? 'page' : undefined);
  const favCount = prompts.filter((p) => p.favorite).length;
  const recentCount = prompts.filter((p) => p.lastUsedAt).length;
  const exampleCount = filterByView(prompts, { type: 'examples' }).length;
  const uncategorized = prompts.filter((p) => !p.category).length;

  return (
    <nav id="sidebar" className={`sidebar${open ? ' open' : ''}`} aria-label="Library">
      <div className="drawer-head">
        <span className="drawer-title">The cabinet</span>
        <button type="button" ref={closeRef} className="icon-btn drawer-close" onClick={onClose} aria-label="Close the shelves">
          <CloseIcon />
        </button>
      </div>
      <ul className="nav-list views">
        <li>
          <a href="#/" aria-current={cur(isList && v.type === 'all')}>
            <span>All prompts</span> <span className="count">{prompts.length}</span>
          </a>
        </li>
        <li>
          <a href="#/favorites" aria-current={cur(isList && v.type === 'favorites')}>
            <span>Favorites</span> <span className="count">{favCount}</span>
          </a>
        </li>
        <li>
          <a href="#/recent" aria-current={cur(isList && v.type === 'recent')}>
            <span>Recently used</span> <span className="count">{recentCount}</span>
          </a>
        </li>
        <li>
          <a href="#/examples" aria-current={cur(isList && v.type === 'examples')}>
            <span>Examples</span> <span className="count">{exampleCount}</span>
          </a>
        </li>
      </ul>

      <h2 className="nav-heading">Shelves</h2>
      {categories.length ? (
        <ul className="nav-list shelves">
          {categories.map((c) => (
            <li key={c}>
              <a
                href={`#/category/${encodeURIComponent(c)}`}
                aria-current={cur(isList && v.type === 'category' && v.name === c)}
              >
                <span className="drawer-label">{c}</span>{' '}
                <span className="count">{prompts.filter((p) => p.category === c).length}</span>
              </a>
            </li>
          ))}
          {uncategorized > 0 && (
            <li>
              <a href="#/category/" aria-current={cur(isList && v.type === 'category' && v.name === '')}>
                <span className="drawer-label unlabeled">No category</span> <span className="count">{uncategorized}</span>
              </a>
            </li>
          )}
        </ul>
      ) : (
        <p className="nav-empty">Give a prompt a category and it gets its own shelf here.</p>
      )}

      <details className="tag-drawer" open={selectedTags.length > 0 || undefined}>
        <summary>
          <span className="nav-heading as-summary" id="tag-filter-heading">
            Filter by tag
          </span>
          {selectedTags.length > 0 && <span className="count">{selectedTags.length} on</span>}
        </summary>
        <fieldset className="segmented" aria-label="How tags combine">
          <legend className="visually-hidden">How tags combine</legend>
          <label>
            <input type="radio" name="tagmode" checked={tagMode === 'and'} onChange={() => onTagMode('and')} />
            <span>Has all</span>
          </label>
          <label>
            <input type="radio" name="tagmode" checked={tagMode === 'or'} onChange={() => onTagMode('or')} />
            <span>Has any</span>
          </label>
        </fieldset>
        {allTags.length ? (
          <ul className="tag-filter" aria-labelledby="tag-filter-heading">
            {allTags.map((t) => (
              <li key={t}>
                <button
                  type="button"
                  className="chip"
                  aria-pressed={selectedTags.includes(t)}
                  onClick={() => onToggleTag(t)}
                >
                  #{t}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="nav-empty">No tags yet.</p>
        )}
        {selectedTags.length > 0 && (
          <button type="button" className="link-btn small" onClick={onClearTags}>
            Clear tag filter
          </button>
        )}
      </details>

      <h2 className="nav-heading">Back room</h2>
      <ul className="nav-list">
        <li>
          <a href="#/tags" aria-current={cur(route.name === 'tags')}>
            Tags
          </a>
        </li>
        <li>
          <a href="#/data" aria-current={cur(route.name === 'data')}>
            Import / Export
          </a>
        </li>
        <li>
          <a href="#/settings" aria-current={cur(route.name === 'settings')}>
            Settings &amp; AI keys
          </a>
        </li>
        <li>
          <a href="#/about" aria-current={cur(route.name === 'about')}>
            About
          </a>
        </li>
      </ul>
      <div className="show-phone sidebar-feedback">
        <FeedbackMenu version={version} />
      </div>
    </nav>
  );
}
