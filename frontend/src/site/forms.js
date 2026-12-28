// The "Book a demo call" and "Partnership evaluation" forms. Each one is saved in the database through the API.
import { isEmail, postJSON, utmSource } from '../lib/api.js';

const FORMS = {
  demo: {
    url: '/api/demo',
    source: 'Demo call form',
    thanks: (data) => `Thank you, ${data.name}. Your request is saved. We will contact you at ${data.phone || data.email} to fix a time for the call.`,
  },
  partnership: {
    url: '/api/partnership',
    source: 'Partnership form',
    thanks: (data) => `Thank you, ${data.name}. Your enquiry is saved. We will reply at ${data.email}.`,
  },
};

function read(form) {
  const data = {};
  for (const [key, value] of new FormData(form)) data[key] = String(value).trim();
  if (form.dataset.form === 'demo') data.tools = [...form.querySelectorAll('.picker input:checked')].map((box) => box.value);
  return data;
}

function findProblem(data) {
  if (!data.name) return ['name', 'Enter your name.'];
  if (!isEmail(data.email)) return ['email', 'Enter a valid email, such as name@company.com.'];
  if (data.phone && (data.phone.replace(/\D/g, '').length < 8 || /[^\d\s().+-]/.test(data.phone))) return ['phone', 'Enter a valid phone number, such as +91 98765 43210.'];
  return null;
}

function connect(form) {
  const { url, source, thanks } = FORMS[form.dataset.form];
  const button = form.querySelector('button[type=submit]');
  const [done, failed] = form.querySelectorAll('.form-msg');
  const label = button.textContent;

  const show = (box, text) => {
    for (const item of [done, failed]) item.classList.toggle('show', item === box);
    if (box) box.textContent = text;
  };

  form.addEventListener('input', (event) => {
    event.target.removeAttribute('aria-invalid');
    show(null);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const data = read(form);
    const problem = findProblem(data);
    if (problem) {
      const field = form.elements[problem[0]];
      field.setAttribute('aria-invalid', 'true');
      field.focus();
      show(failed, problem[1]);
      return;
    }
    button.disabled = true;
    button.textContent = 'Sending…';
    show(null);
    try {
      const utm = utmSource();
      await postJSON(url, { ...data, source: utm ? `${source}, ${utm}` : source });
      form.reset();
      show(done, thanks(data));
    } catch (error) {
      show(failed, error.message);
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}

export function connectForms() {
  document.querySelectorAll('form[data-form]').forEach(connect);
}
