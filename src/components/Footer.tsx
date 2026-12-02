import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div>
          <span className="brand__name">
            Vrajesh <em>Trivedi</em>
          </span>{' '}
          <span>— Interactive CS Systems Curriculum</span>
        </div>
        <div className="site-footer__links">
          <Link to="/primer">Day 0 Primer</Link>
          <Link to="/">System Map</Link>
          <Link to="/ai-setup">AI Setup</Link>
          <Link to="/faculty">For Faculty</Link>
          <Link to="/checklists">Pre-Ship Kit</Link>
          <a href="https://vrajeshlabs.com" target="_blank" rel="noopener noreferrer">
            Portfolio
          </a>
          <a href="https://github.com/vrajesh007" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
