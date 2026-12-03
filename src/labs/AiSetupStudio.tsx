import { useState } from 'react';
import { StudioFilm } from '../components/StudioFilm';
import { StudioShell } from '../components/StudioShell';
import { HarnessTrace } from '../components/HarnessTrace';
import { ModelRouter } from '../components/ModelRouter';
import { EssayHelper, initialUsage } from '../components/EssayHelper';
import { TRACK_ONE_META } from '../data/curriculum';
import '../styles/ai-setup.css';

export function AiSetupStudio() {
  const [mode, setMode] = useState<'vulnerable' | 'hardened'>('vulnerable');
  const [tab, setTab] = useState('harness');
  const [task, setTask] = useState(1);
  const [draft, setDraft] = useState('A campus timetable should handle two students enrolling at the same time.');
  const [accounts, setAccounts] = useState({ vulnerable: initialUsage, hardened: initialUsage });
  const hardened = mode === 'hardened';

  return (
    <StudioShell
      badge="Track 1 · Building With AI"
      title={TRACK_ONE_META.title}
      subtitle={TRACK_ONE_META.subtitle}
      mode={mode}
      onModeChange={setMode}
      modeLabels={{ vulnerable: 'Vibe-Coded (Raw Chat)', hardened: 'Hardened (Verified Harness)' }}
      tabs={[
        { id: 'harness', label: '1. AI Harness & Verification Loop' },
        { id: 'models', label: '2. Model & Cost Matrix' },
        { id: 'apikeys', label: '3. API Keys, Proxy & Budget Caps' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      whyAiBreaks="Raw chat prompting optimizes for code that looks right on the happy path. Without a harness (repo rules, automated tests, and server-side key isolation), AI happily leaks keys into client JS and skips edge cases."
      verifyIn30s={TRACK_ONE_META.verifyIn30s}
      vivaQuestion={TRACK_ONE_META.vivaQuestion}
      vivaAnswer={TRACK_ONE_META.vivaAnswer}
    >
      <StudioFilm title="How One VITE_ Key Cost $400 Overnight" duration="2:15" mediaPath="/media/ai-setup/harness-and-keys" />
      {tab === 'harness' && <HarnessTrace key={mode} hardened={hardened} />}
      {tab === 'models' && <ModelRouter selected={task} onSelect={setTask} />}
      {tab === 'apikeys' && <EssayHelper hardened={hardened} usage={accounts[mode]}
        update={usage => setAccounts(previous => ({ ...previous, [mode]: usage }))}
        draft={draft} setDraft={setDraft} />}
    </StudioShell>
  );
}
