/** Interactive extras on a guide page for an exam that is coming up: a countdown, a score calculator with
 *  negative marking and the qualifying marks, and an exam-day checklist. Every number comes from the official
 *  notification or press note named in `source`. Keyed by guide route (e.g. job/tg-police). */
export interface ExamTool {
  route: string;
  /** Short name shown in the tools, e.g. "TG Police Constable prelims 2026". */
  exam: string;
  /** Exam start in India time, ISO without zone, e.g. 2026-12-20T10:00. The countdown and checklist hide after this day. */
  start: string;
  /** e.g. "Sunday 20 Dec 2026, 10 AM to 1 PM". */
  when: string;
  questions: number;
  /** Marks for each right answer and the marks lost for each wrong one (blank loses nothing). */
  right: number;
  wrong: number;
  /** Qualifying marks out of questions × right. */
  pass: { group: string; marks: number }[];
  checklist: string[];
  source: { label: string; url: string };
  /** After the exam: the board's own question paper and preliminary key, and how to object. No files yet = the
   *  card says the board has not released them (only official links, never coaching-site keys). */
  key?: { note: string; files: { label: string; url: string }[] };
}

export const EXAM_TOOLS: ExamTool[] = [
  {
    // TGPRB PC (Civil et al) 2026 notification dated 29-07-2026 (pages 26-27: 200 questions, 200 marks, 3 hours, 20% negative,
    // qualifying 30/25/20%) and press note dated 10-12-2026 (exam day rules). Both read 2026-12-14.
    route: 'job/tg-police',
    exam: 'TG Police Constable prelims 2026',
    start: '2026-12-20T10:00',
    when: 'Sunday 20 Dec 2026, 10 AM to 1 PM',
    questions: 200, right: 1, wrong: 0.2,
    pass: [
      { group: 'OC / EWS', marks: 60 },
      { group: 'BC', marks: 50 },
      { group: 'SC / ST / Ex-servicemen / Home Guards', marks: 40 },
    ],
    checklist: [
      'Hall ticket downloaded from tgprb.in (before 19 Dec midnight)',
      'Printed on A4 paper',
      'Same photo as the application pasted at the bottom left of page 1, with gum (no pins)',
      'Black or blue ballpoint pen (take two)',
      'Visited the exam centre a day before',
      'No mehendi or tattoos on the fingers (biometric check)',
      'Phone, watch, wallet and bag left at home (no cloak room)',
      'Leave home early: entry from 9 AM, no entry after 10 AM',
    ],
    source: { label: 'TGPRB notification (29 Jul 2026) and press note (10 Dec 2026)', url: 'https://www.tgprb.in/SI_PC_2026/Press%20Note%20dated%2010-12-2026.pdf' },
    // TGPRB press note dated 01-01-2027 and the preliminary key PDF (both read 2027-01-02).
    key: {
      note: 'TGPRB released the preliminary key on 1 Jan 2027 for booklet codes A, B, C and D (3 questions deleted in each booklet). Objections: log in on tgprb.in from 8 AM on 2 Jan to 5 PM on 4 Jan 2027, one question at a time with a supporting PDF or JPG, Rs 500 per objection (refunded if correct). The final key and qualification list come after the objections. TGPRB has not published the question paper itself: use your own booklet.',
      files: [
        { label: 'Preliminary key (booklets A, B, C, D)', url: 'https://www.tgprb.in/SI_PC_2026/PC%20PWT%20Preliminary%20Key.pdf' },
        { label: 'Press note: key and objections (1 Jan 2027)', url: 'https://www.tgprb.in/SI_PC_2026/Press%20Note%20dated%2001-01-2027.pdf' },
        { label: 'Raise an objection (candidate login)', url: 'https://www.tgprb.in/applive/login' },
      ],
    },
  },
];

export const examToolFor = (route: string) => EXAM_TOOLS.find((t) => t.route === route);

/** Score after negative marking, rounded to 2 decimals. */
export const examScore = (t: Pick<ExamTool, 'right' | 'wrong'>, correct: number, wrongs: number) =>
  Math.round((correct * t.right - wrongs * t.wrong) * 100) / 100;

/** India-time day count from `now` to the exam start (0 on the exam day, negative after). */
export function daysTo(start: string, now: Date) {
  const ist = (d: Date) => Math.floor((d.getTime() + 5.5 * 3600e3) / 86400e3);
  return ist(new Date(start + ':00+05:30')) - ist(now);
}
