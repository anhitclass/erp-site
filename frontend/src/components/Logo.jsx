// Brand mark: three plan bars, the middle one the gold thread. Colours come from CSS so it works on cobalt and white.
export default function Logo() {
  return (
    <span className="logo">
      <svg className="logo__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <rect className="logo__tile" width="32" height="32" rx="9" />
        <rect className="logo__bar" x="7" y="8" width="13" height="4" rx="2" />
        <rect className="logo__thread" x="10" y="14" width="15" height="4" rx="2" />
        <rect className="logo__bar" x="7" y="20" width="9" height="4" rx="2" />
      </svg>
      <span className="logo__word">ERP AI</span>
    </span>
  );
}
