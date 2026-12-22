import { useEffect, useRef, useState } from 'react';
import { CheckIcon as Check, WarningCircleIcon as CircleAlert, CircleNotchIcon as LoaderCircle, ChatCircleDotsIcon as MessageCircle, PrinterIcon as Printer, ArrowCounterClockwiseIcon as RotateCcw } from '@phosphor-icons/react';
import { audit } from '../content.js';
import { isEmail, postJSON, utmSource } from '../lib/api.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { printElement } from '../lib/print.js';
import { useSite } from '../lib/site.jsx';
import { ChoiceGroup, Consent, FormError, SelectField, StepHeader, TextField } from './form.jsx';
import ToolIntro from './ToolIntro.jsx';

// Option values are what the backend scores, so they stay exactly as the API expects.
const OPTIONS = {
  industry: [
    { value: 'Manufacturing', label: 'Manufacturing' },
    { value: 'Garments & Apparel', label: 'Garments and apparel' },
    { value: 'Trading & Distribution', label: 'Trading and distribution' },
    { value: 'Warehouse & Logistics', label: 'Warehouse and logistics' },
    { value: 'School / Education', label: 'School or education' },
    { value: 'Other', label: 'Other' },
  ],
  currentSystem: [
    { value: 'Mostly Excel / spreadsheets', label: 'Mostly Excel or spreadsheets' },
    { value: 'Tally + Excel + manual workflows', label: 'Tally, Excel and manual workflows' },
    { value: 'Existing ERP but many manual gaps', label: 'An ERP, but with many manual gaps' },
    { value: 'Multiple disconnected systems', label: 'Several disconnected systems' },
    { value: 'Mostly paper / WhatsApp / email', label: 'Mostly paper, WhatsApp and email' },
  ],
  problems: [
    { value: 'Production planning / WIP', label: 'Production planning and WIP' },
    { value: 'Inventory / material planning', label: 'Inventory and material planning' },
    { value: 'Approvals / follow-ups', label: 'Approvals and follow-ups' },
    { value: 'Quality / inspection', label: 'Quality and inspection' },
    { value: 'Maintenance / downtime', label: 'Maintenance and downtime' },
    { value: 'MIS / dashboards / reporting', label: 'MIS, dashboards and reporting' },
    { value: 'Sales / order tracking', label: 'Sales and order tracking' },
    { value: 'HR / attendance / payroll', label: 'HR, attendance and payroll' },
  ],
  dataAvailability: [
    { value: 'Centralized and mostly reliable', label: 'Centralized and mostly reliable' },
    { value: 'Mostly digital but scattered across tools', label: 'Mostly digital, but scattered across tools' },
    { value: 'Mixed digital and manual records', label: 'A mix of digital and manual records' },
    { value: 'Data is inconsistent or difficult to trust', label: 'Inconsistent or hard to trust' },
    { value: 'Mostly paper based', label: 'Mostly on paper' },
  ],
  workflowDependency: [
    { value: 'Processes are documented and standardized', label: 'Documented and standardized' },
    { value: 'Processes are partly standardized', label: 'Partly standardized' },
    { value: 'Key people hold most process knowledge', label: 'Key people hold most of the knowledge' },
    { value: 'Many manual approvals and follow-ups', label: 'Many manual approvals and follow-ups' },
    { value: 'Processes change frequently by person or situation', label: 'They change by person or situation' },
  ],
  employees: [
    { value: '1-19', label: '1 to 19' },
    { value: '20-49', label: '20 to 49' },
    { value: '50-99', label: '50 to 99' },
    { value: '100-249', label: '100 to 249' },
    { value: '250-499', label: '250 to 499' },
    { value: '500+', label: '500 or more' },
  ],
  sites: [
    { value: '1 site', label: '1 site' },
    { value: '2-3 sites', label: '2 to 3 sites' },
    { value: '4-10 sites', label: '4 to 10 sites' },
    { value: '10+ sites', label: 'More than 10 sites' },
  ],
  timeline: [
    { value: '0-30 days', label: 'Within 30 days' },
    { value: '1-3 months', label: '1 to 3 months' },
    { value: '3-6 months', label: '3 to 6 months' },
    { value: '6+ months', label: '6 months or more' },
    { value: 'Researching only', label: 'Researching only' },
  ],
  priority: ['High', 'Medium', 'Low'],
  budget: [
    { value: 'Exploring / not sure', label: 'Exploring, not sure yet' },
    { value: 'Under ₹5 lakh', label: 'Under ₹5,00,000' },
    { value: '₹5-15 lakh', label: '₹5,00,000 to ₹15,00,000' },
    { value: '₹15-50 lakh', label: '₹15,00,000 to ₹50,00,000' },
    { value: '₹50 lakh+', label: '₹50,00,000 or more' },
  ],
  decisionStage: [
    { value: 'Ready to shortlist / start discovery', label: 'Ready to shortlist and start discovery' },
    { value: 'Comparing vendors / approaches', label: 'Comparing vendors or approaches' },
    { value: 'Building internal business case', label: 'Building an internal business case' },
    { value: 'Exploring what is possible', label: 'Exploring what is possible' },
  ],
};

