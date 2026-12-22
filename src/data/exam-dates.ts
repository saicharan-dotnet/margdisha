/**
 * Exam dates for the 2027 season: board exams (10th and Intermediate) and the big entrance exams.
 * "official" rows are copied from the board's or NTA's own notice; "tentative" means the board itself
 * called the schedule tentative; "expected" entries have no dates yet and only say what usually happens.
 * A row disappears the day after it ends, and an entry with no rows left disappears with it,
 * so the page never shows something that is already over (user rule, 2026-11-26).
 * When a board announces its dates, change the entry to "official" and add rows.
 */
export interface DateRow {
  what: string;
  /** ISO date (YYYY-MM-DD). */
  from: string;
  /** Last day, when the row is a range. */
  to?: string;
  /** The row shown on the card (the exam itself), while it is not over. */
  main?: boolean;
}

export type DateStatus = 'official' | 'tentative' | 'expected';
export type DateGroup = 'board' | 'entrance';

export interface ExamDates {
  id: string;
  name: string;
  group: DateGroup;
  /** Telangana, Andhra Pradesh, All India, or another state's name. */
  region: string;
  status: DateStatus;
  rows: DateRow[];
  /** For "expected" entries: what usually happens, in plain words. */
  expect?: string;
  source: { label: string; url: string };
  /** ISO date the dates were last checked. */
  checked: string;
  /** MargDisha guide page, e.g. exam/neet. */
  guide?: string;
}

