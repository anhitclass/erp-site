import { useId } from 'react';
import { CheckIcon as Check, WarningCircleIcon as CircleAlert, ArrowsClockwiseIcon, BriefcaseIcon, CalendarCheckIcon, ChartBarIcon, DeviceMobileIcon, FactoryIcon, FileXlsIcon, FlowArrowIcon, GraduationCapIcon, HammerIcon, MonitorIcon, NewspaperIcon, PackageIcon, PlugsIcon, ReceiptIcon, ShieldCheckIcon, ShoppingCartIcon, SparkleIcon, StampIcon, TShirtIcon, TruckIcon, UsersThreeIcon, WarehouseIcon, WrenchIcon } from '@phosphor-icons/react';

// Icons for choice tiles, keyed by option value. Options without an entry simply show no icon.
const CHOICE_ICONS = {
  'Need a new ERP': HammerIcon,
  'Improve existing ERP': ArrowsClockwiseIcon,
  Manufacturing: FactoryIcon,
  'Garments & Apparel': TShirtIcon,
  'Trading & Distribution': TruckIcon,
  'Warehouse & Logistics': WarehouseIcon,
  'School / Education': GraduationCapIcon,
  Other: BriefcaseIcon,
  'Mostly Excel / spreadsheets': FileXlsIcon,
  'Tally + Excel + manual workflows': ReceiptIcon,
  'Existing ERP but many manual gaps': MonitorIcon,
  'Multiple disconnected systems': PlugsIcon,
  'Mostly paper / WhatsApp / email': NewspaperIcon,
  'Production Planning': CalendarCheckIcon,
  'Production planning / WIP': CalendarCheckIcon,
  'Quality & Inspection': ShieldCheckIcon,
  'Quality / inspection': ShieldCheckIcon,
  'Inventory & Purchase': PackageIcon,
  'Inventory / material planning': PackageIcon,
  'Sales & Order Tracking': ShoppingCartIcon,
  'Sales / order tracking': ShoppingCartIcon,
  'Approvals & Workflow': StampIcon,
  'Approvals / follow-ups': StampIcon,
  'HR & Attendance': UsersThreeIcon,
  'HR / attendance / payroll': UsersThreeIcon,
  'MIS & Dashboards': ChartBarIcon,
  'MIS / dashboards / reporting': ChartBarIcon,
  Maintenance: WrenchIcon,
  'Maintenance / downtime': WrenchIcon,
  'Web ERP': MonitorIcon,
  'Mobile App': DeviceMobileIcon,
  'AI Assistant': SparkleIcon,
  'Workflow Automation': FlowArrowIcon,
};

// Tiles for single (round marker) or multiple (square marker) choices.
export function ChoiceGroup({ label, options, value, onChange, multiple = false, columns = 1 }) {
  const isSelected = (optionValue) => (multiple ? value.includes(optionValue) : value === optionValue);

  function toggle(optionValue) {
    if (!multiple) {
      onChange(optionValue);
      return;
    }
    onChange(isSelected(optionValue) ? value.filter((item) => item !== optionValue) : [...value, optionValue]);
  }

  return (
    <fieldset className="choice-group">
      <legend className="sr-only">{label}</legend>
      <div className={`choice-grid choice-grid--${columns}`}>
        {options.map((option) => {
          const selected = isSelected(option.value);
          const Icon = CHOICE_ICONS[option.value];
          return (
            <button
              key={option.value}
              type="button"
              className={`choice${multiple ? ' choice--multi' : ''}`}
              aria-pressed={selected}
              onClick={() => toggle(option.value)}
            >
              <span className="choice__marker" aria-hidden="true">
                {selected && <Check weight="bold" size={13} />}
              </span>
              {Icon && <Icon className="choice__icon" size={26} weight="duotone" aria-hidden="true" />}
              <span className="choice__text">
                <span className="choice__label">{option.label}</span>
                {option.hint && <span className="choice__hint">{option.hint}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function TextField({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  optional = false,
  invalid = false,
  inputRef,
  ...rest
}) {
  const id = useId();
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
        {optional && <span className="field__optional">Optional</span>}
      </label>
      <input
        id={id}
        ref={inputRef}
        className="input"
        type={type}
        value={value}
        required={required}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
        {...rest}
      />
    </div>
  );
}

export function TextArea({ label, value, onChange, optional = false, ...rest }) {
  const id = useId();
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
        {optional && <span className="field__optional">Optional</span>}
      </label>
      <textarea id={id} className="input textarea" value={value} onChange={(event) => onChange(event.target.value)} {...rest} />
    </div>
  );
}

// options: array of strings, or { value, label } objects.
export function SelectField({ label, value, onChange, options, invalid = false, inputRef, placeholder }) {
  const id = useId();
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        ref={inputRef}
        className="select"
        value={value}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => {
          const item = typeof option === 'string' ? { value: option, label: option } : option;
          return (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          );
        })}
      </select>
    </div>
  );
}

export function Consent({ checked, onChange, invalid = false, inputRef, children }) {
  return (
    <label className={`consent${invalid ? ' is-invalid' : ''}`}>
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{children}</span>
    </label>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return (
    <p className="form-error" role="alert">
      <CircleAlert weight="duotone" size={18} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function StepHeader({ step, total, title, help }) {
  const percent = Math.round((step / total) * 100);
  return (
    <div className="wizard__head">
      <div className="wizard__count">
        <span>
          Step {step} of {total}
        </span>
        <span>{percent}%</span>
      </div>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step} aria-label="Progress">
        <i style={{ width: `${percent}%` }} />
      </div>
      <h3 className="wizard__title" tabIndex={-1}>
        {title}
      </h3>
      {help && <p className="wizard__help">{help}</p>}
    </div>
  );
}