const STEPS = [
  { title: 'What type of business do you run?', help: 'This changes which workflows and modules matter most.' },
  { title: 'How are core operations managed today?', help: 'We use this to estimate process visibility and integration effort.' },
  { title: 'Where is the biggest operational friction?', help: 'Select everything that is slowing the business down.' },
  { title: 'How usable is your operational data today?', help: 'Automation succeeds faster when people trust the data.' },
  { title: 'How much depends on people remembering what to do?', help: 'This tells us how much process discovery comes first.' },
  { title: 'How large and urgent is the change?', help: 'Rough answers are fine.' },
  { title: 'How close are you to taking action?', help: 'This helps us size the first phase sensibly.' },
  { title: 'Who is this report for?', help: 'Your report appears as soon as you submit, and you can save it as a PDF.' },
];
const TOTAL = STEPS.length;

const INITIAL = {
  industry: '',
  currentSystem: '',
  problems: [],
  dataAvailability: '',
  workflowDependency: '',
  employees: '1-19',
  sites: '1 site',
  timeline: '0-30 days',
  priority: 'High',
  budget: 'Exploring / not sure',
  decisionStage: 'Ready to shortlist / start discovery',
  role: '',
  company: '',
  name: '',
  email: '',
  phone: '',
  consent: false,
};

function validate(step, form) {
  switch (step) {
    case 1:
      return !form.industry && { message: 'Choose your type of business to continue.' };
    case 2:
      return !form.currentSystem && { message: 'Choose how your operations are managed today.' };
    case 3:
      return !form.problems.length && { message: 'Select at least one area of friction.' };
    case 4:
      return !form.dataAvailability && { message: 'Choose the option closest to your data today.' };
    case 5:
      return !form.workflowDependency && { message: 'Choose how your workflows run today.' };
    case 7:
      return !form.company.trim() && { message: 'Enter your company name.', field: 'company' };
    case 8:
      if (!form.name.trim()) return { message: 'Enter your name.', field: 'name' };
      if (!isEmail(form.email)) return { message: 'Enter a valid work email, such as name@company.com.', field: 'email' };
      if (!form.consent) return { message: 'Tick the consent box so we can prepare your report.', field: 'consent' };
      return null;
    default:
      return null;
  }
}

const clampScore = (value) => Math.max(0, Math.min(100, Number(value) || 0));

