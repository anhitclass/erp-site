import { useRef, useState } from 'react';
import { CheckCircleIcon as CircleCheck, FunnelIcon, CircleNotchIcon as LoaderCircle, PlayIcon as Play } from '@phosphor-icons/react';
import { automation } from '../content.jsx';
import { postJSON } from '../lib/api.js';
import { prefersReducedMotion } from '../lib/motion.js';

const triggers = automation.cases.map((item) => item.trigger);

function timeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Automation() {
  const [caseId, setCaseId] = useState('stock');
  const [trigger, setTrigger] = useState('Low stock');
  const [action, setAction] = useState('Notify purchase team');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [runs, setRuns] = useState([]);
  const [stage, setStage] = useState(0); // 0 idle, 1 to 3 while each step of the rule lights up, 4 done
  const caseRefs = useRef([]);

  const condition = automation.conditions[trigger];
  const TriggerIcon = automation.cases.find((item) => item.trigger === trigger).icon;
  const ActionIcon = automation.actionIcons[action];

  function choose(item) {
    setCaseId(item.id);
    setTrigger(item.trigger);
    setAction(item.action);
    setError('');
    setStage(0);
  }

  // Arrow keys move between sample rules, as in a standard radio group.
  function onCaseKeyDown(event, index) {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const count = automation.cases.length;
    const next = (index + keys[event.key] + count) % count;
    choose(automation.cases[next]);
    caseRefs.current[next]?.focus();
  }

  async function run() {
    setBusy(true);
    setError('');
    setStage(1);
    const pause = prefersReducedMotion() ? 0 : 650;
    const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
    const walk = wait(pause)
      .then(() => setStage(2))
      .then(() => wait(pause))
      .then(() => setStage(3))
      .then(() => wait(pause));
    try {
      const data = await postJSON('/api/automation', {
        event: 'automation_demo',
        payload: { trigger, condition, action, mode: 'simulation', source: 'ERP AI website automation demo' },
      });
      await walk;
      setStage(4);
      setRuns((previous) => [{ id: data.eventId, trigger, action, time: timeNow() }, ...previous]);
    } catch (err) {
      await walk;
      setStage(0);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="sec" id="automation" aria-labelledby="automation-title">
      <div className="wrap">
        <div className="sec-head">
          <div className="eyebrow">{automation.eyebrow}</div>
          <h2 id="automation-title">{automation.title}</h2>
          <p>{automation.intro}</p>
        </div>

        <div className="ui">
          <div className="studio">
            <div className="studio__cases" role="radiogroup" aria-label="Sample automations">
              {automation.cases.map((item, index) => {
                const Icon = item.icon;
                const selected = item.id === caseId;
                return (
                  <button
                    key={item.id}
                    ref={(node) => {
                      caseRefs.current[index] = node;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    className="case"
                    onClick={() => choose(item)}
                    onKeyDown={(event) => onCaseKeyDown(event, index)}
                  >
                    <Icon className="case__icon" size={26} weight="duotone" aria-hidden="true" />
                    <span className="case__text">
                      <b>{item.name}</b>
                      <small>{item.text}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="studio__builder">
              <div className="studio__bar">
                <h3>Rule builder</h3>
                <span className="badge badge--demo">Demo mode</span>
              </div>

              <ol className={`rule rule--${stage}`}>
                <li className="rule__step">
                  <span className="rule__node" aria-hidden="true">
                    <TriggerIcon size={26} weight="duotone" />
                  </span>
                  <label className="rule__label" htmlFor="rule-trigger">
                    When
                  </label>
                  <select
                    id="rule-trigger"
                    className="select"
                    value={trigger}
                    onChange={(e) => {
                      setTrigger(e.target.value);
                      setStage(0);
                    }}
                  >
                    {triggers.map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </li>
                <li className="rule__step">
                  <span className="rule__node" aria-hidden="true">
                    <FunnelIcon size={26} weight="duotone" />
                  </span>
                  <span className="rule__label">Check</span>
                  <p className="rule__condition">{condition}</p>
                </li>
                <li className="rule__step">
                  <span className="rule__node" aria-hidden="true">
                    <ActionIcon size={26} weight="duotone" />
                  </span>
                  <label className="rule__label" htmlFor="rule-action">
                    Then
                  </label>
                  <select id="rule-action" className="select" value={action} onChange={(e) => setAction(e.target.value)}>
                    {automation.actions.map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </li>
              </ol>

              <div className="studio__run">
                <p className="studio__note">{automation.demoNote}</p>
                <button type="button" className="btn dark" onClick={run} disabled={busy}>
                  {busy ? <LoaderCircle weight="bold" className="spin" size={18} aria-hidden="true" /> : <Play weight="fill" size={16} aria-hidden="true" />}
                  {busy ? 'Running demo' : 'Run demo'}
                </button>
              </div>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              <div className="studio__log">
                <div className="studio__log-head">
                  <h4>Activity</h4>
                  <span aria-live="polite">
                    {runs.length} {runs.length === 1 ? 'run' : 'runs'} this visit
                  </span>
                </div>
                {runs.length ? (
                  <ul className="log">
                    {runs.slice(0, 5).map((entry) => (
                      <li key={entry.id}>
                        <CircleCheck weight="duotone" size={18} className="log__icon" aria-hidden="true" />
                        <span className="log__text">
                          <b>{entry.trigger}</b>
                          <span>{entry.action}</span>
                        </span>
                        <span className="log__meta">
                          <time>{entry.time}</time>
                          <span>Event {entry.id}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="log__empty">Choose a sample rule and select Run demo. Each run is listed here.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
