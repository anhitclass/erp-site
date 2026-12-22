import { useEffect, useState } from 'react';
import { ListIcon as Menu, XIcon as X } from '@phosphor-icons/react';
import { nav } from '../content.js';
import Logo from './Logo.jsx';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`site-nav${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <div className="container site-nav__bar">
        <a className="site-nav__brand" href="#top" aria-label="ERP AI home" onClick={close}>
          <Logo />
        </a>

        <nav id="site-menu" className="site-nav__menu" aria-label="Main">
          <ul className="site-nav__links">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={close}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a className="btn btn--primary site-nav__menu-cta" href="#contact" onClick={close}>
            Request a demo
          </a>
        </nav>

        <a className="btn site-nav__cta" href="#contact">
          Request a demo
        </a>

        <button
          type="button"
          className="site-nav__toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X weight="bold" size={22} aria-hidden="true" /> : <Menu weight="bold" size={22} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