function AuditReport({ data, company, onRestart, onDiscuss }) {
  const reportRef = useRef(null);
  const score = clampScore(data.readinessScore);

  return (
    <div className="report" ref={reportRef}>
      <header className="report__head">
        <div>
          <p className="report__kind">ERP readiness report</p>
          <h3 className="report__title">{company}</h3>
          <ul className="report__badges">
            {data.maturityLevel && <li className="badge">{data.maturityLevel}</li>}
            {data.opportunityLevel && <li className="badge badge--accent">{data.opportunityLevel}</li>}
          </ul>
        </div>
        <div className="score" style={{ '--score': String(score) }} role="img" aria-label={`Readiness score: ${score} out of 100`}>
          <span className="score__value">{score}</span>
          <span className="score__label">out of 100</span>
        </div>
      </header>

      {data.summary && <p className="report__summary">{data.summary}</p>}

      <section className="report__block">
        <h4>Readiness by area</h4>
        <ul className="meters">
          {(data.dimensions || []).map((item) => (
            <li key={item.label}>
              <div className="meters__copy">
                <b>{item.label}</b>
                <span>{item.note}</span>
              </div>
              <div className="meter" aria-hidden="true">
                <i style={{ width: `${clampScore(item.score)}%` }} />
              </div>
              <strong>{item.score}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section className="report__block">
        <h4>Recommended priorities</h4>
        <ol className="priorities">
          {(data.recommendedModules || []).map((item, index) => (
            <li key={`${item.name}-${index}`}>
              <div className="priorities__meta">
                <span>{item.phase}</span>
                <span className={item.priority === 'High' ? 'badge badge--accent' : 'badge'}>{item.priority}</span>
              </div>
              <b>{item.name}</b>
              <p>{item.reason}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="report__cols">
        <section className="report__block">
          <h4>Value levers</h4>
          <ul className="ticks ticks--compact">
            {(data.valueLevers || []).map((item) => (
              <li key={item}>
                <Check weight="bold" size={16} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="report__block">
          <h4>Risks to manage early</h4>
          <ul className="ticks ticks--compact ticks--risk">
            {(data.topRisks || []).map((item) => (
              <li key={item}>
                <CircleAlert weight="duotone" size={16} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="report__block">
        <h4>Indicative roadmap</h4>
        <ol className="roadmap">
          {(data.roadmap || []).map((item) => (
            <li key={item.phase}>
              <p className="roadmap__meta">
                <b>{item.phase}</b>
                {item.duration && <span>{item.duration}</span>}
              </p>
              <p className="roadmap__title">{item.title}</p>
              <p className="roadmap__detail">{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {data.nextAction && (
        <section className="report__next">
          <h4>Recommended next step</h4>
          <p>{data.nextAction}</p>
        </section>
      )}
      {data.disclaimer && <p className="report__disclaimer">{data.disclaimer}</p>}

      <div className="report__actions" data-no-print>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => printElement(reportRef.current, `ERP readiness report for ${company}`)}
        >
          <Printer weight="duotone" size={17} aria-hidden="true" />
          Save as PDF
        </button>
        <button type="button" className="btn btn--secondary" onClick={onDiscuss}>
          <MessageCircle weight="duotone" size={17} aria-hidden="true" />
          Discuss with Sophia
        </button>
        <button type="button" className="text-btn" onClick={onRestart}>
          <RotateCcw weight="bold" size={15} aria-hidden="true" />
          Start a new audit
        </button>
      </div>
    </div>
  );
}

export default function Audit() {
  const { openChat } = useSite();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [report, setReport] = useState(null);
  const panelRef = useRef(null);
  const focusTitle = useRef(false);
  const fieldRefs = { company: useRef(null), name: useRef(null), email: useRef(null), consent: useRef(null) };

  const update = (key) => (value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  // After moving between steps, put focus on the new question for keyboard and screen-reader users.
  useEffect(() => {
    if (!focusTitle.current) return;
    focusTitle.current = false;
    panelRef.current?.querySelector('.wizard__title')?.focus();
  }, [step]);

  function goTo(next) {
    focusTitle.current = true;
    setError(null);
    setStep(next);
  }

  function scrollPanelIntoView() {
    requestAnimationFrame(() => {
      const top = panelRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0 || top > window.innerHeight * 0.6) {
        panelRef.current?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    });
  }

  async function onSubmit(event) {
    event.preventDefault();
    const problem = validate(step, form);
    if (problem) {
      setError(problem);
      if (problem.field) fieldRefs[problem.field].current?.focus();
      return;
    }
    // Pressing Enter on an earlier step moves forward instead of submitting the whole form.
    if (step < TOTAL) {
      goTo(step + 1);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const { consent, ...fields } = form;
      const utm = utmSource();
      const data = await postJSON('/api/erp-audit', {
        ...fields,
        company: fields.company.trim(),
        name: fields.name.trim(),
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        source: utm ? `AI Audit · ${utm}` : 'Website AI Audit',
      });
      setReport(data);
      scrollPanelIntoView();
    } catch (err) {
      setError({ message: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  function restart() {
    setForm(INITIAL);
    setReport(null);
    setError(null);
    setStep(1);
    scrollPanelIntoView();
  }

  function discuss() {
    const company = form.company.trim() || 'my company';
    openChat(`I completed the ERP readiness audit for ${company} and would like to discuss the recommended roadmap.`);
  }

  function renderStep() {
    switch (step) {
      case 1:
        return <ChoiceGroup label={STEPS[0].title} options={OPTIONS.industry} value={form.industry} onChange={update('industry')} columns={2} />;
      case 2:
        return <ChoiceGroup label={STEPS[1].title} options={OPTIONS.currentSystem} value={form.currentSystem} onChange={update('currentSystem')} />;
      case 3:
        return (
          <ChoiceGroup label={STEPS[2].title} options={OPTIONS.problems} value={form.problems} onChange={update('problems')} multiple columns={2} />
        );
      case 4:
        return (
          <ChoiceGroup label={STEPS[3].title} options={OPTIONS.dataAvailability} value={form.dataAvailability} onChange={update('dataAvailability')} />
        );
      case 5:
        return (
          <ChoiceGroup
            label={STEPS[4].title}
            options={OPTIONS.workflowDependency}
            value={form.workflowDependency}
            onChange={update('workflowDependency')}
          />
        );
      case 6:
        return (
          <div className="field-grid">
            <SelectField label="Employees" value={form.employees} onChange={update('employees')} options={OPTIONS.employees} />
            <SelectField label="Sites or plants" value={form.sites} onChange={update('sites')} options={OPTIONS.sites} />
            <SelectField label="Implementation timeline" value={form.timeline} onChange={update('timeline')} options={OPTIONS.timeline} />
            <SelectField label="Business priority" value={form.priority} onChange={update('priority')} options={OPTIONS.priority} />
          </div>
        );
      case 7:
        return (
          <div className="field-grid">
            <SelectField label="Budget" value={form.budget} onChange={update('budget')} options={OPTIONS.budget} />
            <SelectField label="Decision stage" value={form.decisionStage} onChange={update('decisionStage')} options={OPTIONS.decisionStage} />
            <TextField
              label="Your role"
              optional
              value={form.role}
              onChange={update('role')}
              placeholder="For example COO, plant head or founder"
              autoComplete="organization-title"
              maxLength={120}
            />
            <TextField
              label="Company"
              value={form.company}
              onChange={update('company')}
              inputRef={fieldRefs.company}
              invalid={error?.field === 'company'}
              autoComplete="organization"
              maxLength={200}
              required
            />
          </div>
        );
      case 8:
        return (
          <div className="field-stack">
            <TextField
              label="Name"
              value={form.name}
              onChange={update('name')}
              inputRef={fieldRefs.name}
              invalid={error?.field === 'name'}
              autoComplete="name"
              maxLength={200}
              required
            />
            <TextField
              label="Work email"
              type="email"
              value={form.email}
              onChange={update('email')}
              inputRef={fieldRefs.email}
              invalid={error?.field === 'email'}
              autoComplete="email"
              placeholder="name@company.com"
              maxLength={254}
              required
            />
            <TextField
              label="Phone or WhatsApp"
              type="tel"
              optional
              value={form.phone}
              onChange={update('phone')}
              autoComplete="tel"
              maxLength={40}
            />
            <Consent
              checked={form.consent}
              onChange={update('consent')}
              inputRef={fieldRefs.consent}
              invalid={error?.field === 'consent'}
            >
              I agree to receive my audit and relevant follow-up about ERP automation.
            </Consent>
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <section className="section section--floor tool-section" id="audit" aria-labelledby="audit-title">
      <div className="container tool-layout">
        <ToolIntro id="audit-title" title={audit.title} intro={audit.intro} includes={audit.includes} offer={audit.offer} />

        <div className="tool" ref={panelRef}>
          {report ? (
            <AuditReport data={report} company={form.company.trim() || 'Your business'} onRestart={restart} onDiscuss={discuss} />
          ) : (
            <form className="wizard" onSubmit={onSubmit} noValidate aria-label="ERP readiness audit">
              <StepHeader step={step} total={TOTAL} title={STEPS[step - 1].title} help={STEPS[step - 1].help} />
              <div className="wizard__body" key={step}>
                {renderStep()}
              </div>
              <FormError>{error?.message}</FormError>
              <div className="wizard__nav">
                <button type="button" className="btn btn--ghost" onClick={() => goTo(step - 1)} disabled={step === 1 || submitting}>
                  Back
                </button>
                <button type="submit" className="btn btn--primary" disabled={submitting}>
                  {submitting && <LoaderCircle weight="bold" className="spin" size={18} aria-hidden="true" />}
                  {step < TOTAL ? 'Continue' : submitting ? 'Preparing your report' : 'Get my readiness report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
