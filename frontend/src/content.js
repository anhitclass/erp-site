// All visible copy and page data lives here, so wording can be changed without touching layout code.
import {
  ChatTextIcon,
  ClipboardTextIcon,
  DressIcon,
  FactoryIcon,
  GraduationCapIcon,
  HoodieIcon,
  MagnifyingGlassIcon,
  PackageIcon,
  PantsIcon,
  PresentationChartIcon,
  QuestionIcon,
  ReceiptIcon,
  StampIcon,
  TShirtIcon,
  TruckIcon,
  WarehouseIcon,
  WarningIcon,
} from '@phosphor-icons/react';

export const nav = [
  { href: '#solutions', label: 'Solutions' },
  { href: '#industries', label: 'Industries' },
  { href: '#ai', label: 'AI' },
  { href: '#automation', label: 'Automation' },
  { href: '#work', label: 'Our work' },
  { href: '#blueprint', label: 'ERP blueprint' },
  { href: '#audit', label: 'Readiness audit' },
];

export const hero = {
  title: 'Custom ERP for teams that have outgrown Excel and WhatsApp',
  lede:
    'We build web and mobile ERP for factories, garment units, warehouses, distributors and schools, then automate the follow-ups so problems reach the right person in time.',
  primary: 'Request a demo',
  secondary: 'See our work',
};

// The animated scenes in the hero (src/three/scenes.js). Each has one problem a visitor can cause.
export const scenes = [
  {
    id: 'garments',
    icon: TShirtIcon,
    label: 'Garments',
    idle: 'Orders move from fabric to cutting, sewing, inspection and dispatch.',
    action: 'Stop line 2',
    steps: {
      stopped: ['Line 2 has stopped', 'Flagged as soon as output drops'],
      rerouted: ['New work goes to lines 1 and 3', 'The stopped line gets no more pieces'],
      notified: ['Supervisor is on the way', 'Sent with the recovery checklist'],
      running: ['Line 2 is running again', 'The plan is updated for everyone'],
    },
  },
  {
    id: 'factory',
    icon: FactoryIcon,
    label: 'Factory',
    idle: 'Two assembly lines build, check and ship every order against the plan.',
    action: 'Stop robot 2',
    steps: {
      stopped: ['Robot 2 on line B has stopped', 'Downtime starts counting'],
      rerouted: ['Line A picks up the pace', 'Urgent orders are moved first'],
      notified: ['Engineer is on the way', 'With the machine history and spare part'],
      running: ['Line B is running again', 'Downtime is logged with its cause'],
    },
  },
  {
    id: 'warehouse',
    icon: WarehouseIcon,
    label: 'Warehouse',
    idle: 'Stock is received, stored, picked and packed with live quantities.',
    action: 'Empty bay C',
    steps: {
      stopped: ['Bay C is below its reorder level', 'Stock updates with every pick'],
      rerouted: ['Purchase order is drafted', 'Sent to the buyer for approval'],
      notified: ['Forklift gets a refill task', 'From reserve stock at the dock'],
      running: ['Bay C is full again', 'Quantities match on every screen'],
    },
  },
  {
    id: 'delivery',
    icon: TruckIcon,
    label: 'Delivery',
    idle: 'Vans leave the depot with planned routes and proof of delivery.',
    action: 'Block a road',
    steps: {
      stopped: ['Van 1 is held up', 'The delay shows on the dispatch board'],
      rerouted: ['Van 1 takes another route', 'The remaining stops are reordered'],
      notified: ['Customers get the new time', 'No calls to the depot needed'],
      running: ['The road is open again', 'Arrival times are updated'],
    },
  },
  {
    id: 'school',
    icon: GraduationCapIcon,
    label: 'School',
    idle: 'Classes, attendance, fees and transport run from one system.',
    action: 'Mark a teacher absent',
    steps: {
      stopped: ['Class 2 has no teacher', 'Leave was marked this morning'],
      rerouted: ['A free teacher is assigned', 'Picked from the live timetable'],
      notified: ['Teacher and office are told', 'The timetable changes for the day'],
      running: ['Class 2 is back to normal', 'Cover is recorded in the register'],
    },
  },
];

