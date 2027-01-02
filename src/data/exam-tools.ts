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
  /** A page of its own for the marks calculator (margdisha.com/<route>), so Google can show it to people who
   *  search for marks and the key. The guide page then links to it instead of repeating the calculator. */
  calc?: {
    route: string;
    /** Browser title and Google description. */
    title: string;
    description: string;
    h1: string;
    lede: string;
    /** Facts last checked (ISO date), also the sitemap lastmod. */
    updated: string;
    /** Last moment to object to the key, India time ISO without zone. The reminder hides after it. */
    objectBy?: string;
    /** How to count your marks, step by step. */
    steps: string[];
    /** Facts from the board's own notes, each a paragraph. */
    facts: string[];
    faq: { q: string; a: string }[];
  };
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
    // Facts from the notification (29 Jul 2026) and the press note dated 01-01-2027, read 2027-01-02.
    calc: {
      route: 'tg-police-constable-marks-calculator',
      title: 'TG Police Constable Prelims Marks Calculator 2026 (with official key) | MargDisha',
      description: 'Check your TGPRB Police Constable prelims 2026 marks with the official preliminary key: enter right and wrong answers, 0.2 negative marking is applied, and see if you cross the qualifying marks (60 OC, 50 BC, 40 SC/ST).',
      h1: 'TG Police Constable Prelims Marks Calculator 2026',
      lede: 'Count your answers with the official TGPRB preliminary key (exam held on 20 Dec 2026), type how many are right and wrong, and see your marks out of 200 and whether you cross the qualifying marks for your category.',
      updated: '2027-01-02',
      objectBy: '2027-01-04T17:00',
      steps: [
        'Open the official preliminary key PDF below and find your booklet code (A, B, C or D), printed on your question booklet.',
        'Go through your booklet question by question and mark each answer as right, wrong or left blank. Use your own booklet: TGPRB has not published the question paper.',
        'Each booklet has 3 deleted questions in the preliminary key. Leave them out of your right and wrong counts until the final key says how they are treated.',
        'Type the number of right answers and wrong answers in the calculator. Blank answers do not need to be entered.',
        'Pick your category to see if your marks cross the qualifying line.',
      ],
      facts: [
        'Marking: 200 questions, 200 marks, 3 hours. Each right answer gives 1 mark, each wrong answer takes away 0.2 marks (one fifth), and a question left blank gives 0. For example, 120 right and 40 wrong gives 120 − 8 = 112 marks.',
        'Prelims only qualifies you for the next stage (PMT / PET). Once you qualify, the prelims marks do not count for the final selection.',
        'Qualifying marks: 40 of 200 (20%) for SC, ST, Home Guards and Ex-servicemen, 50 (25%) for BC, and 60 (30%) for OC and EWS. TGPRB says 44% of candidates need only 20% and 49% need only 25%.',
        'TGPRB says 3,89,246 candidates were called for the exam on 20 Dec 2026 with 91.5% attendance, for 7,112 posts. 25 of the 200 questions were on Telangana.',
        'Objections to the preliminary key: from 8 AM on 2 Jan to 5 PM on 4 Jan 2027, in your login on tgprb.in, one question at a time with a supporting PDF or JPG, Rs 500 each (refunded if the objection is correct). After the objections, TGPRB publishes the final key and who qualified.',
      ],
      faq: [
        { q: 'Is there negative marking in TG Police Constable prelims?', a: 'Yes. Each wrong answer takes away 0.2 marks, so 5 wrong answers cancel 1 right answer. A question left blank gives 0.' },
        { q: 'How many marks are needed to qualify?', a: 'Out of 200: 60 for OC and EWS, 50 for BC, and 40 for SC, ST, Home Guards and Ex-servicemen.' },
        { q: 'Where is the official key?', a: 'On tgprb.in. TGPRB released the preliminary key on 1 Jan 2027 for booklets A, B, C and D. The links below go straight to the board\'s own files. Keys on coaching websites are unofficial.' },
        { q: 'Is the question paper released?', a: 'No. TGPRB has not published the question paper, so check your answers against your own question booklet.' },
        { q: 'Are these my final marks?', a: 'No. This is an estimate from the preliminary key. Your official result comes from TGPRB after the final key.' },
      ],
    },
  },
];

export const examToolFor = (route: string) => EXAM_TOOLS.find((t) => t.route === route);
/** The exam tool whose marks calculator page is at this route (tg-police-constable-marks-calculator). */
export const calcFor = (route: string) => EXAM_TOOLS.find((t) => t.calc?.route === route);

/** Score after negative marking, rounded to 2 decimals. */
export const examScore = (t: Pick<ExamTool, 'right' | 'wrong'>, correct: number, wrongs: number) =>
  Math.round((correct * t.right - wrongs * t.wrong) * 100) / 100;

/** India-time day count from `now` to the exam start (0 on the exam day, negative after). */
export function daysTo(start: string, now: Date) {
  const ist = (d: Date) => Math.floor((d.getTime() + 5.5 * 3600e3) / 86400e3);
  return ist(new Date(start + ':00+05:30')) - ist(now);
}
