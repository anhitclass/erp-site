import { useEffect, useRef, useState } from 'react';
import { CircleNotchIcon as LoaderCircle, ChatCircleDotsIcon as MessageCircle, PrinterIcon as Printer, ArrowCounterClockwiseIcon as RotateCcw } from '@phosphor-icons/react';
import { blueprint } from '../content.js';
import { isEmail, postJSON, utmSource } from '../lib/api.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { printElement } from '../lib/print.js';
import { useSite } from '../lib/site.jsx';
import { ChoiceGroup, Consent, FormError, SelectField, StepHeader, TextArea, TextField } from './form.jsx';
import ToolIntro from './ToolIntro.jsx';

// Option values are what the backend reads, so they stay exactly as the API expects.
const OPTIONS = {
  requirementType: [
    { value: 'Need a new ERP', label: 'Build a new ERP', hint: 'We run on Excel, manual processes or disconnected tools today.' },
    {
      value: 'Improve existing ERP',
      label: 'Improve our existing ERP',
      hint: 'We already have software, but there are gaps, manual work or poor visibility.',
    },
  ],
  industry: [
    { value: 'Manufacturing', label: 'Manufacturing' },
    { value: 'Garments & Apparel', label: 'Garments and apparel' },
    { value: 'Trading & Distribution', label: 'Trading and distribution' },
    { value: 'Warehouse & Logistics', label: 'Warehouse and logistics' },
    { value: 'Education', label: 'Education' },
    { value: 'Services', label: 'Services' },
    { value: 'Other', label: 'Other' },
  ],
  currentSystem: [
    { value: 'Mostly Excel / spreadsheets', label: 'Mostly Excel or spreadsheets' },
    { value: 'Tally + Excel + manual workflows', label: 'Tally, Excel and manual workflows' },
    { value: 'Existing ERP with manual gaps', label: 'An ERP with manual gaps' },
    { value: 'Multiple disconnected systems', label: 'Several disconnected systems' },
    { value: 'Paper / WhatsApp / email', label: 'Paper, WhatsApp and email' },
    { value: 'Other', label: 'Other' },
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
  modules: [
    { value: 'Production Planning', label: 'Production planning' },
    { value: 'Quality & Inspection', label: 'Quality and inspection' },
    { value: 'Inventory & Purchase', label: 'Inventory and purchase' },
    { value: 'Sales & Order Tracking', label: 'Sales and order tracking' },
    { value: 'Approvals & Workflow', label: 'Approvals and workflow' },
    { value: 'HR & Attendance', label: 'HR and attendance' },
    { value: 'MIS & Dashboards', label: 'MIS and dashboards' },
    { value: 'Maintenance', label: 'Maintenance' },
  ],
  platforms: [
    { value: 'Web ERP', label: 'Web ERP', hint: 'Office and management users' },
    { value: 'Mobile App', label: 'Mobile app', hint: 'Shop-floor and field users' },
    { value: 'AI Assistant', label: 'AI assistant', hint: 'Search, reports and decision support' },
    { value: 'Workflow Automation', label: 'Workflow automation', hint: 'Alerts, approvals and follow-ups' },
  ],
  timeline: [
    { value: '0-30 days', label: 'Within 30 days' },
    { value: '1-3 months', label: '1 to 3 months' },
    { value: '3-6 months', label: '3 to 6 months' },
    { value: '6+ months', label: '6 months or more' },
    { value: 'Researching / planning', label: 'Researching or planning' },
  ],
};

const STEPS = [
  { title: 'What do you want to do?', help: 'We tailor the rest of the blueprint to this choice.' },
  { title: 'Tell us about the operation', help: 'This decides the ERP structure, instead of a generic module list.' },
  { title: 'Which areas should the system cover?', help: 'Pick what matters. We prioritize rather than recommend everything at once.' },
  { title: 'How will people use the ERP?', help: 'Choose the experiences and timeline you need.' },
  { title: 'Who is this blueprint for?', help: 'Your blueprint appears as soon as you submit. We can refine it with you during discovery.' },
];
const TOTAL = STEPS.length;

const INITIAL = {
  requirementType: '',
  industry: '',
  currentSystem: '',
  employees: '1-19',
  sites: '1 site',
  modules: [],
  problem: '',
  platforms: [],
  timeline: '0-30 days',
  integrations: '',
  company: '',
  name: '',
  email: '',
  phone: '',
  consent: false,
};

function validate(step, form) {
  switch (step) {
    case 1:
      return !form.requirementType && { message: 'Choose whether you need a new ERP or want to improve your current one.' };
    case 2:
      if (!form.industry) return { message: 'Select your industry.', field: 'industry' };
      if (!form.currentSystem) return { message: 'Select your current setup.', field: 'currentSystem' };
      return null;
    case 3:
      return !form.modules.length && { message: 'Select at least one area the ERP should cover.' };
    case 4:
      return !form.platforms.length && { message: 'Select at least one way people will use the ERP.' };
    case 5:
      if (!form.company.trim()) return { message: 'Enter your company name.', field: 'company' };
      if (!form.name.trim()) return { message: 'Enter your name.', field: 'name' };
      if (!isEmail(form.email)) return { message: 'Enter a valid work email, such as name@company.com.', field: 'email' };
      if (!form.consent) return { message: 'Tick the consent box so we can prepare your blueprint.', field: 'consent' };
      return null;
    default:
      return null;
  }
}

function List({ items, ordered = false }) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={ordered ? 'numbered' : 'bullets'}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </Tag>
  );
}

