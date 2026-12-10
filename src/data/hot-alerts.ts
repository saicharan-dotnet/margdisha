// Hot job alerts: short-lived openings shared directly by an employer or recruiter.
// Each alert hides itself after `expires` (the last day it is shown), so old ones never mislead anyone.
// These are not verified government notices: the card always says MargDisha is not the recruiter.

/** A role titled "Documents needed" lists the documents to keep ready, copied from the official notification only
 *  (user, 10 Dec 2026). It shows on the card and adds a "documents" scene to the alert's Short. */
export interface HotRole { title: string; points: string[] }

export interface HotAlert {
  id: string;
  company: string;
  location: string;
  roles: HotRole[];
  /** Apply by email: the address and the referral ID to mention. */
  email?: string;
  /** Or apply on an official website (government recruitment). */
  applyUrl?: { label: string; url: string };
  /** Government recruitment: shows the "check the official notice" note instead of "shared by the company". */
  official?: boolean;
  referral?: string;
  /** Where the alert was found, such as the LinkedIn post or the company's careers page. */
  source?: { label: string; url: string };
  /** ISO dates. */
  posted: string;
  /** The last date to apply (the alert hides itself after it). A "last date tomorrow" Short is made the day before. */
  expires: string;
  /** MargDisha guide page for this job, e.g. job/ap-police (linked from the alert's Short). */
  guide?: string;
  /** An update on a recruitment whose applications are closed (exam dates, hall tickets, results).
   *  `expires` is then the last day the update matters (e.g. the last exam day): its Short is a news Short,
   *  with no "apply" wording and no "last date tomorrow" Short. */
  update?: boolean;
  /** Corner badge of the Short's thumbnail, e.g. "AP DSC". */
  topic?: string;
}

