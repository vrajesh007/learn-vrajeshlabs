import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BOUNDARIES } from '../data/curriculum';

export interface StudioTab {
  id: string;
  label: string;
}

interface StudioShellProps {
  badge: string;
  title: string;
  subtitle: string;
  mode?: 'vulnerable' | 'hardened';
  modeLabels?: Record<'vulnerable' | 'hardened', string>;
  onModeChange?: (mode: 'vulnerable' | 'hardened') => void;
  tabs?: StudioTab[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
  whyAiBreaks: string;
  verifyIn30s: string;
  vivaQuestion: string;
  vivaAnswer: string;
  currentBoundaryIndex?: number;
  children: ReactNode;
}

export function StudioShell({
  badge,
  title,
  subtitle,
  mode,
  modeLabels,
  onModeChange,
  tabs,
  activeTab,
  onTabChange,
  whyAiBreaks,
  verifyIn30s,
  vivaQuestion,
  vivaAnswer,
  currentBoundaryIndex,
  children,
}: StudioShellProps) {
  const [showVivaAnswer, setShowVivaAnswer] = useState(false);

  const prevBoundary =
    typeof currentBoundaryIndex === 'number' && currentBoundaryIndex > 0
      ? BOUNDARIES[currentBoundaryIndex - 1]
      : null;
  const nextBoundary =
    typeof currentBoundaryIndex === 'number' && currentBoundaryIndex < BOUNDARIES.length - 1
      ? BOUNDARIES[currentBoundaryIndex + 1]
      : null;

  return (
    <div className={`container studio-wrap ${currentBoundaryIndex === undefined ? 'setup-studio' : ''}`}>
      <div className="studio-topbar">
        <div className="studio-topbar__left">
          <div className="studio-crumb">
            <Link to="/" className="studio-back">System map</Link><span aria-hidden="true">/</span><span>{badge}</span>
          </div>
          <h1>{title}</h1>
          <p className="studio-topbar__sub">{subtitle}</p>
        </div>

        {mode && onModeChange && (
          <div className="mode-switch" role="group" aria-label="Implementation posture">
            <button
              type="button"
              className={`mode-switch__btn ${mode === 'vulnerable' ? 'is-vuln' : ''}`}
              aria-pressed={mode === 'vulnerable'}
              onClick={() => onModeChange('vulnerable')}
            >
              {modeLabels?.vulnerable ?? 'Vibe-Coded (Broken)'}
            </button>
            <button
              type="button"
              className={`mode-switch__btn ${mode === 'hardened' ? 'is-safe' : ''}`}
              aria-pressed={mode === 'hardened'}
              onClick={() => onModeChange('hardened')}
            >
              {modeLabels?.hardened ?? 'Hardened (Fixed)'}
            </button>
          </div>
        )}
      </div>

      {tabs && tabs.length > 0 && activeTab && onTabChange && (
        <div className="sublab-tabs" role="tablist" aria-label="Lab scenarios">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.id === activeTab}
              className={`sublab-tab ${tab.id === activeTab ? 'is-active' : ''}`}
              onClick={() => onTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <div>{children}</div>

      <section className="takeaway-strip" aria-label="Engineering verification summary">
        <div className="takeaway-cell">
          <span className="takeaway-cell__title">Why AI produces this failure</span>
          <p>{whyAiBreaks}</p>
        </div>
        <div className="takeaway-cell">
          <span className="takeaway-cell__title">Verify in 30 seconds</span>
          <p>{verifyIn30s}</p>
        </div>
        <div className="takeaway-cell">
          <span className="takeaway-cell__title">5-minute oral viva question</span>
          <p>{vivaQuestion}</p>
          <div>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => setShowVivaAnswer((s) => !s)}
            >
              {showVivaAnswer ? 'Hide model answer' : 'Reveal model answer'}
            </button>
          </div>
          {showVivaAnswer && (
            <div className="callout callout--info" style={{ marginTop: '0.35rem' }}>
              {vivaAnswer}
            </div>
          )}
        </div>
      </section>

      <nav className="studio-pager" aria-label="Studio navigation">
        <div>
          {prevBoundary ? (
            <Link to={prevBoundary.route} className="btn">
              Prev: 0{prevBoundary.number} {prevBoundary.shortTitle}
            </Link>
          ) : (
            <Link to="/ai-setup" className="btn">
              Track 1: AI Setup Studio
            </Link>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to="/checklists" className="btn">
            Pre-Ship Survival Kit
          </Link>
          {nextBoundary ? (
            <Link to={nextBoundary.route} className="btn btn--primary">
              Next: 0{nextBoundary.number} {nextBoundary.shortTitle}
            </Link>
          ) : (
            <Link to="/faculty" className="btn btn--primary">
              Faculty Syllabus & Grading
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