// The planning board. Positions are in days from Monday. Totals above the board are worked out from this data.
// `recovery` is what happens when a visitor applies the suggested plan.
export const linePlan = {
  heading: 'The whole floor, planned on one screen',
  intro: 'Every line, style and delay in one live view. When something slips, the system suggests the fix and you decide.',
  title: 'Line plan',
  caption: 'Week 51, example data',
  days: ['Mon 15', 'Tue 16', 'Wed 17', 'Thu 18', 'Fri 19', 'Sat 20'],
  now: 2.45,
  lines: [
    {
      name: 'Line 1',
      jobs: [
        { start: 0, span: 2.4, style: 'Polo tee 4471', qty: 12400, progress: 100, color: 'teal', icon: TShirtIcon },
        { start: 2.6, span: 3.4, style: 'Henley 4502', qty: 9800, progress: 0, color: 'teal', icon: TShirtIcon },
      ],
    },
    { name: 'Line 2', jobs: [{ start: 0, span: 4, style: 'Chino 3390', qty: 8200, progress: 64, color: 'gold', icon: PantsIcon }] },
    { name: 'Line 3', jobs: [{ start: 1, span: 4.2, style: 'Shirt dress 4418', qty: 6500, progress: 29, behind: '6% behind plan', color: 'coral', icon: DressIcon }] },
    {
      name: 'Line 4',
      jobs: [
        { start: 0, span: 2, style: 'Crew tee 4120', qty: 15000, progress: 100, color: 'blue', icon: TShirtIcon },
        { start: 2, span: 0.9, changeover: true },
        { start: 2.9, span: 3.1, style: 'Joggers 4555', qty: 7300, progress: 6, color: 'plum', icon: PantsIcon },
      ],
    },
    { name: 'Line 5', jobs: [{ start: 0.4, span: 3.2, style: 'Hoodie 4610', qty: 5600, progress: 66, color: 'sky', icon: HoodieIcon }] },
  ],
  alert: {
    title: 'Line 3 is 6% behind plan',
    text: 'Suggested fix: move 900 pieces to Line 5, which is free from Thursday afternoon.',
    action: 'Apply the fix',
  },
  recovery: {
    line: 2,
    span: 3.7,
    qty: 5600,
    progress: 33.66, // the same 1,885 finished pieces, out of 5,600
    to: 4,
    job: { start: 3.65, span: 1.3, style: 'Shirt dress 4418', qty: 900, progress: 0, color: 'coral', icon: DressIcon, moved: true },
    title: 'Line 3 is back on plan',
    text: '900 pieces moved to Line 5. Both supervisors have the new plan.',
    action: 'Undo',
  },
};

// How AI turns everyday messages into finished work. Examples only.
export const ai = {
  title: 'Let AI do the typing, checking and chasing',
  intro: 'AI reads what already reaches your team, fills in the ERP and lines up the next step. A person approves anything that matters.',
  columns: ['What arrives', 'What AI understands', 'What gets done'],
  examples: [
    {
      id: 'order',
      icon: ChatTextIcon,
      name: 'Order on WhatsApp',
      channel: 'WhatsApp message from a customer',
      message: 'Hi, we need 500 navy polo tees in M and L. Can you deliver by 10 January?',
      fields: [['Item', 'Navy polo tee'], ['Quantity', '500 pieces'], ['Sizes', 'M and L'], ['Deliver by', '10 January']],
      actions: ['Sales order drafted', 'Fabric stock and line capacity checked', 'Sent to the sales manager to approve'],
      saved: 'No one retypes the order',
    },
    {
      id: 'bill',
      icon: ReceiptIcon,
      name: 'Supplier bill',
      channel: 'Photo of a bill from the store',
      message: 'Shree Trims, bill 2281. 5,000 buttons at ₹1.90 each. Total ₹9,500.',
      fields: [['Supplier', 'Shree Trims'], ['Bill number', '2281'], ['Amount', '₹9,500'], ['Purchase order', 'Match found']],
      actions: ['Bill matched with order and goods receipt', 'Rate difference of ₹0.10 flagged', 'Queued for payment approval'],
      saved: 'Mistakes are caught before payment',
    },
    {
      id: 'question',
      icon: QuestionIcon,
      name: 'Question from the owner',
      channel: 'Typed in the ERP assistant',
      message: 'Why is dispatch running late this week?',
      fields: [['Topic', 'Dispatch'], ['Period', 'This week'], ['Data used', 'Orders, stock, line plan'], ['Cause', 'Trims for two styles']],
      actions: ['Answer written with the figures behind it', 'Trim supplier reminded', 'Dispatch dates updated for review'],
      saved: 'Answers in seconds, not the next day',
    },
    {
      id: 'school',
      icon: GraduationCapIcon,
      name: 'Message from a parent',
      channel: 'School app message',
      message: 'Good morning, Riya has a fever and will not come to school today.',
      fields: [['Student', 'Riya, class 6B'], ['Type', 'Sick leave'], ['Date', 'Today'], ['Transport', 'Bus stop 4']],
      actions: ['Leave marked in attendance', 'Class teacher and bus driver told', 'Reply prepared for the parent'],
      saved: 'The office phone stays quiet',
    },
  ],
  note: 'Examples of automations we can set up. AI prepares the work and your team stays in control.',
};

export const popup = {
  interests: ['Order entry', 'Approvals', 'Stock and purchase', 'Production planning', 'Reports', 'School office'],
  consent: 'I agree that the ERP team may contact me about my enquiry.',
};

