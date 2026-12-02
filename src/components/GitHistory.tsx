import { useId, useState } from 'react';

const commits = [
  { hash: 'c1a80b', branch: 'feat/auth', title: 'Add session cookies', detail: '3 files changed · HttpOnly session cookies and tests. CI passed. The .env file stays outside Git.' },
  { hash: 'a91f2c', branch: 'feat/export', title: 'Add CSV grade export', detail: '2 files changed · Export has its own commit. Revert it to remove the CSV feature while keeping the auth and mobile changes.' },
  { hash: 'f44d01', branch: 'ui/mobile', title: 'Refine timetable spacing', detail: '1 file changed · Timetable styles can ship independently of the export feature.' },
];
const mixed = { hash: '9e220a', branch: 'main', title: '“ai updates final v3”', detail: '41 files changed · Auth, export, CSS and a committed .env share one commit. Deleting the file leaves the credential in history. Rotate the exposed key.' };
const revert = { hash: 'HEAD', branch: 'main', title: 'Revert CSV grade export', detail: 'The revert adds a new commit that undoes a91f2c. Auth cookies and mobile spacing still ship. The original commit remains in history.' };

export function GitHistory({ hardened }: { hardened: boolean }) {
  const [selected, select] = useState(hardened ? 'a91f2c' : mixed.hash);
  const [reverted, setReverted] = useState(false);
  const tipId = useId();
  const rows = hardened ? (reverted ? [...commits, revert] : commits) : [mixed];
  const active = rows.find(commit => commit.hash === selected) ?? rows[0];
  const end = rows.length * 66 + 28;
  const laneX = [58, 82, 58, 22];
  return (
    <div className="git-workspace">
      <div className="git-log">
        <div className="ide-section-head"><h2>Commit history</h2><span className="ide-small">campushub / main</span></div>
        <div className="git-history">
          <svg className="git-lanes" viewBox={`0 0 112 ${end}`} width="112" height={end} role="group"
            aria-label={hardened ? 'Separate auth, export and UI branches merge into main' : 'One mixed commit on main'}>
            <defs><marker id={tipId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0 0L10 5L0 10Z" fill="#925736" />
            </marker></defs>
            <path d={`M22 8V${end - 8}`} stroke="#495d50" strokeWidth="3" />
            <circle cx="22" cy="8" r="4" fill="#495d50" />
            {rows.map((commit, i) => {
              const cy = 43 + i * 66;
              const cx = hardened ? laneX[i] : 22;
              const stroke = ['#426b5b', '#9a612d', '#516987', '#495d50'][i];
              return <g key={commit.hash}>
                {cx !== 22 && <path d={`M22 ${cy - 30} C22 ${cy - 16} ${cx} ${cy - 22} ${cx} ${cy} S22 ${cy + 15} 22 ${cy + 30}`}
                  fill="none" stroke={stroke} strokeWidth="3" />}
                <path d={`M${cx + 8} ${cy}H111`} stroke="#a69b87" strokeDasharray="2 4" />
                <g className="git-node" role="button" tabIndex={0} aria-label={`Inspect ${commit.hash}`}
                  aria-pressed={active.hash === commit.hash} onClick={() => select(commit.hash)}
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      select(commit.hash);
                    }
                  }}>
                  <title>{commit.hash} · {commit.title}</title>
                  <circle cx={cx} cy={cy} r="16" fill="transparent" />
                  <circle cx={cx} cy={cy} r={active.hash === commit.hash ? 8 : 5} stroke={stroke} fill="#fffaf0" strokeWidth="3" />
                </g>
              </g>;
            })}
            {reverted && <path className="git-revert-line" d="M29 241C110 241 110 218 110 173V138Q110 110 91 110"
              stroke="#925736" fill="none" strokeDasharray="5 3" strokeWidth="2" markerEnd={`url(#${tipId})`} />}
          </svg>
          <div className="git-rows">{rows.map(commit => <button type="button" key={commit.hash} aria-pressed={active.hash === commit.hash}
            onClick={() => select(commit.hash)}>
            <small>{commit.hash} · {commit.branch}</small><strong>{commit.title}</strong>
          </button>)}</div>
        </div>
      </div>
      <aside className="ide-inspector">
        <div className="ide-meta">Commit inspector</div>
        <h3>{active.title}</h3>
        <p>{active.detail}</p>
        <div className="ide-statline"><span>.env in history</span><strong>{hardened ? '0 secrets' : 'Exposed'}</strong></div>
        {hardened
          ? <button type="button" className="ide-action" disabled={reverted} onClick={() => { setReverted(true); select('HEAD'); }}>
              {reverted ? 'Revert committed' : 'git revert a91f2c'}
            </button>
          : <p className="ide-aside-note">Switch to Hardened to try a scoped revert.</p>}
      </aside>
    </div>
  );
}
