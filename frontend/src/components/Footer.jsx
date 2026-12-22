import { ChatCircleDotsIcon as MessageCircle } from '@phosphor-icons/react';
import { footer } from '../content.js';
import { useSite } from '../lib/site.jsx';
import Logo from './Logo.jsx';

export default function Footer() {
  const { openChat } = useSite();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Logo />
          <p>{footer.text}</p>
        </div>

        {footer.columns.map((column) => (
          <nav key={column.title} className="site-footer__col" aria-label={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="site-footer__col">
          <h2>Have a requirement?</h2>
          <p>Sophia can capture it in a few questions.</p>
          <button type="button" className="btn btn--secondary" onClick={() => openChat()}>
            <MessageCircle weight="duotone" size={17} aria-hidden="true" />
            Talk to Sophia
          </button>
        </div>
      </div>
      <div className="container site-footer__bottom">
        <span>© {year} ERP AI. All rights reserved.</span>
        <span>ERP consulting, AI automation and process intelligence</span>
      </div>
    </footer>
  );
}