export const EXAM_DATES: ExamDates[] = [
  // ---------- Board exams ----------
  { id: 'tg-ssc', name: 'Telangana 10th class (SSC) public exams', group: 'board', region: 'Telangana', status: 'official', checked: '2026-12-11',
    source: { label: 'bse.telangana.gov.in', url: 'https://bse.telangana.gov.in/' },
    rows: [
      { what: 'All papers', from: '2027-03-18', to: '2027-04-13', main: true },
      { what: 'First Language', from: '2027-03-18' },
      { what: 'Second Language', from: '2027-03-20' },
      { what: 'English', from: '2027-03-24' },
      { what: 'Mathematics', from: '2027-03-29' },
      { what: 'Physical Science', from: '2027-04-02' },
      { what: 'Biological Science', from: '2027-04-06' },
      { what: 'Social Studies', from: '2027-04-10' },
      { what: 'OSSC and vocational papers', from: '2027-04-12', to: '2027-04-13' },
    ] },
  { id: 'ap-ssc', name: 'Andhra Pradesh 10th class (SSC) public exams', group: 'board', region: 'Andhra Pradesh', status: 'official', checked: '2026-12-11',
    source: { label: 'bse.ap.gov.in', url: 'https://bse.ap.gov.in/' },
    rows: [
      { what: 'All papers', from: '2027-03-15', to: '2027-03-31', main: true },
      { what: 'First Language', from: '2027-03-15' },
      { what: 'Second Language', from: '2027-03-17' },
      { what: 'English', from: '2027-03-19' },
      { what: 'Mathematics', from: '2027-03-23' },
      { what: 'Physical Science', from: '2027-03-25' },
      { what: 'Biological Science', from: '2027-03-27' },
      { what: 'Social Studies', from: '2027-03-29' },
      { what: 'Composite and OSSC second papers, vocational', from: '2027-03-30', to: '2027-03-31' },
    ] },
  { id: 'tg-inter', name: 'Telangana Intermediate (IPE) exams', group: 'board', region: 'Telangana', status: 'tentative', checked: '2026-12-11',
    source: { label: 'tgbie.cgg.gov.in', url: 'https://tgbie.cgg.gov.in/' },
    rows: [
      { what: 'Environmental Education', from: '2027-01-27' },
      { what: 'Ethics and Human Values; first year English practical', from: '2027-01-29' },
      { what: 'Second year practicals', from: '2027-02-01', to: '2027-02-10' },
      { what: 'First year practicals', from: '2027-02-11', to: '2027-02-18' },
      { what: 'First year theory exams', from: '2027-02-24', to: '2027-03-19', main: true },
      { what: 'Second year theory exams', from: '2027-02-25', to: '2027-03-20' },
    ] },
  { id: 'ap-inter', name: 'Andhra Pradesh Intermediate (IPE) exams', group: 'board', region: 'Andhra Pradesh', status: 'official', checked: '2026-12-11',
    source: { label: 'bie.ap.gov.in', url: 'https://bie.ap.gov.in/' },
    rows: [
      { what: 'Ethics and Human Values', from: '2027-01-27' },
      { what: 'Environmental Education', from: '2027-01-29' },
      { what: 'Practicals (general courses)', from: '2027-02-01', to: '2027-02-10' },
      { what: 'First year theory exams', from: '2027-02-24', to: '2027-03-15', main: true },
      { what: 'Second year theory exams', from: '2027-02-25', to: '2027-03-16' },
    ] },
  { id: 'cbse', name: 'CBSE Class 10 and Class 12 board exams', group: 'board', region: 'All India', status: 'official', checked: '2026-12-11',
    source: { label: 'cbse.gov.in', url: 'https://www.cbse.gov.in/' },
    rows: [
      { what: 'Class 10 exams', from: '2027-02-16', to: '2027-03-09', main: true },
      { what: 'Class 12 exams', from: '2027-02-16', to: '2027-04-09' },
    ] },

  // ---------- Entrance exams ----------
  { id: 'jee-main-1', name: 'JEE Main 2027, Session 1', group: 'entrance', region: 'All India', status: 'official', checked: '2026-12-11', guide: 'exam/jee-main',
    source: { label: 'jeemain.nta.nic.in', url: 'https://jeemain.nta.nic.in/' },
    rows: [
      { what: 'Exam city slip', from: '2026-12-30' },
      { what: 'Admit card', from: '2027-01-13' },
      { what: 'Exam (20, 21, 22, 23, 24 and 28 January)', from: '2027-01-20', to: '2027-01-28', main: true },
    ] },
  { id: 'jee-main-2', name: 'JEE Main 2027, Session 2', group: 'entrance', region: 'All India', status: 'official', checked: '2026-12-11', guide: 'exam/jee-main',
    source: { label: 'jeemain.nta.nic.in', url: 'https://jeemain.nta.nic.in/' },
    rows: [
      { what: 'Apply online (fee by 3 February)', from: '2027-01-05', to: '2027-02-03' },
      { what: 'Late form with ₹500 extra', from: '2027-02-04', to: '2027-02-07' },
      { what: 'Correct your form', from: '2027-02-08', to: '2027-02-10' },
      { what: 'Exam city slip', from: '2027-03-12' },
      { what: 'Admit card', from: '2027-03-25' },
      { what: 'Exam', from: '2027-04-02', to: '2027-04-07', main: true },
    ] },
  { id: 'neet', name: 'NEET UG 2027', group: 'entrance', region: 'All India', status: 'expected', checked: '2026-12-11', guide: 'exam/neet',
    source: { label: 'neet.nta.nic.in', url: 'https://neet.nta.nic.in/' }, rows: [],
    expect: 'Not announced yet. Forms usually open in February for about a month, and the exam is usually on the first Sunday of May.' },
  { id: 'ts-eapcet', name: 'TG EAPCET 2027 (EAMCET)', group: 'entrance', region: 'Telangana', status: 'expected', checked: '2026-12-11', guide: 'exam/ts-eapcet',
    source: { label: 'eapcet.tgche.ac.in', url: 'https://eapcet.tgche.ac.in/' }, rows: [],
    expect: 'Not announced yet. Forms usually open in late February; agriculture and pharmacy exams in late April and engineering in early May.' },
  { id: 'ap-eapcet', name: 'AP EAPCET 2027 (EAMCET)', group: 'entrance', region: 'Andhra Pradesh', status: 'expected', checked: '2026-12-11', guide: 'exam/ap-eapcet',
    source: { label: 'cets.apsche.ap.gov.in', url: 'https://cets.apsche.ap.gov.in/' }, rows: [],
    expect: 'Not announced yet. Forms usually open in March and the exam is usually in May.' },
  { id: 'mht-cet', name: 'MHT CET 2027 (Maharashtra)', group: 'entrance', region: 'Maharashtra', status: 'tentative', checked: '2026-12-11', guide: 'exam/mht-cet',
    source: { label: 'cetcell.mahacet.org', url: 'https://cetcell.mahacet.org/' },
    rows: [
      { what: 'First attempt, PCB group', from: '2027-04-08', to: '2027-04-13' },
      { what: 'First attempt, PCM group', from: '2027-04-16', to: '2027-04-26' },
      { what: 'Second attempt, PCB group', from: '2027-05-06', to: '2027-05-08' },
      { what: 'Second attempt, PCM group', from: '2027-05-10', to: '2027-05-15' },
    ] },
  { id: 'kcet', name: 'KCET 2027 (Karnataka)', group: 'entrance', region: 'Karnataka', status: 'expected', checked: '2026-12-11', guide: 'exam/kcet',
    source: { label: 'cetonline.karnataka.gov.in/kea', url: 'https://cetonline.karnataka.gov.in/kea/' }, rows: [],
    expect: 'Not announced yet. Forms usually open in January and the exam is usually in mid or late April.' },
  { id: 'wbjee', name: 'WBJEE 2027 (West Bengal)', group: 'entrance', region: 'West Bengal', status: 'expected', checked: '2026-12-11', guide: 'exam/wbjee',
    source: { label: 'wbjeeb.nic.in', url: 'https://wbjeeb.nic.in/' }, rows: [],
    expect: 'Not announced yet. Forms usually open in late December or January and the exam is usually in late April.' },
  { id: 'keam', name: 'KEAM 2027 (Kerala)', group: 'entrance', region: 'Kerala', status: 'expected', checked: '2026-12-11', guide: 'exam/keam',
    source: { label: 'cee.kerala.gov.in', url: 'https://cee.kerala.gov.in/' }, rows: [],
    expect: 'Not announced yet. Forms usually open in January or February and the computer-based exam is usually in April.' },
];

