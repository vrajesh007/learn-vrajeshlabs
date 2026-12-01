import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BOUNDARIES, type BoundaryMeta } from '../data/curriculum';

interface NodePos {
  slug: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const NODE_POSITIONS: NodePos[] = [
  { slug: 'browser', x: 24, y: 28, w: 208, h: 78 },
  { slug: 'network', x: 280, y: 28, w: 224, h: 78 },
  { slug: 'identity', x: 552, y: 28, w: 220, h: 78 },
  { slug: 'packaging', x: 24, y: 168, w: 208, h: 78 },
  { slug: 'ai-review', x: 280, y: 168, w: 224, h: 78 },
  { slug: 'data', x: 552, y: 168, w: 220, h: 78 },
  { slug: 'deployment', x: 280, y: 304, w: 224, h: 78 },
];

const EDGES: { from: string; to: string; path: string; label?: string; lx?: number; ly?: number; dashed?: boolean }[] = [
  { from: 'browser', to: 'network', path: 'M 232 67 L 280 67', label: 'HTTP', lx: 256, ly: 58 },
  { from: 'network', to: 'identity', path: 'M 504 67 L 552 67', label: 'Cookie', lx: 528, ly: 58 },
  { from: 'identity', to: 'ai-review', path: 'M 662 106 L 662 136 L 392 136 L 392 168' },
  { from: 'ai-review', to: 'data', path: 'M 504 207 L 552 207', label: 'SQL', lx: 528, ly: 198 },
  { from: 'packaging', to: 'browser', path: 'M 128 168 L 128 106', label: 'dist/', lx: 152, ly: 141, dashed: true },
  { from: 'packaging', to: 'deployment', path: 'M 128 246 L 128 343 L 280 343', label: 'CI / build', lx: 195, ly: 334, dashed: true },
  { from: 'ai-review', to: 'deployment', path: 'M 392 246 L 392 304', label: 'Release', lx: 424, ly: 279 },
  { from: 'data', to: 'deployment', path: 'M 662 246 L 662 343 L 504 343', label: 'Migrations', lx: 586, ly: 334, dashed: true },
];

export function SystemMap() {
  const [selectedSlug, setSelectedSlug] = useState<string>('identity');
  const navigate = useNavigate();

  const selected: BoundaryMeta =
    BOUNDARIES.find((b) => b.slug === selectedSlug) ?? BOUNDARIES[0];

  return (
    <div className="sysmap-shell">
      <div className="sysmap-canvas-wrap">
        <svg
          className="sysmap-svg"
          viewBox="0 0 796 410"
          role="img"
          aria-label="CampusHub 7 System Boundaries architecture map"
        >
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
            </marker>
          </defs>

          {EDGES.map((edge, idx) => {
            const active = edge.from === selectedSlug || edge.to === selectedSlug;
            return (
              <g key={idx}>
                <path
                  d={edge.path}
                  className={`sysmap-edge ${active ? 'sysmap-edge--active' : ''} ${
                    edge.dashed ? 'sysmap-edge--dashed' : ''
                  }`}
                />
                {edge.label && edge.lx && edge.ly && (
                  <text
                    x={edge.lx}
                    y={edge.ly}
                    textAnchor="middle"
                    className="sysmap-node__sub"
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}

          {NODE_POSITIONS.map((pos) => {
            const meta = BOUNDARIES.find((b) => b.slug === pos.slug);
            if (!meta) return null;
            const isSelected = meta.slug === selectedSlug;
            return (
              <g
                key={meta.slug}
                className={`sysmap-node ${isSelected ? 'is-selected' : ''}`}
                tabIndex={0}
                role="button"
                aria-label={`Boundary ${meta.number}: ${meta.title}. Click to open interactive studio.`}
                onMouseEnter={() => setSelectedSlug(meta.slug)}
                onFocus={() => setSelectedSlug(meta.slug)}
                onClick={() => navigate(meta.route)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(meta.route);
                  }
                }}
              >
                <rect
                  x={pos.x}
                  y={pos.y}
                  width={pos.w}
                  height={pos.h}
                  rx={8}
                  className="sysmap-node__box"
                />
                <text x={pos.x + 14} y={pos.y + 23} className="sysmap-node__num">
                  Boundary 0{meta.number}
                </text>
                <text x={pos.x + 14} y={pos.y + 45} className="sysmap-node__title">
                  {meta.shortTitle}
                </text>
                <text x={pos.x + 14} y={pos.y + 64} className="sysmap-node__sub">
                  {meta.layerTag}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="sysmap-mobile-list" aria-label="System boundaries">
          {BOUNDARIES.map((b) => (
            <button
              key={b.slug}
              type="button"
              className={`sysmap-mobile-btn ${b.slug === selectedSlug ? 'is-selected' : ''}`}
              onClick={() => setSelectedSlug(b.slug)}
            >
              <div>
                <div className="mono" style={{ color: 'var(--accent)', fontSize: '0.76rem' }}>
                  Boundary 0{b.number}
                </div>
                <strong style={{ color: 'var(--ink)' }}>{b.shortTitle}</strong>
              </div>
              <span className="pill">{b.layerTag}</span>
            </button>
          ))}
        </div>
      </div>

      <aside className="sysmap-inspector" aria-live="polite">
        <div>
          <span className="sysmap-inspector__badge">
            Boundary 0{selected.number} / 07 — {selected.layerTag}
          </span>
          <h3>{selected.title}</h3>
          <p className="sysmap-inspector__sub">{selected.subtitle}</p>
          <p style={{ fontSize: '0.84rem', color: 'var(--ink-3)', marginBottom: '0.55rem' }}>
            Where AI-generated code typically breaks here:
          </p>
          <ul className="failure-list">
            {selected.aiFailureModes.map((mode) => (
              <li key={mode}>{mode}</li>
            ))}
          </ul>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
          <Link to={selected.route} className="btn btn--primary" style={{ flex: '1 1 auto' }}>
            Open Boundary 0{selected.number} Studio
          </Link>
        </div>
      </aside>
    </div>
  );
}