export const HOT_ALERTS: HotAlert[] = [
  {
    // TG TET January 2027. Extension: Mana Telangana, 10 Dec 2026 7:50 PM IST, quoting TG TET chairperson and School
    // Education Director E. Naveen Nicholas: last date now 14 Dec (was 10 Dec), corrections until 12 Dec, 1,03,370 applied
    // by 10 Dec 6 PM. Fees, exam and hall ticket dates agree across Adda247 (10 Dec), Testbook and FreeJobAlert.
    id: 'tg-tet-jan-2027', company: 'TG TET January 2027 · last date extended to 14 Dec', location: 'Telangana',
    roles: [
      { title: 'Last date extended', points: [
        'Apply online and pay the fee until 14 Dec 2026 (was 10 Dec)',
        'Made a mistake in your form? Correct it until 12 Dec 2026',
        'Over 1 lakh people had applied by 10 Dec',
      ] },
      { title: 'Papers and who can write them', points: [
        'Paper 1 (classes 1 to 5): Intermediate with D.El.Ed or B.El.Ed',
        'Paper 2 (classes 6 to 8): degree with B.Ed',
        'Fee: ₹750 for one paper, ₹1,000 for both (SC, ST and PwD: ₹700 and ₹950)',
      ] },
      { title: 'Exam dates', points: [
        'Hall tickets from 28 Dec 2026',
        'Computer-based exam from 3 to 15 Jan 2027',
        'You need a TET pass to apply for TG DSC teacher jobs',
      ] },
    ],
    applyUrl: { label: 'tgtet.aptonline.in', url: 'https://tgtet.aptonline.in/' },
    source: { label: 'TG TET official website', url: 'https://tgtet.aptonline.in/' },
    official: true, topic: 'TG TET', posted: '2026-12-10', expires: '2026-12-14', guide: 'job/tg-tet',
  },
  {
    // APPSC Notification 30/2026 (brief notice 13 Oct 2026). Posts, pay, age and dates agree across Adda247, Pareeksha,
    // GovtJobGuru (updated 2 Dec 2026), Testbook and GovtJobsAlert (read 2026-12-08). The APPSC web note of 20 Nov 2026
    // extended other notifications (27, 31, 32, 34-36/2026), not this one, so the last date stays 8 Dec 2026.
    id: 'appsc-diet-lecturer-2026', company: 'APPSC DIET and SCERT Lecturers 2026 · 160 posts', location: 'Andhra Pradesh',
    roles: [
      { title: 'Posts (Notification 30/2026)', points: [
        'Senior Lecturer in DIET 46 · pay ₹61,960 to ₹1,51,370',
        'Lecturer in SCERT 10 · pay ₹57,700 to ₹1,82,400',
        'Lecturer in DIET 104 · pay ₹54,060 to ₹1,40,540',
      ] },
      { title: 'Who can apply', points: [
        'Age 18 to 44 years as on 1 Jul 2026 (relaxation as per rules)',
        'Qualifications for each subject: see the detailed notification on the APPSC website',
      ] },
      { title: 'Dates', points: [
        'Apply online until 8 Dec 2026, 11:59 PM (last day)',
        'One computer-based exam (CBRT), no screening test · exam date to be announced',
      ] },
    ],
    applyUrl: { label: 'portal-psc.ap.gov.in', url: 'https://portal-psc.ap.gov.in/' },
    source: { label: 'APPSC website (notifications)', url: 'https://portal-psc.ap.gov.in/' },
    official: true, topic: 'APPSC', posted: '2026-12-08', expires: '2026-12-08',
  },
  {
    // APPSC Notification 29/2026 (detailed notice 27 Nov 2026). Facts agree across GovtJobsAlert, KarmaSandhan
    // (updated 30 Nov 2026) and Testkart (2 Dec 2026), read 2026-12-08.
    id: 'appsc-endowments-dc-2026', company: 'APPSC Deputy Commissioner of Endowments 2026 · 6 posts', location: 'Andhra Pradesh',
    roles: [
      { title: 'Who can apply', points: [
        'Advocate with at least 5 years of practice in the AP High Court or the Supreme Court',
        'Must profess the Hindu religion',
        'Age 28 to 44 years as on 1 Jul 2026 (SC, ST, BC, EWS +5 years)',
        'Pay ₹65,360 to ₹1,54,980',
      ] },
      { title: 'Fee and exam', points: [
        'Fee ₹250 + ₹120 exam fee (SC, ST, BC and other exempt groups pay ₹250 only)',
        'Computer-based test: General Studies, Hindu Law, Endowments Act (450 marks), then a computer proficiency test',
        'Exam date to be announced',
      ] },
      { title: 'Dates', points: [
        'Apply online from 30 Nov 2026 to 28 Dec 2026, 11:59 PM',
        'Do the one-time profile registration (OTPR) first, then apply under Notification 29/2026',
      ] },
    ],
    applyUrl: { label: 'portal-psc.ap.gov.in', url: 'https://portal-psc.ap.gov.in/' },
    source: { label: 'APPSC website (notifications)', url: 'https://portal-psc.ap.gov.in/' },
    official: true, topic: 'APPSC', posted: '2026-12-08', expires: '2026-12-28',
  },
  {
    // AP DSC 2026 (APTRT-2026) exam dates. Facts agree across Manabadi (updated 3 Dec 2026), KollegeApply (4 Dec 2026),
    // Testbook and FreeJobAlert (4 Dec 2026): computer based test 20 Dec 2026 to 13 Jan 2027, hall tickets from 14 Dec,
    // official mock test from 5 Dec, all on tet2dsc.apcfss.in. No post-wise dates or shift times in any source yet;
    // Manabadi quotes the department that sessions may change with the number of applicants.
    // tet2dsc.apcfss.in can't be read from this session (blocked); it opened for the 29 Nov alert.
    id: 'ap-dsc-2026-exam', company: 'AP DSC 2026 · written exam (CBT) dates', location: 'Andhra Pradesh',
    roles: [
      { title: 'Exam dates', points: [
        'Computer based test (CBT): 20 Dec 2026 to 13 Jan 2027, in sessions',
        'Hall tickets: from 14 Dec 2026',
        'Official mock test: from 5 Dec 2026',
      ] },
      { title: 'What to do now', points: [
        'Practise the official mock test on tet2dsc.apcfss.in to get used to the computer exam',
        'Download your hall ticket from 14 Dec; it shows your own exam date, session and centre',
        'Merit for SGT and School Assistant: 80% written exam + 20% TET score',
      ] },
    ],
    source: { label: 'AP DSC website (tet2dsc.apcfss.in)', url: 'https://tet2dsc.apcfss.in/' },
    official: true, update: true, topic: 'AP DSC', posted: '2026-12-04', expires: '2027-01-13', guide: 'job/ap-dsc',
  },
  {
    // ASRB Centralized Combined Examination-2026 (F. No. 2(2)/2025-Exam, 11 Nov 2026). Facts agree across Testbook (30 Nov 2026),
    // PW (12 Nov 2026), SarkariJobs (26 Nov 2026) and Biotecnika: 1,254 T-3 + 139 T-4 posts, apply 18 Nov to 17 Dec 2026.
    // asrb.gov.in can't be read from the US or this session; the user checks it opens in India.
    id: 'asrb-t3-t4-2026', company: 'ASRB (ICAR) Technical Assistant 2026 · 1,393 posts', location: 'All India (ICAR institutes and KVKs)',
    roles: [
      { title: 'Posts', points: [
        'Technical Assistant (T-3): 1,254 posts in ICAR institutes, Pay Level 5 (Rs 29,200 to 92,300)',
        'Senior Technical Assistant (T-4): 139 posts in Krishi Vigyan Kendras, Pay Level 6 (Rs 35,400 to 1,12,400)',
        'Fields: agriculture, animal science, fisheries, home science, engineering workshop, library and IT',
      ] },
      { title: 'Who can apply', points: [
        'A bachelor\'s degree in the field: B.Sc Agriculture or Horticulture, B.V.Sc, B.F.Sc, B.Tech or 3-year diploma, BCA or B.Sc CS/IT, library science and others',
        'The degree must be finished by 17 Dec 2026 (students waiting for final results cannot apply)',
        'Age 21 to 30 on 17 Dec 2026 (OBC +3, SC/ST +5, PwBD +10 years)',
      ] },
      { title: 'Dates and fee', points: [
        'Apply online until 17 Dec 2026, 11:59 PM (corrections 18 to 20 Dec)',
        'Fee: Rs 300 general, Rs 150 OBC and EWS (double for both posts); free for SC, ST, PwBD, women and ex-servicemen',
        'Prelims computer test (qualifying) around February 2027, then Mains; no interview',
      ] },
    ],
    applyUrl: { label: 'asrb.gov.in', url: 'https://asrb.gov.in/' },
    source: { label: 'Testbook: ASRB T-3 and T-4 notification', url: 'https://testbook.com/icar-technical-assistant' },
    official: true, posted: '2026-12-02', expires: '2026-12-17',
  },
  {
    // IndiaAI Fellowship 2026-27 (IndiaAI Mission, MeitY). Amounts from the VSSUT college circular, CareerIndia (28 Nov 2026)
    // and Potenue (19 Nov 2026). The first last date was 30 Nov 2026; NewsBytes and India Today (1 Dec 2026) report that
    // UGC extended it to 15 Dec 2026. No UGC notice PDF was readable on 1 Dec 2026.
    id: 'indiaai-fellowship-2026', company: 'IndiaAI Fellowship 2026-27 · for AI projects', location: 'All India',
    roles: [
      { title: 'Money you get', points: [
        'UG and dual degree students: up to Rs 1 lakh',
        'PG students: up to Rs 2 lakh',
        'Plus up to Rs 1 lakh once if your paper is accepted at a top AI conference',
      ] },
      { title: 'Who can apply', points: [
        'Full-time Indian students in final-year UG / dual degree, or PG semesters 1 to 3',
        'You need an AI project, some AI or data courses and good marks (see the guidelines)',
        'Your college must be registered on the IndiaAI fellowship portal',
      ] },
      { title: 'How to apply', points: [
        'Apply online until 15 Dec 2026 (extended from 30 Nov)',
        'Your project guide checks and forwards the application',
      ] },
    ],
    applyUrl: { label: 'fellowship.indiaai.gov.in', url: 'https://fellowship.indiaai.gov.in/' },
    source: { label: 'IndiaAI Mission', url: 'https://indiaai.gov.in/article/indiaai-fellowship-under-the-indiaai-mission' },
    official: true, posted: '2026-12-01', expires: '2026-12-15',
  },
  {
    // Facts from Deccan Chronicle (10 Nov 2026) and The Hans India (11 Nov 2026) reports of the APPSC Group-II notification;
    // both give 720 posts (471 executive, 249 non-executive), 10 Nov to 11 Dec 2026 and the 21 Feb 2027 screening test.
    id: 'appsc-group2-2026', company: 'APPSC Group-II 2026 · 720 posts', location: 'Andhra Pradesh',
    roles: [
      { title: 'Posts: 471 executive, 249 non-executive', points: [
        'Deputy Tahsildar 203 · Deputy MPDO 176 · GST officer 40 · Prohibition and Excise SI 29',
        'Assistant Section Officer 80 · Senior Accountant 91 · and other posts',
      ] },
      { title: 'Who can apply', points: [
        'A bachelor\'s degree from a recognised university',
        'Age limits and fees: see the detailed notification',
      ] },
      { title: 'Dates', points: [
        'Apply online until 11 Dec 2026, 11:59 PM',
        'Screening test (offline, OMR): 21 Feb 2027',
        'Main exam (computer-based): date to be announced',
      ] },
    ],
    applyUrl: { label: 'portal-psc.ap.gov.in', url: 'https://portal-psc.ap.gov.in/' },
    source: { label: 'APPSC website (notifications)', url: 'https://portal-psc.ap.gov.in/' },
    official: true, posted: '2026-11-30', expires: '2026-12-11', guide: 'job/ap-group2',
  },
  {
    // Facts from the DSC-TRC-1/2026 notifications as reported by FreeJobAlert, Testbook and CareerPower (read 2026-11-29);
    // all three agree on the posts, dates, age and fee below.
    id: 'ap-dsc-2026', company: 'AP DSC 2026 · 2,721 teacher posts', location: 'Andhra Pradesh',
    roles: [
      { title: 'Posts', points: [
        'SGT 1,205 · School Assistant 906 (regular schools)',
        'Special education SA 150 · SGT 200',
        'Residential societies: Principal 30, PGT 81, TGT 113, PD 2, PET 34',
      ] },
      { title: 'Who can apply', points: [
        'SGT: Intermediate with D.El.Ed and TET Paper 1 · School Assistant: degree with B.Ed and TET Paper 2',
        'Age 18 to 44 as on 1 Jul 2026 (SC, ST, BC, EWS up to 49; PwBD up to 54)',
        'Fee ₹1,000 per post',
      ] },
      { title: 'Dates', points: [
        'Last date to apply and pay the fee: 30 Nov 2026',
        'Mock test 5 Dec · hall tickets 14 Dec · exam 20 Dec 2026 to 13 Jan 2027',
        'SGT and SA merit: 80% written exam + 20% TET score',
      ] },
    ],
    applyUrl: { label: 'tet2dsc.apcfss.in', url: 'https://tet2dsc.apcfss.in/' },
    source: { label: 'AP School Education DSC website', url: 'https://tet2dsc.apcfss.in/' },
    official: true, posted: '2026-11-29', expires: '2026-11-30', guide: 'job/ap-dsc',
  },
  {
    // Facts from the SLPRB notifications Rc.No.81 and 91/SLPRB/2026 (16 Sep 2026) and the press note of 26 Nov 2026,
    // as reported by AllExamReview, APTeachers and CareerPower (read 2026-11-27); only figures two sources agree on.
    id: 'ap-police-si-constable-2026', company: 'AP Police · SI and Constable 2026 (SLPRB)', location: 'Andhra Pradesh',
    roles: [
      { title: 'Sub-Inspector (Civil 253, RSI AR 116, SPF 9) · 378 posts', points: [
        'Any degree',
        'Age 21 to 27 years as on 1 Jul 2026 (SC, ST, BC, EWS +5 years)',
        'Fee ₹600; ₹300 for SC/ST of AP',
        'Preliminary written test on 28 Feb 2027',
      ] },
      { title: 'Police Constable (Civil 542, AR 285), Firemen 158, Jail Warders 171', points: [
        'Intermediate (12th) pass',
        'Age 18 to 24 for constables, 18 to 32 for firemen and warders, as on 1 Jul 2026 (SC, ST, BC, EWS +5 years)',
        'Fee ₹300; ₹150 for SC/ST of AP · pay ₹25,220 to ₹80,910',
        'Preliminary written test on 31 Jan 2027',
      ] },
      { title: 'How to apply', points: [
        'Apply online from 27 Nov 2026, 5 PM to 16 Dec 2026, 5 PM',
        'Selection: preliminary test (qualifying), height and physical tests, final written exam, documents and medical',
        'Communication, driver, mechanic, FSL and driver-operator posts: dates to be announced separately',
      ] },
    ],
    applyUrl: { label: 'apslprb.onlineportal.org.in', url: 'https://apslprb.onlineportal.org.in/apply-online/' },
    source: { label: 'AP Police Recruitment Board website (Recruitment)', url: 'https://slprb.ap.gov.in/' },
    official: true, posted: '2026-11-27', expires: '2026-12-16', guide: 'job/ap-police',
  },
  {
    // Facts from the CEN 08/2026 coverage (Adda247, CareerPower, PW, read 2026-11-23); the RRB sites block our servers.
    id: 'rrb-station-master-cen-08-2026', company: 'Railways · Station Master (RRB CEN 08/2026)', location: 'All India, all RRBs',
    roles: [
      { title: 'Station Master · Level 6, starting basic pay ₹35,400', points: [
        'About 1,265 posts across all RRBs (check your RRB in the official notice)',
        'Any graduate; degree must be complete by 25 Nov 2026 (result awaited = not eligible)',
        'Age 20 to 33 years as on 1 Jan 2027 (OBC +3, SC/ST +5 years)',
        'Fee ₹500 (₹400 refunded after the CBT); ₹250 for SC/ST, women and other listed groups',
        'Selection: computer test (CBT), aptitude test (CBAT), documents, medical',
        'Last date 25 Nov 2026, 11:59 PM · fee by 27 Nov · corrections 28 Nov to 7 Dec',
      ] },
    ],
    applyUrl: { label: 'rrbapply.gov.in', url: 'https://www.rrbapply.gov.in/' },
    source: { label: 'Official RRB website (CEN 08/2026 → Notification)', url: 'https://rrb.indianrailways.gov.in/secunderabad' },
    official: true, posted: '2026-10-27', expires: '2026-11-25',
  },
  {
    id: 'codegama-2026-11', company: 'CodeGama Pvt Ltd', location: 'Bengaluru',
    roles: [
      { title: 'Operations Executive (bulk hiring)', points: ['Freshers only', 'Male candidates only', 'Degree completed in any stream', 'Good communication and basic MS Excel', 'Rotational shifts; willing to relocate to Bengaluru', 'CTC up to ₹2 LPA, based on skills'] },
      { title: 'Digital Marketing Executive', points: ['2 years of experience', 'Salary based on performance'] },
      { title: 'Support Executive', points: [] },
    ],
    email: 'marketing@codegama.com', referral: 'CODEGAMA-OPS26',
    posted: '2026-11-19', expires: '2026-12-03',
  },
];

/** Alerts still running today (the expiry day itself included). */
export function liveAlerts(today = new Date()): HotAlert[] {
  return HOT_ALERTS.filter((a) => new Date(a.expires + 'T23:59:59+05:30') >= today);
}
