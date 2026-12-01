import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from './ThemeContext';

export function Header() {
  const { pathname } = useLocation();
  const { theme, projector, toggleTheme, toggleProjector } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'System Map' },
    { to: '/ai-setup', label: 'AI Setup' },
    { to: '/faculty', label: 'For Faculty' },
    { to: '/checklists', label: 'Pre-Ship Kit' },
  ];

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <span className="brand__name">
            Vrajesh <em>Trivedi</em>
          </span>
          <span className="brand__sub">Systems Studio</span>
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
            {projector ? 'Projector On' : 'Projector'}
          </button>
          <button
            type="button"
            className="ctrl-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'classroom light' : 'dark'} theme`}
          >
            {theme === 'dark' ? 'Light' : 'Dark'}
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
