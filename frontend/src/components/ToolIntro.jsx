import { CheckIcon as Check } from '@phosphor-icons/react';

// Left-hand copy for the two planning tools (ERP blueprint and readiness audit).
export default function ToolIntro({ id, title, intro, includes, offer }) {
  return (
    <div className="tool-intro">
      <h2 id={id} className="section-head__title">
        {title}
      </h2>
      <p className="section-head__intro">{intro}</p>
      <ul className="ticks">
        {includes.map((item) => (
          <li key={item}>
            <Check weight="bold" size={18} aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {offer && <p className="tool-intro__offer">{offer}</p>}
    </div>
  );
}
