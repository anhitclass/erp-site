import { useRef, useState } from 'react';
import { CheckIcon as Check, CheckCircleIcon as CircleCheck, CircleNotchIcon as LoaderCircle } from '@phosphor-icons/react';
import { contact } from '../content.js';
import { isEmail, postJSON, utmSource } from '../lib/api.js';
import { FormError, SelectField, TextArea, TextField } from './form.jsx';

const EMPTY = { name: '', company: '', email: '', phone: '', industry: 'Manufacturing', message: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);
  const refs = { name: useRef(null), company: useRef(null), email: useRef(null) };

  const update = (key) => (value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  function validate() {
    if (!form.name.trim()) return { message: 'Enter your full name.', field: 'name' };
    if (!form.company.trim()) return { message: 'Enter your company name.', field: 'company' };
    if (!isEmail(form.email)) return { message: 'Enter a valid work email, such as name@company.com.', field: 'email' };
    return null;
  }

  async function onSubmit(event) {
    event.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      refs[problem.field].current?.focus();
      return;
    }
    setSending(true);
    try {
      const utm = utmSource();
      await postJSON('/api/contact', {
        name: form.name.trim(),
        company: form.company.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        industry: form.industry,
        message: form.message.trim(),
        source: utm ? `Website contact form · ${utm}` : 'Website contact form',
      });
      setSent({ name: form.name.trim(), email: form.email.trim() });
      setForm(EMPTY);
    } catch (err) {
      setError({ message: err.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="container contact__grid">
        <div className="contact__copy">
          <h2 id="contact-title" className="section-head__title">
            {contact.title}
          </h2>
          <p className="section-head__intro">{contact.intro}</p>
          <ul className="ticks ticks--light">
            {contact.points.map((point) => (
              <li key={point}>
                <Check weight="bold" size={18} aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="contact__panel">
          {sent ? (
            <div className="contact__done" role="status">
              <CircleCheck weight="duotone" size={32} aria-hidden="true" />
              <h3>Request received</h3>
              <p>
                Thanks, {sent.name}. Our team will contact you at <b>{sent.email}</b> about your requirement.
              </p>
              <button type="button" className="btn btn--secondary" onClick={() => setSent(null)}>
                Send another request
              </button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={onSubmit} noValidate aria-label="Request a consultation">
              <div className="field-grid">
                <TextField
                  label="Full name"
                  value={form.name}
                  onChange={update('name')}
                  inputRef={refs.name}
                  invalid={error?.field === 'name'}
                  autoComplete="name"
                  maxLength={200}
                  required
                />
                <TextField
                  label="Company"
                  value={form.company}
                  onChange={update('company')}
                  inputRef={refs.company}
                  invalid={error?.field === 'company'}
                  autoComplete="organization"
                  maxLength={200}
                  required
                />
                <TextField
                  label="Work email"
                  type="email"
                  value={form.email}
                  onChange={update('email')}
                  inputRef={refs.email}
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
              <SelectField label="Industry" value={form.industry} onChange={update('industry')} options={contact.industries} />
              <TextArea
                label="What do you need?"
                optional
                rows={4}
                maxLength={1200}
                value={form.message}
                onChange={update('message')}
                placeholder="ERP modules, automation, timeline"
              />
              <FormError>{error?.message}</FormError>
              <div className="contact-form__foot">
                <button type="submit" className="btn btn--primary btn--lg" disabled={sending}>
                  {sending && <LoaderCircle weight="bold" className="spin" size={18} aria-hidden="true" />}
                  {sending ? 'Sending request' : 'Request consultation'}
                </button>
                <p className="fine-print">{contact.consent}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