function BlueprintReport({ data, company, requirementType, timeline, onRestart, onDiscuss }) {
  const reportRef = useRef(null);
  const improving = requirementType === 'Improve existing ERP';
  const timelineLabel = OPTIONS.timeline.find((option) => option.value === timeline)?.label;

  return (
    <div className="report" ref={reportRef}>
      <header className="report__head">
        <div>
          <p className="report__kind">ERP solution blueprint</p>
          <h3 className="report__title">{company}</h3>
          <ul className="report__badges">
            <li className="badge badge--accent">{improving ? 'ERP improvement' : 'New ERP'}</li>
            {timelineLabel && <li className="badge">Target: {timelineLabel.toLowerCase()}</li>}
          </ul>
        </div>
      </header>

      {data.summary && <p className="report__summary">{data.summary}</p>}

      <div className="report__cols">
        <section className="report__block">
          <h4>Recommended architecture</h4>
          <List items={data.architecture || []} />
        </section>
        <section className="report__block">
          <h4>Priority modules</h4>
          <List items={data.priorityModules || []} ordered />
        </section>
      </div>

      <section className="report__block">
        <h4>Automation opportunities</h4>
        <List items={data.automationOpportunities || []} />
      </section>

      <section className="report__block">
        <h4>Suggested roadmap</h4>
        <ol className="roadmap">
          {(data.roadmap || []).map((item) => (
            <li key={item.phase}>
              <p className="roadmap__meta">
                <b>{item.phase}</b>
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
      <p className="report__disclaimer">
        Indicative planning blueprint only. Final scope, timeline and commercial estimate need a detailed process discovery.
      </p>

      <div className="report__actions" data-no-print>
        <button type="button" className="btn btn--primary" onClick={() => printElement(reportRef.current, `ERP blueprint for ${company}`)}>
          <Printer weight="duotone" size={17} aria-hidden="true" />
          Save as PDF
        </button>
        <button type="button" className="btn btn--secondary" onClick={onDiscuss}>
          <MessageCircle weight="duotone" size={17} aria-hidden="true" />
          Discuss with Sophia
        </button>
        <button type="button" className="text-btn" onClick={onRestart}>
          <RotateCcw weight="bold" size={15} aria-hidden="true" />
          Start a new blueprint
        </button>
      </div>
    </div>
  );
}

export default function Blueprint() {
  const { openChat, blueprintPreset } = useSite();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [report, setReport] = useState(null);
  const panelRef = useRef(null);
  const focusTitle = useRef(false);
  const fieldRefs = {
    industry: useRef(null),
    currentSystem: useRef(null),
    company: useRef(null),
    name: useRef(null),
    email: useRef(null),
    consent: useRef(null),
  };

  // "Start a blueprint" in the Industries section pre-selects the industry here.
  useEffect(() => {
    if (blueprintPreset?.industry) setForm((current) => ({ ...current, industry: blueprintPreset.industry }));
  }, [blueprintPreset]);

  useEffect(() => {
    if (!focusTitle.current) return;
    focusTitle.current = false;
    panelRef.current?.querySelector('.wizard__title')?.focus();
  }, [step]);

  const update = (key) => (value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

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
      const data = await postJSON('/api/erp-blueprint', {
        ...fields,
        company: fields.company.trim(),
        name: fields.name.trim(),
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        integrations: fields.integrations.trim(),
        problem: fields.problem.trim(),
        source: utm ? `ERP Blueprint · ${utm}` : 'Website ERP Blueprint',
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
    const intent = form.requirementType === 'Improve existing ERP' ? 'want to improve our existing ERP' : 'need a new ERP';
    openChat(`I created an ERP blueprint for ${company}. We ${intent} and would like to discuss the scope.`);
  }

  function renderStep() {
    switch (step) {
      case 1:
        return (
          <ChoiceGroup
            label={STEPS[0].title}
            options={OPTIONS.requirementType}
            value={form.requirementType}
            onChange={update('requirementType')}
          />
        );
      case 2:
        return (
          <div className="field-grid">
            <SelectField
              label="Industry"
              placeholder="Select industry"
              value={form.industry}
              onChange={update('industry')}
              options={OPTIONS.industry}
              inputRef={fieldRefs.industry}
              invalid={error?.field === 'industry'}
            />
            <SelectField
              label="Current setup"
              placeholder="Select current setup"
              value={form.currentSystem}
              onChange={update('currentSystem')}
              options={OPTIONS.currentSystem}
              inputRef={fieldRefs.currentSystem}
              invalid={error?.field === 'currentSystem'}
            />
            <SelectField label="Employees" value={form.employees} onChange={update('employees')} options={OPTIONS.employees} />
            <SelectField label="Sites or plants" value={form.sites} onChange={update('sites')} options={OPTIONS.sites} />
          </div>
        );
      case 3:
        return (
          <div className="field-stack">
            <ChoiceGroup label={STEPS[2].title} options={OPTIONS.modules} value={form.modules} onChange={update('modules')} multiple columns={2} />
            <TextArea
              label="Biggest business problem"
              optional
              rows={3}
              maxLength={1000}
              value={form.problem}
              onChange={update('problem')}
              placeholder="For example: planning is in Excel, approvals happen on WhatsApp and management gets reports a day late."
            />
          </div>
        );
      case 4:
        return (
          <div className="field-stack">
            <ChoiceGroup label={STEPS[3].title} options={OPTIONS.platforms} value={form.platforms} onChange={update('platforms')} multiple columns={2} />
            <div className="field-grid">
              <SelectField label="Target timeline" value={form.timeline} onChange={update('timeline')} options={OPTIONS.timeline} />
              <TextField
                label="Systems to integrate"
                optional
                value={form.integrations}
                onChange={update('integrations')}
                placeholder="For example Tally, SAP or machines"
                maxLength={300}
              />
            </div>
          </div>
        );
      case 5:
        return (
          <div className="field-stack">
            <div className="field-grid">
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
              <TextField
                label="Your name"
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
            </div>
            <Consent checked={form.consent} onChange={update('consent')} inputRef={fieldRefs.consent} invalid={error?.field === 'consent'}>
              I agree to receive this ERP blueprint and relevant follow-up about my requirement.
            </Consent>
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <section className="section tool-section" id="blueprint" aria-labelledby="blueprint-title">
      <div className="container tool-layout">
        <ToolIntro id="blueprint-title" title={blueprint.title} intro={blueprint.intro} includes={blueprint.includes} offer={blueprint.offer} />

        <div className="tool" ref={panelRef}>
          {report ? (
            <BlueprintReport
              data={report}
              company={form.company.trim() || 'Your business'}
              requirementType={form.requirementType}
              timeline={form.timeline}
              onRestart={restart}
              onDiscuss={discuss}
            />
          ) : (
            <form className="wizard" onSubmit={onSubmit} noValidate aria-label="ERP blueprint builder">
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
                  {step < TOTAL ? 'Continue' : submitting ? 'Building your blueprint' : 'Build my ERP blueprint'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
