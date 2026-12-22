import { useRef, useState } from 'react';
import { ArrowRightIcon, CheckIcon } from '@phosphor-icons/react';
import { industries } from '../content.js';
import { useSite } from '../lib/site.jsx';
import SectionHead from './SectionHead.jsx';

export default function Industries() {
  const { planFor } = useSite();
  const [active, setActive] = useState(1);
  const tabRefs = useRef([]);
  const item = industries.items[active];

  function onKeyDown(event, index) {
    const count = industries.items.length;
    const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = (index + moves[event.key] + count) % count;
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <section className="section section--floor" id="industries" aria-labelledby="industries-title">
      <div className="container">
        <SectionHead id="industries-title" title={industries.title} intro={industries.intro} />

        <div className="industry-tabs" role="tablist" aria-label="Industries">
          {industries.items.map(({ art, name }, index) => (
            <button
              key={art}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`industry-tab-${art}`}
              aria-selected={index === active}
              aria-controls="industry-panel"
              tabIndex={index === active ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <img src={`/assets/art/${art}.webp`} alt="" width="900" height="900" loading="lazy" />
              {name}
            </button>
          ))}
        </div>

        <div key={item.art} className="industry-panel" id="industry-panel" role="tabpanel" aria-labelledby={`industry-tab-${item.art}`}>
          <div className="industry-panel__copy">
            <h3>{item.name}</h3>
            <p>{item.text}</p>
            <ul>
              {item.modules.map((module) => (
                <li key={module}>
                  <CheckIcon size={16} weight="bold" aria-hidden="true" />
                  {module}
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn--gold" aria-label={`Start an ERP blueprint for ${item.name.toLowerCase()}`} onClick={() => planFor(item.value)}>
              Start a blueprint
              <ArrowRightIcon size={16} weight="bold" aria-hidden="true" />
            </button>
          </div>
          <img className="industry-panel__art" src={`/assets/art/${item.art}.webp`} alt="" width="900" height="900" />
        </div>
      </div>
    </section>
  );
}
