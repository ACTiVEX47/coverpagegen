export const DOC_TYPES = {
  lab: { label: 'Lab Record', short: 'Lab', title: 'LAB RECORD', nameLabel: 'Lab name', namePlaceholder: 'e.g. Physics' },
  quiz: { label: 'Quiz Test', short: 'Quiz', title: 'QUIZ TEST', nameLabel: 'Subject name', namePlaceholder: 'e.g. Engineering Chemistry' },
  assignment: { label: 'Assignment', short: 'Assignment', title: 'ASSIGNMENT', nameLabel: 'Subject name', namePlaceholder: 'e.g. Engineering Mathematics' },
};

export const TEMPLATES = [
  { id: 'tab-1', name: 'Boxed' },
  { id: 'tab-2', name: 'Simple list' },
  { id: 'tab-3', name: 'Open' },
  { id: 'tab-4', name: 'Split' },
];

export const DEFAULT_FORM = {
  name: '', reg: '', school: '', branch: '', section: '', semester: '',
  lab: '', subjectCode: '', teacher1: '', teacher2: '', group: '', subGroup: '',
  submitDate: '', submitTime: '',
};

export const DEFAULT_TOGGLES = {
  secActive: true,
  groupActive: true,
  subGroupActive: true,
  tearLine: true,
  dateActive: false,
  timeActive: false,
};

// 2026-11-27 -> "27 / 11 / 2026"
export function formatDate(value) {
  if (!value) return '';
  const [y, m, d] = value.split('-');
  if (!y || !m || !d) return '';
  return `${d} / ${m} / ${y}`;
}

// 14:30 -> "2:30 PM"
export function formatTime(value) {
  if (!value) return '';
  const [h, m] = value.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return '';
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
