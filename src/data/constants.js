export const CATEGORIES = [
  'Academic Issues',
  'Examination Issues',
  'Fee and Scholarship Issues',
  'Attendance Issues',
  'Hostel and Accommodation',
  'Technical Support',
  'Infrastructure',
  'Mental Wellbeing',
  'Other Issues',
];

export const STATUS_FLOW = [
  'Submitted',
  'Classified',
  'Assigned',
  'In Progress',
  'Resolved',
];

export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

export const SLA_HOURS_BY_PRIORITY = {
  Critical: 4,
  High: 24,
  Medium: 48,
  Low: 72,
};

export const CATEGORY_TO_DEPARTMENT = {
  'Academic Issues': {
    id: 'dept-academic',
    name: 'Academic Department',
    shortName: 'Academics',
    email: 'academics@smartcampus.edu',
    slaMultiplier: 1,
    description: 'Course registration, syllabus, faculty advising, grades, and attendance corrections.',
  },
  'Examination Issues': {
    id: 'dept-exam',
    name: 'Examination Department',
    shortName: 'Examinations',
    email: 'exams@smartcampus.edu',
    slaMultiplier: 0.75,
    description: 'Hall tickets, exam timetables, revaluation, marks memos, and exam portal errors.',
  },
  'Fee and Scholarship Issues': {
    id: 'dept-accounts',
    name: 'Accounts Department',
    shortName: 'Accounts & Finance',
    email: 'accounts@smartcampus.edu',
    slaMultiplier: 1,
    description: 'Tuition fee receipts, reimbursement, scholarship disbursement, and refund tracking.',
  },
  'Attendance Issues': {
    id: 'dept-academic',
    name: 'Academic Department',
    shortName: 'Academics',
    email: 'attendance@smartcampus.edu',
    slaMultiplier: 1,
    description: 'Biometric sync errors, medical leave attendance condonation, and lab records.',
  },
  'Hostel and Accommodation': {
    id: 'dept-hostel',
    name: 'Hostel Administration',
    shortName: 'Hostel Admin',
    email: 'hostel@smartcampus.edu',
    slaMultiplier: 0.8,
    description: 'Water supply, room allocation, mess quality, maintenance, and hostel security.',
  },
  'Technical Support': {
    id: 'dept-tech',
    name: 'Technical Support',
    shortName: 'IT & Portal Support',
    email: 'ithelp@smartcampus.edu',
    slaMultiplier: 0.8,
    description: 'LMS login, campus Wi-Fi, ERP portal access, institutional email, and ID card tech.',
  },
  'Infrastructure': {
    id: 'dept-infra',
    name: 'Campus Facilities & Infrastructure',
    shortName: 'Infrastructure',
    email: 'facilities@smartcampus.edu',
    slaMultiplier: 1,
    description: 'Classroom projectors, lab equipment, AC/power outages, lifts, and campus safety.',
  },
  'Mental Wellbeing': {
    id: 'dept-wellbeing',
    name: 'Student Wellbeing & Counseling Center',
    shortName: 'Wellbeing Center',
    email: 'wellbeing@smartcampus.edu',
    slaMultiplier: 0.5,
    description: 'Confidential counseling support, stress & anxiety guidance, and human crisis outreach.',
  },
  'Other Issues': {
    id: 'dept-affairs',
    name: 'Student Affairs Office',
    shortName: 'Student Affairs',
    email: 'studentaffairs@smartcampus.edu',
    slaMultiplier: 1.2,
    description: 'General campus inquiries, transport, clubs, ID replacements, and uncategorized requests.',
  },
};

export const PRIORITY_STYLES = {
  Critical: {
    badge: 'bg-rose-50 text-rose-700 border border-rose-200',
    dot: 'bg-rose-600',
    ring: 'ring-rose-500/20',
  },
  High: {
    badge: 'bg-amber-50 text-amber-700 border border-amber-200',
    dot: 'bg-amber-500',
    ring: 'ring-amber-500/20',
  },
  Medium: {
    badge: 'bg-blue-50 text-blue-700 border border-blue-200',
    dot: 'bg-blue-600',
    ring: 'ring-blue-500/20',
  },
  Low: {
    badge: 'bg-slate-100 text-slate-700 border border-slate-200',
    dot: 'bg-slate-500',
    ring: 'ring-slate-500/20',
  },
};

export const STATUS_STYLES = {
  Submitted: 'bg-slate-100 text-slate-700 border border-slate-200',
  Classified: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  Assigned: 'bg-sky-50 text-sky-700 border border-sky-200',
  'In Progress': 'bg-amber-50 text-amber-700 border border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};