export const solutions = {
  title: 'Six areas where an ERP pays off first',
  intro:
    'We start from the process on your floor, then choose the modules, workflows and reports your team needs, whether you are building a new ERP or improving the one you have.',
  items: [
    {
      art: 'production',
      title: 'Production and PPC',
      text: 'Capacity, line planning, WIP, plan vs actual and delivery risk.',
      outcome: 'Faster planning decisions',
      viz: 'production',
    },
    {
      art: 'inventory',
      title: 'Inventory and purchase',
      text: 'Material planning, stock movement, purchase triggers and supplier follow-up.',
      outcome: 'Fewer stock surprises',
      viz: 'inventory',
    },
    {
      art: 'quality',
      title: 'Quality and inspection',
      text: 'Inspection checklists, defects, CAPA and quality analytics.',
      outcome: 'Traceable quality control',
      viz: 'quality',
    },
    {
      art: 'approvals',
      title: 'Approvals',
      text: 'Digital approval chains with escalation rules and a complete audit trail.',
      outcome: 'No approvals stuck in inboxes',
      viz: 'approvals',
    },
    {
      art: 'maintenance',
      title: 'Maintenance',
      text: 'Preventive schedules, machine downtime, service requests and QR tags.',
      outcome: 'Less unplanned downtime',
      viz: 'maintenance',
    },
    {
      art: 'reports',
      title: 'MIS and AI reporting',
      text: 'Role-based dashboards, scheduled reports and AI-assisted answers.',
      outcome: 'Management clarity, sooner',
      viz: 'ai',
    },
  ],
};

export const industries = {
  title: 'Industries we work with',
  intro: 'One ERP foundation, shaped around the way each kind of business actually moves work.',
  items: [
    {
      art: 'factory',
      name: 'Manufacturing',
      text: 'Planning, production control and quality across plants.',
      value: 'Manufacturing',
      modules: ['Production planning', 'Machine and downtime log', 'Raw material and BOM', 'Quality checks', 'Maintenance', 'Dispatch'],
    },
    {
      art: 'apparel',
      name: 'Garments and apparel',
      text: 'Style-to-shipment flow, bundle tracking, WIP and inspection.',
      value: 'Garments & Apparel',
      modules: ['Style and order plan', 'Cutting and bundles', 'Line-wise output', 'Inspection and defects', 'Fabric and trims', 'Shipment status'],
    },
    {
      art: 'distribution',
      name: 'Trading and distribution',
      text: 'Orders, purchasing, stock and multi-location dispatch.',
      value: 'Trading & Distribution',
      modules: ['Sales orders', 'Purchase and suppliers', 'Multi-location stock', 'Route and dispatch', 'Invoices and payments', 'Customer ledger'],
    },
    {
      art: 'warehouse',
      name: 'Warehouse and logistics',
      text: 'Real-time inventory, picking, movement and traceability.',
      value: 'Warehouse & Logistics',
      modules: ['Goods receipt', 'Bin and rack locations', 'Barcode and QR scans', 'Picking and packing', 'Reorder alerts', 'Stock audit'],
    },
    {
      art: 'education',
      name: 'Schools and institutes',
      text: 'Admissions to results, with parents, teachers and the office on one system.',
      value: 'Education',
      modules: ['Admissions', 'Fees and receipts', 'Student attendance', 'Timetable and cover', 'Exams and results', 'Transport'],
    },
  ],
};

