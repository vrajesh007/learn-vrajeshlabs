import { useState } from 'react';
import { OWNERSHIP_QUIZ, scoreOwnershipQuiz, type OwnershipQuizItem } from '../data/primer';

type Side = OwnershipQuizItem['correctSide'];
const bins = [{ side: 'browser', name: 'User’s browser', trust: 'Untrusted' }, { side: 'server', name: 'Your server', trust: 'Trusted' }] as const;

export function OwnershipBoard() {
  const [answers, setAnswers] = useState<Record<string, Side>>({});
  const score = scoreOwnershipQuiz(answers);
  const current = OWNERSHIP_QUIZ.find(item => !answers[item.id]);
  const [notice, setNotice] = useState('');

  function place(item: OwnershipQuizItem, side: Side) {
    setAnswers(previous => ({ ...previous, [item.id]: side }));
    setNotice(`${item.artifact} — ${side === item.correctSide ? 'correct' : 'try the other computer'}.`);
  }

  return <section className="ownership-board" aria-labelledby="ownership-heading">
    <header className="primer-section-head"><h2 id="ownership-heading">Which computer owns this?</h2><span>Trust boundary sorting board</span></header>
    <div className="ownership-progress"><output aria-live="polite">{score.correct} / {score.total} correct</output>
      <progress max={score.total} value={score.correct} aria-label="Correct placements"/><button className="btn btn--sm" disabled={!score.answered} onClick={() => {setAnswers({}); setNotice('Board reset.');}}>Reset</button>
    </div>
    <div className="ownership-prompt">{current ? <>
      <span className="mono">Place item {score.answered + 1} / {score.total}</span>
      <h3>{current.artifact}</h3><p>Choose the computer responsible for this item.</p>
    </> : <><span className="mono">All five items placed</span><h3>{score.correct === score.total ? 'Every item has its owner.' : 'Review the marked placements.'}</h3></>}</div>
    <div className="ownership-bins">{bins.map(bin => <section key={bin.side} className={'owner-bin bin-' + bin.side}>
      <button type="button" className="bin-target" disabled={!current} onClick={() => current && place(current, bin.side)}>
        <span>{bin.trust}</span><strong>{bin.name}</strong></button>
      <ul>{OWNERSHIP_QUIZ.filter(item => answers[item.id] === bin.side).map(item => <li key={item.id} data-correct={item.correctSide === bin.side}>
        <b>{item.artifact}</b><span>{item.correctSide === bin.side ? '✓ Correct' : '× Wrong side'}</span>
        <details><summary>Why?</summary><p>{item.explanation}</p></details>
        {item.correctSide !== bin.side && <button className="move-item" onClick={() => place(item, item.correctSide)}>Move to {item.correctSide}</button>}
      </li>)}</ul>
    </section>)}</div>
    <p className="board-feedback" role="status">{notice}</p>
  </section>;
}
