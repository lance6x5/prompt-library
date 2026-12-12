import FeedbackMenu from './FeedbackMenu.jsx';
import { MenuIcon, PlusIcon, SearchIcon } from './Icons.jsx';

const BASE = import.meta.env.BASE_URL;

/** App header: brand, search, new prompt, feedback, mobile cabinet toggle. */
export default function Header({ searchRef, query, onSearch, navOpen, onToggleNav, version }) {
  return (
    <header className="app-header">
      <button
        type="button"
        className="icon-btn nav-toggle"
        aria-expanded={navOpen}
        aria-controls="sidebar"
        onClick={onToggleNav}
      >
        <MenuIcon />
        <span className="visually-hidden">Shelves and menu</span>
      </button>
      <a href="#/" className="brand" aria-label="Promptvault home">
        <img src={`${BASE}logo.svg`} alt="" width="34" height="34" />
        <span className="brand-text">
          <span className="brand-name">Promptvault</span>
          <span className="brand-tagline">Your best prompts, kept and ready.</span>
        </span>
      </a>
      <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="search-input" className="visually-hidden">
          Search prompts
        </label>
        <SearchIcon className="search-icon" size={18} />
        <input
          id="search-input"
          ref={searchRef}
          type="search"
          placeholder="Search titles, text, tags"
          value={query}
          onChange={(e) => onSearch(e.target.value)}
          autoComplete="off"
          spellCheck="false"
          aria-keyshortcuts="/"
        />
        <kbd className="search-kbd" aria-hidden="true">
          /
        </kbd>
      </form>
      <div className="header-actions">
        <a href="#/new" className="btn primary" title="New prompt (n)" aria-keyshortcuts="n">
          <PlusIcon size={18} />
          <span>
            New<span className="hide-narrow"> prompt</span>
          </span>
        </a>
        <div className="hide-phone">
          <FeedbackMenu version={version} />
        </div>
      </div>
    </header>
  );
}
