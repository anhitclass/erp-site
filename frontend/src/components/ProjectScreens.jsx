import { CheckIcon, HouseIcon, PencilSimpleIcon, QrCodeIcon, RulerIcon, ScissorsIcon, WarningIcon, XIcon } from '@phosphor-icons/react';

// Project screens redrawn in code with sample data. They stay sharp at any size and carry no client details.

function Browser({ children, title }) {
  return (
    <div className="screen screen--web">
      <div className="screen__bar">
        <i />
        <i />
        <i />
        <span>{title}</span>
      </div>
      {children}
    </div>
  );
}

const Phone = ({ children, className = '' }) => <div className={`screen screen--phone ${className}`}>{children}</div>;

const OUTPUT = [
  [46, 30],
  [52, 38],
  [60, 47],
  [70, 55],
  [90, 72],
  [68, 58],
  [50, 44],
];

function Xerp() {
  return (
    <>
      <Browser title="Production dashboard">
        <div className="dash">
          <ul className="dash__nav">
            {['Dashboard', 'Production', 'Cutting', 'Line setup', 'Inspection', 'Quality', 'Reports'].map((label, i) => (
              <li key={label} className={i ? '' : 'is-on'}>
                {label}
              </li>
            ))}
          </ul>
          <div className="dash__main">
            <ul className="dash__kpis">
              {[
                ['Total orders', 24],
                ['In production', 18],
                ['Completed', 15],
                ['Pending', 6],
              ].map(([label, value]) => (
                <li key={label}>
                  <b>{value}</b>
                  {label}
                </li>
              ))}
            </ul>
            <p className="dash__title">Assigned and completed, last 7 days</p>
            <div className="dash__bars">
              {OUTPUT.map(([a, b], i) => (
                <span key={i}>
                  <i style={{ height: `${a}%` }} />
                  <i style={{ height: `${b}%` }} />
                </span>
              ))}
            </div>
            <ul className="dash__rows">
              {[
                ['BLD-001', 'Line A', 'Passed', 'ok'],
                ['BLD-002', 'Line A', 'Alter', 'wait'],
                ['BLD-003', 'Line C', 'Passed', 'ok'],
              ].map(([code, line, state, tone]) => (
                <li key={code}>
                  <b>{code}</b>
                  <span>{line}</span>
                  <em className={`pill pill--${tone}`}>{state}</em>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Browser>
      <Phone className="screen--front">
        <p className="phone__title">Bundle details</p>
        <div className="scan">
          <QrCodeIcon size={62} weight="light" />
        </div>
        <dl className="phone__facts">
          {[
            ['Bundle', 'BLD-001'],
            ['Size', 'M'],
            ['Quantity', '50'],
            ['Line', 'Line A'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="verdict">
          <span className="is-pass">
            <CheckIcon size={16} weight="bold" />
            Pass
          </span>
          <span className="is-alter">
            <PencilSimpleIcon size={16} weight="bold" />
            Alter
          </span>
          <span className="is-reject">
            <XIcon size={16} weight="bold" />
            Reject
          </span>
        </div>
        <div className="phone__dock">
          <HouseIcon size={18} />
          <ScissorsIcon size={18} />
          <QrCodeIcon size={18} weight="bold" className="is-on" />
          <RulerIcon size={18} />
        </div>
      </Phone>
    </>
  );
}

const PLAN = [
  [
    [0, 9, 'Pyjama set', '14,500', 'a'],
    [9.2, 2.8, 'Open slot', '', 'free'],
  ],
  [[0, 12, 'Check flannel shirt', '24,554', 'b']],
  [
    [0, 3, 'Kaftan', '', 'd'],
    [3.2, 3.8, 'Tunic', '1,255', 'c'],
    [7.2, 4.8, 'Oxford shirt', '15,000', 'a'],
  ],
  [
    [0, 5.4, 'Pyjama set', '9,000', 'a'],
    [5.6, 6.4, 'Oxford shirt', '15,000', 'e'],
  ],
  [
    [0, 7.2, 'Check flannel shirt', '9,600', 'b'],
    [7.4, 4.6, 'Oxford shirt', '10,000', 'e'],
  ],
  [
    [0, 4, 'Open slot', '', 'free'],
    [4.2, 7.8, 'Pyjama set', '18,404', 'a'],
  ],
];

function Planning() {
  return (
    <Browser title="Line planner">
      <div className="planner">
        <ul className="planner__stats">
          {[
            ['84', 'orders'],
            ['53%', 'utilisation'],
            ['97%', 'on time'],
          ].map(([value, label]) => (
            <li key={label}>
              <b>{value}</b> {label}
            </li>
          ))}
        </ul>
        <div className="planner__days">
          <span />
          {['5 Oct', '7 Oct', '9 Oct', '12 Oct', '14 Oct', '16 Oct'].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        {PLAN.map((jobs, line) => (
          <div className="planner__row" key={line}>
            <span>Line {line + 1}</span>
            <div>
              {jobs.map(([start, span, name, qty, tone]) => (
                <i key={start} className={`block block--${tone}`} style={{ left: `${(start / 12) * 100}%`, width: `${(span / 12) * 100}%` }}>
                  <b>{name}</b>
                  {qty && <small>{qty} pcs</small>}
                </i>
              ))}
            </div>
          </div>
        ))}
        <p className="planner__alert">
          <WarningIcon size={18} weight="duotone" />
          Line 3 is full until 16 Oct. Lines 1 and 6 have open slots.
        </p>
      </div>
    </Browser>
  );
}

function Attendance() {
  return (
    <>
      <Phone>
        <p className="phone__title">Attendance</p>
        <div className="checkin">
          <span>
            <CheckIcon size={30} weight="bold" />
          </span>
          <b>Checked in</b>
          <small>9:12 AM, head office</small>
        </div>
        <ul className="phone__list">
          <li>
            <b>Check in</b>
            <span>9:12 AM</span>
          </li>
          <li>
            <b>Check out</b>
            <span>Not yet</span>
          </li>
        </ul>
        <div className="week">
          {['M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
            <i key={i} className={i < 4 ? 'is-on' : ''}>
              {day}
            </i>
          ))}
        </div>
      </Phone>
      <Phone className="screen--raised">
        <p className="phone__title">Leave</p>
        <div className="balance">
          <small>Available balance</small>
          <b>12.5 days</b>
        </div>
        <ul className="phone__list">
          <li>
            <b>Casual leave</b>
            <em className="pill pill--ok">Approved</em>
          </li>
          <li>
            <b>Earned leave</b>
            <em className="pill pill--wait">Pending</em>
          </li>
          <li>
            <b>Sick leave</b>
            <em className="pill pill--ok">Approved</em>
          </li>
        </ul>
        <span className="phone__button">Apply for leave</span>
      </Phone>
      <Phone>
        <p className="phone__title">Updates</p>
        <ul className="phone__news">
          {[
            ['HR announcement', 'Holiday calendar updated for next month.'],
            ['Team notice', 'Town hall on Friday at 4:00 PM.'],
            ['Policy update', 'Leave requests now go through the app.'],
          ].map(([title, text]) => (
            <li key={title}>
              <b>{title}</b>
              {text}
            </li>
          ))}
        </ul>
      </Phone>
    </>
  );
}

const SCREENS = { xerp: Xerp, planning: Planning, attendance: Attendance };

export default function ProjectScreens({ id }) {
  const Screens = SCREENS[id];
  return (
    <div className={`screens screens--${id}`} aria-hidden="true">
      <Screens />
    </div>
  );
}
