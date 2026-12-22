import { useEffect, useRef, useState } from 'react';
import { ArrowClockwiseIcon, CheckIcon, SparkleIcon } from '@phosphor-icons/react';
import { ai } from '../content.js';
import { prefersReducedMotion } from '../lib/motion.js';
import SectionHead from './SectionHead.jsx';

// One example plays from left to right: a message arrives, AI fills in the fields, the work gets done.
export default function AiFlow() {
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [seen, setSeen] = useState(false);
  const [step, setStep] = useState(0);
  const stageRef = useRef(null);
  const example = ai.examples[index];
  const fields = example.fields.length;
  const last = fields + example.actions.length + 1;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!seen) return undefined;
    if (prefersReducedMotion()) {
      setStep(last);
      return undefined;
    }
    let timer;
    const next = (value) => {
      setStep(value);
      if (value < last) timer = window.setTimeout(() => next(value + 1), value === 0 ? 1100 : value < fields ? 380 : 750);
    };
    next(0);
    return () => window.clearTimeout(timer);
  }, [seen, index, run, fields, last]);

  return (
    <section className="section ai" id="ai" aria-labelledby="ai-title">
      <div className="container">
        <SectionHead id="ai-title" title={ai.title} intro={ai.intro} />

        <div className="ai__tabs" role="group" aria-label="Choose an example">
          {ai.examples.map(({ id, icon: Icon, name }, i) => (
            <button
              key={id}
              type="button"
              aria-pressed={i === index}
              onClick={() => {
                setStep(0);
                setIndex(i);
                setRun(run + 1);
              }}
            >
              <Icon size={22} weight="duotone" aria-hidden="true" />
              {name}
            </button>
          ))}
        </div>

        <div className="ai__stage" ref={stageRef}>
          <div className="ai__col ai__col--in">
            <h3>{ai.columns[0]}</h3>
            <p className="ai__channel">{example.channel}</p>
            <blockquote key={`${example.id}-${run}`} className="ai__message">
              {example.message}
            </blockquote>
          </div>

          <div className={`ai__col ai__col--read${step >= 1 ? ' is-on' : ''}`}>
            <h3>
              {ai.columns[1]}
              <SparkleIcon size={22} weight="fill" aria-hidden="true" />
            </h3>
            <dl>
              {example.fields.map(([label, value], i) => (
                <div key={label} className={step >= i + 1 ? 'is-on' : ''}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className={`ai__col ai__col--do${step > fields ? ' is-on' : ''}`}>
            <h3>{ai.columns[2]}</h3>
            <ol>
              {example.actions.map((action, i) => (
                <li key={action} className={step >= fields + i + 1 ? 'is-on' : ''}>
                  <span>
                    <CheckIcon size={15} weight="bold" aria-hidden="true" />
                  </span>
                  {action}
                </li>
              ))}
            </ol>
            <p className={`ai__saved${step >= last ? ' is-on' : ''}`}>{example.saved}</p>
          </div>
        </div>

        <div className="ai__foot">
          <p>{ai.note}</p>
          <button type="button" className="text-btn" onClick={() => setRun(run + 1)} disabled={step < last}>
            <ArrowClockwiseIcon size={17} weight="bold" aria-hidden="true" />
            Play again
          </button>
        </div>
      </div>
    </section>
  );
}
