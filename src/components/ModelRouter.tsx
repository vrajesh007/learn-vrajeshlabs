import { IdeWorkbench } from './IdeWorkbench';

const tiers = ['Fast / Flash', 'Frontier reasoning', 'Local open-weights'];
const tasks = [
  { name: 'UI tweak', job: 'Fix the timetable’s mobile padding.', tier: 0,
    why: 'Small CSS edits have a short feedback loop. A longer reasoning pass adds time and cost to each visual check.',
    tip: 'Give the exact file path and verify with visual viewport check (390px + 1440px).' },
  { name: 'Auth & DB architecture', job: 'Design login, roles and the grades schema.', tier: 1,
    why: 'Session lifetime, ownership and schema constraints have to agree. A quick draft can pass a login check while missing record ownership.',
    tip: 'Write a 1-page design spec + threat list first, then generate failing security tests before code.' },
  { name: 'Concurrency bug', job: 'Diagnose an intermittent double submission.', tier: 1,
    why: 'Two requests can pass the same check before either write finishes. A quick single-request fix can leave the race intact.',
    tip: 'Make the agent write a reproduction test that fails before allowing it to edit app code.' },
  { name: 'Confidential exam data', job: 'Prototype feedback in an offline exam lab.', tier: 2,
    why: 'This lab requires offline processing. Both hosted tiers would send the prompt outside the device.',
    tip: 'Never feed real `.env` secrets or real student tables to any external prompt.' },
];
const metrics = [
  { name: 'Latency', values: ['Short', 'Longer', 'Hardware-bound'], bars: [1, 3, 0] },
  { name: 'Reasoning depth', values: ['Routine', 'Multi-step', 'Model-specific'], bars: [1, 3, 0] },
  { name: 'Cost', values: ['Low API cost', 'Higher API cost', 'Local compute'], bars: [1, 3, 0] },
  { name: 'Data privacy', values: ['Hosted', 'Hosted', 'On device'], bars: [0, 0, 0] },
];

export function ModelRouter({ selected, onSelect }: { selected: number; onSelect: (id: number) => void }) {
  const task = tasks[selected];
  return <IdeWorkbench tool="Model routing · campushub" command="task profiles">
    <div className="route-layout">
      <aside className="route-picker"><h3>Engineering task</h3>
        {tasks.map((item, i) => <button key={item.name} aria-pressed={i === selected} onClick={() => onSelect(i)}>{item.name}</button>)}
      </aside>
      <section className="setup-paper">
        <div className="ide-section-head"><h2>{task.job}</h2></div>
        <table className="routing-matrix"><caption>Illustrative tier profiles</caption>
          <thead><tr><th scope="col">Trade-off</th>{tiers.map((tier, i) => <th scope="col" key={tier} data-picked={i === task.tier}>{tier}</th>)}</tr></thead>
          <tbody key={selected}>{metrics.map(metric => <tr key={metric.name}><th scope="row">{metric.name}</th>
            {metric.values.map((value, i) => <td key={i} data-picked={i === task.tier}>
              <span>{value}</span>{metric.bars[i] > 0 && <svg viewBox="0 0 75 6" aria-hidden="true">
                <path d="M0 3H75" stroke="#cec8b9" strokeWidth="5" />
                <path d={`M0 3H${25 * metric.bars[i]}`} stroke="currentColor" strokeWidth="5" />
              </svg>}
            </td>)}</tr>)}</tbody>
        </table>
        <div className="route-reason" aria-live="polite"><h3>Use {tiers[task.tier]}</h3><p>{task.why}</p><h4>Harness workflow</h4><p>{task.tip}</p></div>
      </section>
    </div>
  </IdeWorkbench>;
}