export const automation = {
  title: 'Automations that chase the work for you',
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
  actions: [
    'Notify production manager',
    'Notify purchase team',
    'Route to manager',
    'Create quality task',
    'Notify vendor owner',
    'Prepare MIS summary',
  ],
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

export const sophia = {
  title: 'Not sure where to start? Ask Sophia.',
  intro:
    'Sophia asks a few short questions about your business and the problem you want fixed first, then passes a clear requirement to our ERP team.',
  points: [
    { title: 'Scope your ERP', text: 'Work out which modules and process gaps matter for your business.' },
    { title: 'Spot automation', text: 'Find the triggers, approvals and follow-ups worth automating.' },
    { title: 'Get a next step', text: 'Leave your requirement and contact details for a discovery call.' },
  ],
  cta: 'Chat with Sophia',
  clarity: 'Sophia is a guided, rule-based assistant. It does not connect to your ERP or business data.',
  // The sample mirrors the questions the real assistant asks.
  sample: [
    { role: 'assistant', text: 'Which best describes what you need?' },
    { role: 'user', text: 'I want to improve existing ERP' },
    { role: 'assistant', text: 'Understood. What kind of business is your existing ERP supporting?' },
    { role: 'user', text: 'Garments & Apparel' },
    { role: 'assistant', text: 'What is the biggest gap in the current ERP that you want to fix first?' },
  ],
  sampleReplies: ['Production planning', 'Inventory visibility', 'Approvals & follow-ups'],
};

export const work = {
  title: 'Systems we have built',
  intro: 'Three working systems from manufacturing and workforce operations. Client details are anonymized.',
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
  title: 'Need a new ERP, or want to fix the one you have?',
  intro:
    'Answer five short steps and get an ERP blueprint with recommended modules, web and mobile needs, automation opportunities and a phased plan. It takes about two minutes.',
  includes: ['Recommended ERP modules', 'Web and mobile architecture', 'AI and workflow automation opportunities', 'Phase-wise roadmap'],
  offer: 'Serious requirement? We can also discuss a free one-module prototype concept during discovery.',
};

export const audit = {
  title: 'See where an ERP will create the most value',
  intro:
    'Eight focused questions give you a readiness score, priority modules, risk flags and a phased roadmap built around your operation.',
  includes: [
    'Readiness score across process, data, workflow and implementation',
    'Priority ERP modules mapped to your pain points',
    'Risks that can slow adoption or integration',
    'An indicative Phase 0 to Phase 2 roadmap',
  ],
  offer: 'The report appears on screen as soon as you finish, and you can save it as a PDF.',
};

export const process = {
  title: 'How an ERP project runs with us',
  intro: 'A clear sequence from assessment to a phased rollout, with steady improvement after launch.',
  steps: [
    { title: 'Assess', text: 'Understand your process, data and operational bottlenecks.', output: 'Needs and readiness' },
    { title: 'Plan', text: 'Agree the scope, priorities and milestones.', output: 'Scope and roadmap' },
    { title: 'Configure', text: 'Design modules, permissions and workflows.', output: 'Solution design' },
    { title: 'Test', text: 'Validate core workflows with the people who will use them.', output: 'UAT sign-off' },
    { title: 'Go live', text: 'Deploy carefully, stabilize and support users.', output: 'Rollout' },
    { title: 'Grow', text: 'Measure impact and improve with automation and AI.', output: 'Adopt and optimize' },
  ],
};

export const businessCase = {
  title: "Don't start with software. Start with the friction you can measure.",
  intro:
    'A good ERP scope shows what gets standardized, automated, controlled and reported before anything is built.',
  rows: [
    { today: 'Manual follow-up on every delay', after: 'Workflow automation', detail: 'Triggers, reminders and escalations' },
    { today: 'Several Excel sheets for one order', after: 'One source of truth', detail: 'Shared operational data' },
    { today: 'MIS that arrives a day late', after: 'Live role dashboards', detail: 'Decision-ready numbers' },
    { today: 'Approvals given verbally', after: 'Traceable approval chain', detail: 'Owner, timestamp and status' },
  ],
};

export const reviews = {
  title: 'What the change should feel like for your team',
  items: [
    {
      quote:
        'The workflow is much clearer now. Instead of checking several places for status, the team can see what is pending, who owns it and what needs action.',
      role: 'Operations manager',
      org: 'Garment manufacturing',
    },
    {
      quote:
        'Production visibility became easier because planning, actual progress and exceptions could be reviewed in one structured flow.',
      role: 'Production lead',
      org: 'Apparel operations',
    },
    {
      quote:
        'The mobile workflow makes day-to-day employee actions simpler. Attendance, leave and internal updates are available without switching between tools.',
      role: 'HR and admin team',
      org: 'Manufacturing business',
    },
  ],
  note: 'Representative feedback for layout. Replace with verified client quotes and names before publishing.',
};

export const contact = {
  title: "Let's plan your ERP",
  intro:
    'Share your requirement. We will help you define the right modules, the automation worth doing first and a realistic implementation roadmap.',
  points: ['ERP discovery', 'Automation mapping', 'Scope and roadmap'],
  industries: ['Manufacturing', 'Garments & Apparel', 'Trading & Distribution', 'Warehouse & Logistics', 'Education', 'Other'],
  consent: 'By sending this form, you agree that our team may contact you about your requirement.',
};

export const footer = {
  text: 'ERP consulting, process automation and implementation planning for growing operations.',
  columns: [
    {
      title: 'Explore',
      links: [
        { href: '#solutions', label: 'Solutions' },
        { href: '#industries', label: 'Industries' },
        { href: '#automation', label: 'Automation' },
        { href: '#work', label: 'Our work' },
        { href: '#process', label: 'Process' },
      ],
    },
    {
      title: 'Plan',
      links: [
        { href: '#blueprint', label: 'ERP blueprint' },
        { href: '#audit', label: 'Readiness audit' },
        { href: '#business-case', label: 'Business case' },
        { href: '#contact', label: 'Request a demo' },
      ],
    },
  ],
};
