import { CheckCircleIcon } from '@phosphor-icons/react';
import { solutions } from '../content.js';
import SectionHead from './SectionHead.jsx';

// Small, illustrative read-outs that show the kind of information each area surfaces.
function Viz({ kind }) {
  switch (kind) {
    case 'production':
      return (
        <div className="viz viz--bars">
          {[
            ['Line 1', 96],
            ['Line 2', 91],
            ['Line 3', 74],
          ].map(([label, value]) => (
            <div className="viz__row" key={label}>
              <span>{label}</span>
              <i className={value < 80 ? 'is-low' : ''} style={{ '--v': `${value}%` }} />
              <em>{value}%</em>
            </div>
          ))}
          <p className="viz__caption">Output against plan, this week</p>
        </div>
      );
    case 'inventory':
      return (
        <div className="viz viz--bars">
          {[
            ['RM 104', 84],
            ['RM 226', 62],
            ['RM 318', 18],
          ].map(([label, value]) => (
            <div className="viz__row" key={label}>
              <span>{label}</span>
              <i className={value < 25 ? 'is-low' : ''} style={{ '--v': `${value}%` }} />
              <em>{value}%</em>
            </div>
          ))}
          <p className="viz__caption">RM 318 is below its reorder level</p>
        </div>
      );
    case 'quality':
      return (
        <div className="viz viz--split">
          <div className="viz__split" aria-hidden="true">
            <i style={{ '--v': '97.6%' }} />
          </div>
          <p className="viz__figures">
            <span>
              <b>97.6%</b> passed first inspection
            </span>
            <span>
              <b>2.4%</b> sent for rework
            </span>
          </p>
        </div>
      );
    case 'approvals':
      return (
        <ol className="viz viz--chain">
          <li className="is-done">
            <b>Request</b>
            <span>Raised</span>
          </li>
          <li className="is-active">
            <b>Manager</b>
            <span>Waiting 2 h</span>
          </li>
          <li>
            <b>Finance</b>
            <span>Next</span>
          </li>
        </ol>
      );
    case 'maintenance':
      return (
        <div className="viz viz--uptime">
          <div className="viz__spark" aria-hidden="true">
            {[96, 98, 99, 97, 100, 99, 62, 98, 99, 100, 98, 99].map((value, index) => (
              // Bars start at 50% uptime so small differences stay visible.
              <i key={index} className={value < 80 ? 'is-low' : ''} style={{ '--v': `${(value - 50) * 2}%` }} />
            ))}
          </div>
          <p className="viz__caption">
            <b>98.4%</b> machine uptime, one breakdown logged
          </p>
        </div>
      );
    case 'ai':
      return (
        <div className="viz viz--ask">
          <p className="viz__q">Why is dispatch at risk this week?</p>
          <p className="viz__a">Two styles are waiting for trims, and Line 3 is running behind plan.</p>
        </div>
      );
    default:
      return null;
  }
}

export default function Solutions() {
  return (
    <section className="section" id="solutions" aria-labelledby="solutions-title">
      <div className="container">
        <SectionHead id="solutions-title" title={solutions.title} intro={solutions.intro} />
        <ul className="solution-grid">
          {solutions.items.map(({ art, title, text, outcome, viz }) => (
            <li className={`solution solution--${art}`} key={title}>
              <img className="solution__art" src={`/assets/art/${art}.webp`} alt="" width="900" height="900" loading="lazy" />
              <div className="solution__body">
                <h3 className="solution__title">{title}</h3>
                <p className="solution__text">{text}</p>
                <Viz kind={viz} />
                <p className="solution__outcome">
                  <CheckCircleIcon size={20} weight="duotone" aria-hidden="true" />
                  {outcome}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
