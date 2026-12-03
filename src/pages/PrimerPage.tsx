import { Link } from 'react-router-dom';
import { PRIMER_MODELS } from '../data/primer';
import { PrimerGlyph } from '../components/PrimerGlyph';
import { PrimerTrace } from '../components/PrimerTrace';
import { PrimerFieldGuide } from '../components/PrimerFieldGuide';
import { OwnershipBoard } from '../components/OwnershipBoard';
import '../styles/primer.css';

export function PrimerPage() {
  return <div className="container primer">
    <header className="primer-intro">
      <p className="course-label"><span aria-hidden="true" />Day 0 · 3-minute primer</p>
      <h1>How a web app works.</h1>
      <p className="intro-deck">Mira opens her grades in CampusHub. Follow that one click to see what runs on her laptop, what crosses the network, and where the server checks her permissions.</p>
    </header>
    <figure className="primer-film">
      <figcaption>
        <h2 id="primer-film-title">The 60-Second Lie of localhost</h2>
        <span>Class opening · 2:15</span>
      </figcaption>
      <video controls playsInline preload="none" width="1920" height="1080"
        aria-labelledby="primer-film-title" poster="/media/primer/localhost-poster.png">
        <source src="/media/primer/localhost.mp4" type="video/mp4" />
        <a href="/media/primer/localhost.mp4">Open the MP4</a>
      </video>
      <a className="primer-film-next" href="#first-click">Trace Mira’s first click ↓</a>
    </figure>
    <PrimerTrace />
    <section className="primer-models" aria-labelledby="models-heading">
      <header className="primer-section-head"><h2 id="models-heading">Five mental models</h2></header>
      {PRIMER_MODELS.map(model => <article className="model-spread" key={model.id}>
        <div className="model-plate"><PrimerGlyph kind={model.id}/></div>
        <div className="model-heading"><small>{model.number} / {model.analogy}</small><h3>{model.title}</h3><p>{model.summary}</p></div>
        <div className="model-notes"><h4>How it works</h4><p>{model.plainEnglish}</p>
          <h4>Where AI trips beginners</h4><p>{model.whereAiTrips}</p>
          <div className="model-links">{model.unlocks.map(link => <Link key={link.route} to={link.route}>{link.label} ↗</Link>)}</div></div>
      </article>)}
    </section>
    <PrimerFieldGuide />
    <OwnershipBoard />
    <nav className="studio-pager" aria-label="Next steps after primer"><Link to="/" className="btn">Explore the system map</Link>
      <div className="chip-row"><Link to="/ai-setup" className="btn btn--primary">Start Track 1 · Building with AI</Link><Link to="/boundary/identity" className="btn">Boundary 03 · Login &amp; cookies</Link></div>
    </nav>
  </div>;
}
