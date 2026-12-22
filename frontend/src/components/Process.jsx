import { process } from '../content.js';
import SectionHead from './SectionHead.jsx';

export default function Process() {
  return (
    <section className="section" id="process" aria-labelledby="process-title">
      <div className="container">
        <SectionHead id="process-title" title={process.title} intro={process.intro} />
        <div className="steps-wrap">
        <svg className="steps__thread" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength="1" d="M0 45 C 60 45 40 45 100 45 S 180 5 200 45 S 280 85 300 45 S 380 5 400 45 S 480 85 500 45 S 580 5 600 45 S 680 85 700 45 S 780 5 800 45 S 880 85 900 45 S 980 5 1000 45 S 1080 85 1100 45 S 1160 45 1200 45" />
        </svg>
        <ol className="steps">
          {process.steps.map((step, index) => (
            <li className="step" key={step.title}>
              <span className="step__number" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="step__title">{step.title}</h3>
              <p className="step__text">{step.text}</p>
              <p className="step__output">{step.output}</p>
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  );
}
