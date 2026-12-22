import { ChatCircleDotsIcon as MessageCircle } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { sophia } from '../content.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { useSite } from '../lib/site.jsx';
import SophiaAvatar from './SophiaAvatar.jsx';

export default function SophiaFeature() {
  const { openChat } = useSite();
  const sampleRef = useRef(null);
  const [shown, setShown] = useState(0);
  const total = sophia.sample.length;

  // The sample conversation plays once, when it comes into view.
  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(total + 1);
      return undefined;
    }
    let timer;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const next = (count) => {
          setShown(count);
          if (count <= total) timer = window.setTimeout(() => next(count + 1), sophia.sample[count]?.role === 'user' ? 900 : 1300);
        };
        next(1);
      },
      { threshold: 0.4 },
    );
    observer.observe(sampleRef.current);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [total]);


  return (
    <section className="section sophia-section" id="sophia" aria-labelledby="sophia-title">
      <div className="container sophia-feature">
        <div className="sophia-feature__copy">
          <h2 id="sophia-title" className="section-head__title">
            {sophia.title}
          </h2>
          <p className="section-head__intro">{sophia.intro}</p>
          <dl className="sophia-feature__points">
            {sophia.points.map((point) => (
              <div key={point.title}>
                <dt>{point.title}</dt>
                <dd>{point.text}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className="btn btn--gold btn--lg" onClick={() => openChat()}>
            <MessageCircle weight="duotone" size={18} aria-hidden="true" />
            {sophia.cta}
          </button>
          <p className="fine-print">{sophia.clarity}</p>
        </div>

        <div className="sophia-feature__stage">
        <img className="sophia-portrait" src="/assets/sophia.webp" alt="Sophia, the ERP assistant, wearing a headset" width="690" height="690" loading="lazy" />
        <figure className="chat-sample" ref={sampleRef} aria-label="Example of the questions Sophia asks">
          <div className="chat-sample__head">
            <SophiaAvatar size={44} />
            <p>
              <b>Sophia</b>
              <span>Automated ERP assistant</span>
            </p>
          </div>
          <div className="chat-sample__body">
            {sophia.sample.map((message, index) => (
              <div key={index} className={`msg msg--${message.role}${index < shown ? ' is-shown' : ''}`}>
                <p>{message.text}</p>
              </div>
            ))}
            <div className={`chat-sample__chips${shown > total ? ' is-shown' : ''}`} aria-hidden="true">
              {sophia.sampleReplies.map((reply) => (
                <span key={reply} className="chip">
                  {reply}
                </span>
              ))}
            </div>
          </div>
          <button type="button" className="chat-sample__input" onClick={() => openChat()}>
            Type your answer
          </button>
        </figure>
        </div>
      </div>
    </section>
  );
}
