// Standard section heading: title on the left, short intro on the right (stacked on small screens).
export default function SectionHead({ id, title, intro, children }) {
  return (
    <header className="section-head">
      <h2 id={id} className="section-head__title">
        {title}
      </h2>
      {(intro || children) && (
        <div className="section-head__side">
          {intro && <p className="section-head__intro">{intro}</p>}
          {children}
        </div>
      )}
    </header>
  );
}
