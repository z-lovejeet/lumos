export type NavIconKey =
  | 'dashboard'
  | 'health'
  | 'compare'
  | 'semesters'
  | 'subjects'
  | 'marks'
  | 'attendance'
  | 'notes'
  | 'predictions'
  | 'target'
  | 'strategy'
  | 'calculator'
  | 'chat'
  | 'scanner'
  | 'transcript'
  | 'pyq'
  | 'schemes'
  | 'scales'
  | 'career'
  | 'achievements'
  | 'export'
  | 'profile';

export interface NavItem {
  name: string;
  href: string;
  description: string;
  iconKey: NavIconKey;
  matchPrefixes?: string[];
  keywords?: string[];
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        name: 'Dashboard',
        href: '/dashboard',
        description: 'SGPA barometer, active courses, and academic pulse',
        iconKey: 'dashboard',
        keywords: ['home', 'summary', 'gpa', 'cgpa'],
      },
      {
        name: 'Semester Health',
        href: '/health',
        description: '3-pillar diagnostic across grades, risk, and attendance',
        iconKey: 'health',
        keywords: ['diagnostics', 'audit', 'risk'],
      },
      {
        name: 'Compare Semesters',
        href: '/compare',
        description: 'Side-by-side term deltas for SGPA, credits, and attendance',
        iconKey: 'compare',
        keywords: ['diff', 'delta', 'terms'],
      },
    ],
  },
  {
    id: 'academics',
    label: 'Academics',
    items: [
      {
        name: 'Semesters',
        href: '/semesters',
        description: 'Manage academic terms, timelines, and credit totals',
        iconKey: 'semesters',
        keywords: ['terms', 'calendar'],
      },
      {
        name: 'Subjects',
        href: '/subjects',
        description: 'Course hubs, evaluations, and faculty directory',
        iconKey: 'subjects',
        keywords: ['courses', 'classes'],
      },
      {
        name: 'Marks Entry',
        href: '/marks',
        description: 'Log component marks and inspect weight progress',
        iconKey: 'marks',
        keywords: ['scores', 'exams', 'grades'],
      },
      {
        name: 'Attendance',
        href: '/attendance',
        description: 'Class tracker, safe bunk buffers, and recovery streaks',
        iconKey: 'attendance',
        keywords: ['bunk', 'classes', '75%'],
      },
      {
        name: 'Study Notes',
        href: '/notes',
        description: 'Course notebooks, formulas, and revision checklists',
        iconKey: 'notes',
        keywords: ['notebook', 'formulas'],
      },
    ],
  },
  {
    id: 'strategy-ai',
    label: 'Strategy & AI',
    items: [
      {
        name: 'Predictions',
        href: '/predictions',
        description: 'Multi-factor grade forecasts and strategic opportunities',
        iconKey: 'predictions',
        keywords: ['forecast', 'projected'],
      },
      {
        name: 'Target Grade',
        href: '/target-grade',
        description: 'Course optimizer, SGPA planner, and degree forecaster',
        iconKey: 'target',
        keywords: ['goal', 'required marks'],
      },
      {
        name: 'What-If Strategy',
        href: '/what-if',
        description: 'Interactive score sliders and scenario simulations',
        iconKey: 'strategy',
        matchPrefixes: ['/what-if', '/strategy'],
        keywords: ['simulator', 'scenario'],
      },
      {
        name: 'GPA Calculator',
        href: '/calculator',
        description: 'Curve adjustments and live SGPA/CGPA calculations',
        iconKey: 'calculator',
        keywords: ['sgpa', 'cgpa', 'override'],
      },
      {
        name: 'AI Copilot',
        href: '/chat',
        description: 'Context-aware academic advising powered by your records',
        iconKey: 'chat',
        keywords: ['assistant', 'advisor', 'llm'],
      },
    ],
  },
  {
    id: 'tools-records',
    label: 'Tools & Records',
    items: [
      {
        name: 'Smart Scanner',
        href: '/scanner',
        description: 'Extract marks from uploaded marksheets using OCR',
        iconKey: 'scanner',
        keywords: ['ocr', 'scan', 'upload'],
      },
      {
        name: 'Transcript Parser',
        href: '/transcript',
        description: 'Import courses and credits from PDF transcripts',
        iconKey: 'transcript',
        keywords: ['pdf', 'import'],
      },
      {
        name: 'PYQ Analyzer',
        href: '/pyq',
        description: 'Analyze topic weightage across past exam questions',
        iconKey: 'pyq',
        keywords: ['questions', 'exam prep'],
      },
      {
        name: 'Marking Schemes',
        href: '/marking-schemes',
        description: 'Configure evaluation weight templates per course',
        iconKey: 'schemes',
        keywords: ['weights', 'rubric'],
      },
      {
        name: 'Grade Scales',
        href: '/grade-scales',
        description: 'Manage custom 10-point or 4.0 grading thresholds',
        iconKey: 'scales',
        keywords: ['grading', 'gpa scale'],
      },
      {
        name: 'Career Center',
        href: '/career',
        description: 'MS abroad readiness, TUM planner, internships, and projects',
        iconKey: 'career',
        keywords: ['ms', 'tum', 'internships', 'projects'],
      },
      {
        name: 'Achievements',
        href: '/achievements',
        description: 'Academic milestones and consistency streaks',
        iconKey: 'achievements',
        keywords: ['badges', 'streaks'],
      },
      {
        name: 'Export Center',
        href: '/export',
        description: 'Download PDF, Excel, or CSV academic reports',
        iconKey: 'export',
        keywords: ['pdf', 'xlsx', 'csv', 'download'],
      },
      {
        name: 'Profile',
        href: '/profile',
        description: 'Student details, baseline credits, and target SGPA',
        iconKey: 'profile',
        keywords: ['account', 'settings', 'baseline'],
      },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export function findNavItemByPath(
  pathname: string | null | undefined
): { group: NavGroup; item: NavItem } | null {
  if (!pathname) return null;

  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      const prefixes = item.matchPrefixes ?? [item.href];
      const matches = prefixes.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
      );
      if (matches) {
        return { group, item };
      }
    }
  }

  return null;
}
