// Wording for the planning tools, automation demo, projects and popup. All other page text is in index.html and site/page.js.
import { ClipboardTextIcon, MagnifyingGlassIcon, PackageIcon, PresentationChartIcon, StampIcon, TruckIcon, WarningIcon } from '@phosphor-icons/react';

export const automation = {
  eyebrow: 'Automation, try it',
  title: (
    <>
      Automations that <span className="money">chase the work</span> for you
    </>
  ),
  intro:
    'Pick a sample rule and run it. Alerts, approval chains and escalations in your ERP are set up the same way, with AI suggesting the next action where your data allows.',
  cases: [
    {
      id: 'delay',
      icon: WarningIcon,
      name: 'Production delay alert',
      text: 'Flag a line that falls behind and assign a recovery owner.',
      trigger: 'Production delay',
      action: 'Notify production manager',
    },
    {
      id: 'stock',
      icon: PackageIcon,
      name: 'Low stock notice',
      text: 'Tell purchasing when material drops below the reorder level.',
      trigger: 'Low stock',
      action: 'Notify purchase team',
    },
    {
      id: 'approval',
      icon: StampIcon,
      name: 'Approval routing',
      text: 'Send each request to the right approver and track its status.',
      trigger: 'Approval requested',
      action: 'Route to manager',
    },
    {
      id: 'qc',
      icon: MagnifyingGlassIcon,
      name: 'QC escalation',
      text: 'Escalate a failed inspection and open a corrective task.',
      trigger: 'QC defect flagged',
      action: 'Create quality task',
    },
    {
      id: 'vendor',
      icon: TruckIcon,
      name: 'Vendor follow-up',
      text: 'Chase late purchase orders and deliveries automatically.',
      trigger: 'Vendor delivery late',
      action: 'Notify vendor owner',
    },
    {
      id: 'mis',
      icon: PresentationChartIcon,
      name: 'Scheduled MIS report',
      text: 'Prepare the daily management summary before the morning meeting.',
      trigger: 'Report scheduled',
      action: 'Prepare MIS summary',
    },
  ],
  conditions: {
    'Production delay': 'Output is more than 5% behind plan',
    'Low stock': 'Stock is below the reorder level',
    'Approval requested': "Amount is above the requester's limit",
    'QC defect flagged': 'Defects exceed the inspection limit',
    'Vendor delivery late': 'The PO delivery date has passed',
    'Report scheduled': 'It is 9:00 on a working day',
  },
  actions: ['Notify production manager', 'Notify purchase team', 'Route to manager', 'Create quality task', 'Notify vendor owner', 'Prepare MIS summary'],
  actionIcons: {
    'Notify production manager': WarningIcon,
    'Notify purchase team': PackageIcon,
    'Route to manager': StampIcon,
    'Create quality task': ClipboardTextIcon,
    'Notify vendor owner': TruckIcon,
    'Prepare MIS summary': PresentationChartIcon,
  },
  demoNote: 'Demo only. Each run is saved as a sample event on this website. Nothing is sent to a real ERP.',
};

export const work = {
  note: 'Screens are redrawn with sample data to protect client information.',
  projects: [
    {
      id: 'xerp',
      type: 'Web and mobile platform',
      period: 'Jul 2026 to present',
      status: 'Active platform',
      title: 'XERP, production and quality for garment manufacturing',
      text: 'Operators scan bundles and record quality on the phone. Managers see output, defects and pending work on the web as it happens.',
      points: ['Bundle tracking with QR scans', 'Inspection, measurement and defect entry', 'Cutting, line setup and output', 'Live dashboards and reports'],
      full: '/assets/xerp-manufacturing-showcase.png',
    },
    {
      id: 'planning',
      type: 'Web application',
      title: 'Production planning board for line and capacity control',
      text: 'Planners place every style on a calendar of sewing lines, see where capacity is free and catch delivery risk before it becomes a delay.',
      points: ['Line-wise order allocation', 'Plan against actual', 'Utilisation and on-time view', 'Operator and helper requirement'],
      full: '/assets/production-planning-board.png',
    },
    {
      id: 'attendance',
      type: 'Mobile app',
      period: 'Jan to Apr 2026',
      title: 'Employee app for attendance, leave and company updates',
      text: 'A React Native app that lets staff check in, request leave and read announcements, so HR spends less time on calls and registers.',
      points: ['Daily check-in and check-out', 'Leave balance and requests', 'Company announcements', 'Employee self-service'],
      full: '/assets/employee-attendance-showcase.svg',
    },
  ],
};

export const blueprint = {
  eyebrow: 'Free ERP blueprint',
  title: (
    <>
      Need a new ERP, or want to <span className="money">fix</span> the one you have?
    </>
  ),
  intro:
    'Answer five short steps and get an ERP blueprint with recommended modules, web and mobile needs, automation opportunities and a phased plan. It takes about two minutes.',
  includes: ['Recommended ERP modules', 'Web and mobile architecture', 'AI and workflow automation opportunities', 'Phase-wise roadmap'],
  offer: 'Serious requirement? We can also discuss a free one-module prototype concept during discovery.',
};

export const audit = {
  eyebrow: 'Free readiness audit',
  title: (
    <>
      See where an ERP will create the <span className="money">most value</span>
    </>
  ),
  intro: 'Eight focused questions give you a readiness score, priority modules, risk flags and a phased roadmap built around your operation.',
  includes: [
    'Readiness score across process, data, workflow and implementation',
    'Priority ERP modules mapped to your pain points',
    'Risks that can slow adoption or integration',
    'An indicative Phase 0 to Phase 2 roadmap',
  ],
  offer: 'The report appears on screen as soon as you finish, and you can save it as a PDF.',
};

export const popup = {
  interests: ['Order entry', 'Approvals', 'Stock and purchase', 'Production planning', 'Reports', 'School office'],
  consent: 'I agree that the ERP team may contact me about my enquiry.',
};