/** Today's date in India as YYYY-MM-DD. */
export const todayIST = (now = new Date()) => new Date(now.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);

/** Rows that are not over yet (a row stays on its last day). */
export const openRows = (e: ExamDates, today = todayIST()) => e.rows.filter((r) => (r.to ?? r.from) >= today);

/** Entries still worth showing, soonest first; "expected" entries (no dates yet) after the dated ones. */
export function upcomingDates(list = EXAM_DATES, today = todayIST()): (ExamDates & { left: DateRow[] })[] {
  return list
    .map((e) => ({ ...e, left: openRows(e, today) }))
    .filter((e) => e.status === 'expected' || e.left.length > 0)
    .sort((a, b) => (a.left[0]?.from ?? '9999').localeCompare(b.left[0]?.from ?? '9999'));
}

/** The row a card leads with: the main exam row while it is still ahead, else the next row. */
export const headRow = (e: { left: DateRow[] }) => e.left.find((r) => r.main) ?? e.left[0];

/** Whole days from today to an ISO date (0 = today). */
export const daysUntil = (iso: string, today = todayIST()) => Math.round((Date.parse(iso) - Date.parse(today)) / 86400e3);

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dm = (iso: string) => `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]}`;
/** "20 Jan 2027" or "20 – 28 Jan 2027" or "24 Feb – 15 Mar 2027". */
export function rangeText(r: DateRow): string {
  const y = r.from.slice(0, 4);
  if (!r.to || r.to === r.from) return `${dm(r.from)} ${y}`;
  const sameMonth = r.from.slice(0, 7) === r.to.slice(0, 7);
  return sameMonth ? `${Number(r.from.slice(8, 10))} – ${dm(r.to)} ${r.to.slice(0, 4)}` : `${dm(r.from)}${r.from.slice(0, 4) === r.to.slice(0, 4) ? '' : ' ' + y} – ${dm(r.to)} ${r.to.slice(0, 4)}`;
}
