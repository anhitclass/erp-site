import { useEffect, useRef, useState } from 'react';
import { ArrowsLeftRightIcon, CheckCircleIcon, CheckIcon, PackageIcon, SparkleIcon, SwapIcon, TrendUpIcon, WarningIcon } from '@phosphor-icons/react';
import { linePlan } from '../content.js';
import SectionHead from './SectionHead.jsx';

const number = (value) => value.toLocaleString('en-IN');

function Job({ job, days }) {
  const style = { left: `${(job.start / days) * 100}%`, width: `${(job.span / days) * 100}%`, '--progress': `${job.progress ?? 0}%` };
  if (job.changeover) {
    return (
      <div className="job job--changeover" style={style}>
        <SwapIcon size={18} weight="bold" />
        Changeover
      </div>
    );
  }
  const Icon = job.icon;
  const state = job.progress >= 100 ? 'done' : job.behind ? 'late' : job.progress > 0 ? 'run' : 'next';
  return (
    <div className={`job job--${state} tone--${job.color}${job.moved ? ' is-moved' : ''}`} style={style}>
      <span className="job__fill" />
      <span className="job__icon">{state === 'done' ? <CheckIcon size={18} weight="bold" /> : <Icon size={20} weight="duotone" />}</span>
      <span className="job__text">
        <b>{job.style}</b>
        <small>
          {number(job.qty)} pcs{job.moved ? ', from Line 3' : state === 'next' ? ', next' : state === 'done' ? ', done' : `, ${Math.round(job.progress)}%`}
        </small>
      </span>
      {job.behind && (
        <span className="job__flag">
          <WarningIcon size={14} weight="fill" />
          {job.behind}
        </span>
      )}
    </div>
  );
}

function withRecovery(lines) {
  const { line, span, qty, progress, to, job } = linePlan.recovery;
  return lines.map((item, i) => {
    if (i === line) return { ...item, jobs: item.jobs.map((j) => ({ ...j, span, qty, progress, behind: undefined })) };
    if (i === to) return { ...item, jobs: [...item.jobs, job] };
    return item;
  });
}

export default function LinePlan() {
  const { days, now } = linePlan;
  const [fixed, setFixed] = useState(false);
  const scrollRef = useRef(null);
  const lines = fixed ? withRecovery(linePlan.lines) : linePlan.lines;
  const notice = fixed ? linePlan.recovery : linePlan.alert;

  const jobs = lines.flatMap((line) => line.jobs).filter((job) => !job.changeover);
  const planned = jobs.reduce((sum, job) => sum + job.qty, 0);
  const made = Math.round(jobs.reduce((sum, job) => sum + (job.qty * job.progress) / 100, 0));
  const late = jobs.filter((job) => job.behind).length;
  const today = Math.floor(now);

  // On narrow screens the board scrolls sideways; start with today in view.
  useEffect(() => {
    const scroller = scrollRef.current;
    const marker = scroller?.querySelector('.plan__now');
    if (!scroller || !marker || scroller.scrollWidth <= scroller.clientWidth) return;
    scroller.scrollLeft = Math.max(0, marker.offsetLeft - scroller.clientWidth * 0.45);
  }, []);

  return (
    <section className="section plan-section" id="line-plan" aria-labelledby="line-plan-title">
      <div className="container">
        <SectionHead id="line-plan-title" title={linePlan.heading} intro={linePlan.intro} />

        <ul className="plan-stats">
          <li className="plan-stat plan-stat--blue">
            <PackageIcon size={30} weight="duotone" aria-hidden="true" />
            <span>
              <b>{number(planned)}</b> pieces planned this week
            </span>
          </li>
          <li className="plan-stat plan-stat--teal">
            <TrendUpIcon size={30} weight="duotone" aria-hidden="true" />
            <span>
              <b>{number(made)}</b> made so far, {Math.round((made / planned) * 100)}%
            </span>
          </li>
          <li className={`plan-stat ${late ? 'plan-stat--coral' : 'plan-stat--teal'}`}>
            {late ? <WarningIcon size={30} weight="duotone" aria-hidden="true" /> : <CheckCircleIcon size={30} weight="duotone" aria-hidden="true" />}
            <span>
              <b>{late || 'None'}</b> {late === 1 ? 'style is' : 'styles are'} behind plan
            </span>
          </li>
        </ul>

        <figure className="plan" aria-labelledby="plan-caption">
          <figcaption id="plan-caption" className="sr-only">
            Example line plan for five sewing lines across one week. {notice.title}. {notice.text}
          </figcaption>
          <div className="plan__head" aria-hidden="true">
            <p className="plan__title">
              <strong>{linePlan.title}</strong>
              <span>{linePlan.caption}</span>
            </p>
            <ul className="plan__legend">
              <li>
                <i className="key key--done" />
                Done
              </li>
              <li>
                <i className="key key--run" />
                In progress
              </li>
              <li>
                <i className="key key--next" />
                Planned
              </li>
            </ul>
          </div>

          <div className="plan__scroll" ref={scrollRef} aria-hidden="true">
            <div className="plan__board" style={{ '--days': days.length, '--now': now / days.length, '--today': today }}>
              <div className="plan__row plan__row--head">
                <span />
                <div className="plan__days">
                  {days.map((day, i) => (
                    <span key={day} className={i === today ? 'is-today' : ''}>
                      {day}
                    </span>
                  ))}
                </div>
              </div>
              <span className="plan__column" />
              {lines.map((line) => (
                <div className="plan__row" key={line.name}>
                  <span className="plan__line">{line.name}</span>
                  <div className="plan__track">
                    {line.jobs.map((job) => (
                      <Job key={`${line.name}-${job.start}`} job={job} days={days.length} />
                    ))}
                  </div>
                </div>
              ))}
              <div className="plan__now">
                <span>Now</span>
              </div>
            </div>
          </div>

          <div className={`plan__notice${fixed ? ' is-fixed' : ''}`}>
            <span className="plan__notice-icon" aria-hidden="true">
              {fixed ? <CheckCircleIcon size={26} weight="duotone" /> : <SparkleIcon size={26} weight="duotone" />}
            </span>
            <p aria-live="polite">
              <strong>{notice.title}</strong>
              <span>{notice.text}</span>
            </p>
            <button type="button" className={`btn ${fixed ? 'btn--secondary' : 'btn--gold'}`} onClick={() => setFixed(!fixed)}>
              {!fixed && <ArrowsLeftRightIcon size={18} weight="bold" aria-hidden="true" />}
              {notice.action}
            </button>
          </div>
        </figure>
      </div>
    </section>
  );
}
