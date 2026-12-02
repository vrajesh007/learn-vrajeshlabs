import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from './ThemeContext';

export function Header() {
  const { pathname } = useLocation();
  const { theme, projector, toggleTheme, toggleProjector } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: '/primer', label: 'Day 0 Primer' },
    { to: '/', label: 'System Map' },
    { to: '/ai-setup', label: 'AI Setup' },
    { to: '/faculty', label: 'For Faculty' },
    { to: '/checklists', label: 'Pre-Ship Kit' },
  ];

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <svg className="studio-mark" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <path d="m2 11 14-8 14 8-14 8Z" fill="currentColor" />
            <path d="m2 17 14 8 14-8M2 22l14 8 14-8" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span className="brand__name">Systems Studio</span>
          <span className="brand__sub">Vrajesh Trivedi</span>
        </Link>

        <nav
          className={`header-nav ${menuOpen ? 'is-open' : ''}`}
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const active =
              item.to === '/'
                ? pathname === '/' || pathname.startsWith('/boundary/')
                : pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-controls">
          <a
            className="portfolio-link"
            href="https://vrajeshlabs.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            vrajeshlabs.com
          </a>
          <button
            type="button"
            className={`ctrl-btn ${projector ? 'is-active' : ''}`}
            onClick={toggleProjector}
            aria-pressed={projector}
            title="High-contrast light mode + larger type for lecture projectors"
          >
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 3h14M3 4v8h12V4M9 12v3m-3 1 3-1 3 1" /></svg>
            {projector ? 'Projector on' : 'Projector'}
          </button>
          <button
            type="button"
            className="ctrl-btn ctrl-btn--theme"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'classroom light' : 'dark'} theme`}
          >
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">{theme === 'dark' ? <><circle cx="10" cy="10" r="3.5" /><path d="M10 1v3m0 12v3M1 10h3m12 0h3M4 4l2 2m8 8 2 2M4 16l2-2m8-8 2-2" /></> : <path d="M16.8 12.3A7.4 7.4 0 0 1 7.7 3.2a7.5 7.5 0 1 0 9.1 9.1Z" />}</svg>
          </button>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            Menu
          </button>
        </div>
      </div>
    </header>
  );
}
