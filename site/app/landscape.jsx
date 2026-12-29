import { ridges } from './ridges';

// Céu, sol (ou lua), estrelas e quatro serras. As cores vêm da luz do momento, em day.css.
const stars = [[6, 12], [13, 31], [19, 8], [24, 22], [31, 38], [38, 6], [44, 27], [52, 13], [58, 34], [63, 7], [69, 25], [84, 9], [88, 29], [93, 17], [97, 36], [9, 41], [35, 18], [81, 40]];

export function Landscape({ glow }) {
  return <div className="landscape" aria-hidden="true">
    <div className="stars">{stars.map(([x, y]) => <i key={x} style={{ left: x + '%', top: y + '%' }} />)}</div>
    {/* o clarão da abertura, atrás das serras */}
    {glow && <div className="intro-glow" />}
    <div className="sun" />
    <svg className="ridges" viewBox="0 0 2400 900" preserveAspectRatio="xMidYMin slice">{ridges.map((d, i) => <path key={i} d={d} className={'ridge-' + (i + 1)} />)}</svg>
  </div>;
}
