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
  /** State for Google's job listing when `location` names none (e.g. All India posts: the recruiting office's state). */
  region?: string;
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
  /** The Telegram channel already has this new alert (e.g. a remake under a new id): its new-job Short is made without posting again (the last-date post still goes out). */
  telegramDone?: boolean;
  /** Corner badge of the Short's thumbnail, e.g. "AP DSC". */
  topic?: string;
  /** Can candidates from Andhra Pradesh and Telangana apply? Only needed when `location` is neither AP/TG nor
   *  "All India": true for another state's posts open to all of India, false for All India posts that still need
   *  another state's domicile or language. See apTgCanApply. */
  apTgCanApply?: boolean;
}

const HOME_STATES = /Telangana|Andhra Pradesh|\bTG\b|\bAP\b|\bTS\b/;
/** Posts in Telangana or Andhra Pradesh. */
export const homeState = (a: Pick<HotAlert, 'location'>) => HOME_STATES.test(a.location);
/** User rule (23 Dec 2026): a job from outside AP and TG gets a Short (and the All India tab) only if candidates from
 *  Andhra Pradesh and Telangana can apply, and the Short must say so. Other states' own jobs usually need that
 *  state's domicile or language, so they need apTgCanApply: true to count. */
export const apTgCanApply = (a: Pick<HotAlert, 'location' | 'apTgCanApply'>) =>
  a.apTgCanApply ?? (homeState(a) || /\bAll[ -]India\b|all states|anywhere in India/i.test(a.location));

export const HOT_ALERTS: HotAlert[] = [
  {
    // Indian Navy SSC Officers, course commencing January 2028 (ST 28) at INA Ezhimala. joinindiannavy.gov.in is not
    // reachable from our servers; posts, qualifications, birth-date ranges, dates, pay and selection agree across SSBCrack,
    // FreeJobAlert and GovtJobsAlert (read 1 Jan 2027). Left out where they differ: the fee and the Education branch age.
    id: 'navy-ssc-jan-2028', company: 'Indian Navy SSC Officers (Jan 2028 course) · 270 posts', location: 'All India', region: 'Kerala',
    roles: [
      { title: '270 officer posts in 12 entries (Short Service Commission)', points: [
        'Executive GS(X)/Hydro 80 · Electrical 55 · Engineering 28 · Pilot 24 · Naval Air Operations 18 · Naval Constructor 18',
        'Education 12 · Logistics 10 · Submarine Tech (Engineering 8, Electrical 8, men only) · Air Traffic Controller 7 · Law 2 (men only)',
        'Starts as Sub Lieutenant, about ₹1,20,000 a month gross plus allowances',
      ] },
      { title: 'Who can apply', points: [
        'Unmarried men and women from all states, including Andhra Pradesh and Telangana',
        'Executive, Pilot, Naval Air Operations, ATC: BE/B.Tech in any branch with 60%; Pilot, NAO and ATC also need 60% in 10th and 12th and 60% in English',
        'Engineering, Electrical, Submarine Tech, Naval Constructor: BE/B.Tech with 60% in the listed branches (Mechanical, Electrical, Electronics, Civil and others)',
        'Logistics: first class BE/B.Tech, MBA, MCA or M.Sc (IT), or B.Sc/B.Com with a PG diploma; Law: law degree with 55%',
        'Final-year B.Tech students can apply if they finish the degree before joining',
        'Born 2 Jan 2003 to 1 Jul 2008 for most entries; Pilot and NAO 2 Jan 2004 to 1 Jan 2009; ATC 2 Jan 2003 to 1 Jan 2007; Law 2 Jan 2001 to 1 Jan 2006',
      ] },
      { title: 'Dates and selection', points: [
        'Apply online on joinindiannavy.gov.in from 1 Jan 2027 to 4 Feb 2027',
        'No written exam: shortlisting on degree marks (B.Tech up to 5th semester), then SSB interview and medical',
        'Training starts January 2028 at the Indian Naval Academy, Ezhimala (Kerala)',
      ] },
      { title: 'Documents needed', points: [
        'Mark sheets of your degree (up to the 5th or 7th semester) and the CGPA conversion formula of your university',
        'Date of birth proof (10th certificate) and a passport-size photo',
        'NCC C certificate, if you have one (5% relaxation in the cut-off)',
      ] },
    ],
    applyUrl: { label: 'joinindiannavy.gov.in', url: 'https://www.joinindiannavy.gov.in/' },
    source: { label: 'Indian Navy SSC Officers January 2028 course notification', url: 'https://www.joinindiannavy.gov.in/' },
    official: true, topic: 'INDIAN NAVY', posted: '2027-01-01', expires: '2027-02-04',
  },
  {
    // High Court of A.P., Endt.ROC.No.963/2026: District Judiciary Notifications No. 1/2026 to 10/2026 dated 30.12.2026
    // (A.P. Judicial Ministerial and Subordinate Service Rules, 2019). The PDFs on aphc.gov.in/recruitments.php are scans
    // with no text, so the notice Shorts were held; these facts were read page by page from the ten official PDFs on
    // 30 Dec 2026. Post counts are the sums of each notification's district tables. (-v2: the first Short said "apply now"
    // before applications open, so the release gate held it; -v3: v2 was held for saying the notification is released,
    // which is true. Telegram already has the post, so telegramDone.)
    id: 'aphc-district-courts-2026-v3', telegramDone: true, company: 'AP District Courts (High Court of A.P.) 2026 · 2,060 posts in 10 post types', location: 'Andhra Pradesh',
    roles: [
      { title: '2,060 posts in AP district courts (10 notifications)', points: [
        'Office Subordinate 1,063 · Junior Assistant 292 · Process Server 213 · Typist 136 · Stenographer Grade-III 113',
        'Field Assistant 85 · Examiner 75 · Copyist 54 · Driver (Light Vehicle) 19 · Record Assistant 10',
        'Pay from ₹20,000–61,960 (Office Subordinate) to ₹34,580–1,07,210 (Stenographer); Junior Assistant, Typist and Field Assistant ₹25,220–80,910',
      ] },
      { title: 'Who can apply', points: [
        'Junior Assistant and Field Assistant: any bachelor\'s degree (Junior Assistant also needs computer knowledge)',
        'Typist: degree + English typewriting Higher Grade (A.P. Govt Technical Exam) + computer knowledge; Stenographer: also English shorthand Higher Grade',
        'Examiner and Record Assistant: Intermediate pass; Copyist: Intermediate + English typewriting Higher Grade',
        'Process Server: 10th (SSC) pass',
        'Office Subordinate: 7th class pass; Driver: 7th class pass + light motor vehicle licence + 3 years driving experience. If you passed Intermediate or anything higher, you cannot apply for these two',
        'Age 18 to 44 years on 1 Jul 2026 (SC, ST, BC, EWS +5 years; PwBD +10). You must know the district\'s language (Telugu)',
        'Each district\'s posts: 95% for local candidates of that district, 5% open to all',
        'Fee ₹800 (OC, EWS, BC); ₹400 (SC, ST, PwBD)',
      ] },
      { title: 'Dates and exam', points: [
        'Notifications No. 1/2026 to 10/2026 released on 30 Dec 2026; applications have not opened yet',
        'Apply online on aphc.gov.in from 18 Jan 2027 to 8 Feb 2027 (11:59 PM)',
        'Computer-based test: 80 questions, 80 marks, 90 minutes (General Knowledge + General English), in English and Telugu; Driver also has a driving skill test',
        'Exam dates will be posted on aphc.gov.in',
      ] },
      { title: 'Documents needed', points: [
        'Certificates of your qualification, date of birth and caste (SC, ST, BC, EWS, PwBD), uploaded while applying',
        'Study certificates for classes 4 to 7 (to prove you are a local candidate of the district)',
        'BC: non-creamy layer certificate; EWS: Tahsildar certificate (family income below ₹8 lakh). OBC certificates are not accepted',
      ] },
    ],
    applyUrl: { label: 'aphc.gov.in (Recruitments)', url: 'https://aphc.gov.in/recruitments.php' },
    source: { label: 'High Court of A.P. District Judiciary Notifications No. 1/2026 to 10/2026', url: 'https://aphc.gov.in/recruitments.php' },
    official: true, topic: 'AP COURT JOBS', posted: '2026-12-30', expires: '2027-02-08',
  },
  {
    // RRB CEN 10/2026 (Level 1, "Group D") indicative notice, 28 Dec 2026. The RRB sites refuse our servers, so the facts are
    // the ones four reports state the same way, read 2026-12-28: Business Standard, CareerIndia, Testbook, Shiksha (and the
    // Way2News post the user sent). Qualification, age, fee and medical standards are NOT in the indicative notice: they come
    // in the detailed CEN (expected about 4 Jan 2027). Update this alert from that notice.
    id: 'rrb-level1-cen-10-2026', company: 'Railways · Level 1 (Group D) jobs · RRB CEN 10/2026 · 35,600 posts', location: 'All India, all RRBs',
    roles: [
      { title: 'About 35,600 Level 1 posts in 15 categories', points: [
        'Track Maintainer about 14,000 · Pointsman about 12,000 · Assistant (S&T) about 3,000',
        'Assistant (C&W) about 1,300 · Assistant (Workshop) about 1,300 · other Level 1 posts about 4,000',
        'Pay Level 1: starting basic pay ₹18,000 a month (7th CPC) plus allowances',
      ] },
      { title: 'Who can apply', points: [
        'Open to candidates from all over India, so Telangana and Andhra Pradesh candidates can apply',
        'Qualification, age limit, fee and medical standards are not out yet: RRB gives them in the detailed notice (expected about 4 Jan 2027)',
      ] },
      { title: 'Dates', points: [
        'Apply online on rrbapply.gov.in from 5 Jan 2027 to 3 Feb 2027, 11:59 PM (dates in the indicative notice)',
        'Selection: computer based test (CBT), physical test, documents and medical',
      ] },
    ],
    applyUrl: { label: 'rrbapply.gov.in', url: 'https://www.rrbapply.gov.in/' },
    source: { label: 'Official RRB website (CEN 10/2026 indicative notice)', url: 'https://rrb.indianrailways.gov.in/secunderabad' },
    official: true, topic: 'RRB GROUP D', posted: '2026-12-28', expires: '2027-02-03', guide: 'job/rrb-d',
  },
  {
    // United India Insurance (UIIC) Recruitment of Assistants 2026, Ref. HO:HRM:REC:ASST:1:2026 (released 24 Dec 2026).
    // uiic.co.in refuses our servers, so the facts are the ones two copies state the same way, read 2026-12-28: a copy of the
    // official notice (linkingsky.com/Docs/UIIC-Assistant-Recruitment-2026.pdf) and hellobanker.in; careerindia.com and
    // Way2News (sent by the user) agree on 400 posts, 26 Dec to 14 Jan and about ₹50,000 a month.
    id: 'uiic-assistant-2026', company: 'United India Insurance (UIIC) Assistant 2026 · 400 posts', location: 'All India (state-wise posts: AP 11, TG 16)', region: 'Tamil Nadu',
    roles: [
      { title: 'Assistant · 400 posts in all States/UTs (Andhra Pradesh 11, Telangana 16)', points: [
        'Andhra Pradesh: UR 7, OBC 2, EWS 1, SC 1 · Telangana: UR 12, OBC 2, EWS 1, SC 1 (no ST posts in either)',
        'Starting basic pay ₹36,290 (scale up to ₹1,00,865); about ₹50,000 a month at first in a metro city',
      ] },
      { title: 'Who can apply', points: [
        'Any degree from a recognised university, passed on or before 30 Nov 2026',
        'You must read, write and speak the language of the state you apply for (Telugu for AP and TG posts); apply for one state only',
        'Age 21 to 30 years as on 30 Nov 2026 (born 30 Nov 1996 to 30 Nov 2005); SC/ST +5, OBC +3, PwBD +10 years',
        'Fee ₹1,000 + GST; ₹250 + GST for SC/ST/PwBD and UIIC employees',
      ] },
      { title: 'Dates and selection', points: [
        'Apply online on uiic.co.in from 26 Dec 2026 to 14 Jan 2027',
        'Prelims (online, 100 marks, 1 hour) on 20 Feb 2027 (tentative), then Mains (250 marks) and a Regional Language Test',
        'Wrong answers cut 1/4 mark',
      ] },
      { title: 'Documents needed', points: [
        'Photo, signature, left thumb impression and a handwritten declaration (uploaded while applying)',
      ] },
    ],
    applyUrl: { label: 'uiic.co.in (Careers → Recruitment)', url: 'https://uiic.co.in/web/recruitment/details/1624' },
    source: { label: 'UIIC Recruitment of Assistants 2026 (HO:HRM:REC:ASST:1:2026)', url: 'https://uiic.co.in/web/recruitment/details/1624' },
    official: true, topic: 'UIIC ASSISTANT', posted: '2026-12-28', expires: '2027-01-14',
  },
  {
    // TGPSC Notification No. 08/G/MS/2026 dated 21-12-2026 (General Recruitment, various technical posts), read 2026-12-24
    // from a copy of the official PDF (careerpower.in/blog/wp-content/uploads/2026/12/21212148/NOTIFN-08GMS2026-...pdf;
    // tgpsc.gov.in is not reachable from our servers). Telangana Today (22 Dec 2026) agrees on 235 posts, 23 Dec to 20 Jan,
    // age 18-44 on 1 Jul 2026. The collector missed it: the tgpsc source only keeps titles with "group".
    id: 'tgpsc-technical-posts-2026', company: 'TGPSC Technical Assistant, Surveyor, Tracer and other posts · 235 posts', location: 'Telangana',
    roles: [
      { title: '235 technical posts in 9 departments', points: [
        'Technical Assistant: 187 posts (Irrigation & CAD 95, Environment & Forest 32, Roads & Buildings 27, Panchayat Raj 21, Mission Bhagiratha 6, Public Health 6)',
        'Town & Country Planning: Surveyor 18, Assistant Architectural Draughtsman 12, Sub-Overseer 1',
        'Ground Water and Tribal Welfare: Tracer 13, Assistant Driller 4',
        'Pay ₹24,280 to ₹96,890 a month, depending on the post',
      ] },
      { title: 'Who can apply', points: [
        'Technical Assistant and Tracer: ITI Draughtsman (Civil); Assistant Driller: ITI Motor or Diesel Mechanic',
        'Draughtsman, Sub-Overseer, Surveyor: Diploma in Civil Engineering, or ITI Draughtsman Civil / Surveyor with 1 year experience',
        'B.Tech or a degree is not listed as a qualification for any of these posts',
        'Age 18 to 44 years on 1 Jul 2026 (SC, ST, BC, EWS +5 years, PwD +10)',
        'Fee ₹1,000 + ₹80 exam fee (SC, ST, PwD ₹500; unemployed do not pay the ₹80)',
      ] },
      { title: 'Dates', points: [
        'Apply online on tgpsc.gov.in (OTR first) from 23 Dec 2026 to 20 Jan 2027, 5 PM',
        'Written objective exam (OMR or computer based), tentatively April 2027: General Knowledge 75 + ITI trade 75 marks',
      ] },
      { title: 'Documents needed', points: [
        'ITI or Diploma certificate and SSC certificate (date of birth)',
        'Caste, EWS or non-creamy layer certificate if you claim a quota',
        'Recent colour passport photo and signature scan (uploaded while applying)',
      ] },
    ],
    applyUrl: { label: 'tgpsc.gov.in', url: 'https://www.tgpsc.gov.in/' },
    source: { label: 'TGPSC Notification No. 08/G/MS/2026', url: 'https://www.tgpsc.gov.in/' },
    official: true, topic: 'TGPSC', posted: '2026-12-24', expires: '2027-01-20',
  },
  {
    // UPSC NDA & NA (I) 2027, Examination Notice No. 03/2027-NDA-I dated 2 Dec 2026. upsc.gov.in and upsconline.nic.in
    // can't be read from our servers (403), so every fact below is one that 2+ sources state the same way, read 2026-12-18:
    // ssbcrackexams.com/nda-1-notification-2027, adda247.com/exams/defence/nda-1-notification-2027,
    // studyiq.com/articles/upsc-nda-1-notification-2027 (plus careerindia.com and careers360 for 394 posts, 22 Dec, 11 Apr).
    id: 'upsc-nda-na-1-2027', company: 'UPSC NDA & NA (I) 2027 · 394 posts', location: 'All India', region: 'Delhi',
    roles: [
      { title: 'NDA & Naval Academy (I) 2027 · 394 posts (370 men, 24 women)', points: [
        'NDA Army 208, Navy 42, Air Force Flying 92, Ground Duties (Tech) 18, Ground Duties (Non-Tech) 10; Naval Academy (10+2 Cadet Entry) 24',
        '159th NDA Course and 121st INAC start on 1 Jan 2028 · stipend ₹56,100 a month during training',
      ] },
      { title: 'Who can apply', points: [
        'Unmarried men and women born from 1 July 2008 to 1 July 2011 (both days included)',
        'Army wing: 12th class pass; Air Force, Navy and Naval Academy: 12th with Physics, Chemistry and Maths; students now in 12th can apply',
        'Fee ₹100; no fee for SC/ST and all women',
      ] },
      { title: 'Dates', points: [
        'Apply online on upsconline.nic.in until 22 Dec 2026, 6 PM',
        'Written exam on Sunday 11 Apr 2027: Maths (300) + General Ability Test (600), then SSB interview and medical',
      ] },
      { title: 'Documents needed', points: [
        'Recent photo (plus a live photo taken while filling the form)',
        'Signature done three times on plain white paper in black ink (scanned)',
        'A photo ID (Aadhaar advised); carry the same original ID to the exam',
      ] },
    ],
    applyUrl: { label: 'upsconline.nic.in (UPSC apply site)', url: 'https://upsconline.nic.in/' },
    source: { label: 'UPSC (Notice 03/2027-NDA-I)', url: 'https://upsc.gov.in' },
    official: true, topic: 'UPSC NDA', posted: '2026-12-18', expires: '2026-12-22', guide: 'job/upsc-nda',
  },
  {
    // UPSC CDS (I) 2027, Examination Notice No. 04/2027-CDS-I dated 2 Dec 2026. Facts are ones 2+ sources state the same way,
    // read 2026-12-18 (UPSC sites give 403 to our servers): indgovtjobs.in/2026/12/upsc-cds-1-notification-2027.html,
    // ssbcrackexams.com/upsc-published-cds-1-2027-notification, careerindia.com (NDA & CDS 2027), careers360.
    id: 'upsc-cds-1-2027', company: 'UPSC CDS (I) 2027 · 451 posts', location: 'All India', region: 'Delhi',
    roles: [
      { title: 'Combined Defence Services (I) 2027 · 451 posts', points: [
        'IMA Dehradun 100, Naval Academy Ezhimala 26, Air Force Academy Hyderabad 32',
        'OTA Chennai (short service): 275 men, 18 women',
      ] },
      { title: 'Who can apply', points: [
        'IMA and OTA: any degree; Naval Academy: engineering degree, or B.Sc with Physics (Physics and Maths in 12th); Air Force Academy: degree with Physics and Maths in 12th, or B.E.',
        'Age: IMA and Naval Academy 19 to 24 years, OTA 19 to 25, Air Force Academy 20 to 24 on 1 Jan 2028 (exact birth dates in the notice)',
        'Final-year degree students can apply · fee ₹200; no fee for women and SC/ST',
      ] },
      { title: 'Dates', points: [
        'Apply online on upsconline.nic.in until 22 Dec 2026, 6 PM',
        'Written exam on Sunday 11 Apr 2027 (English, General Knowledge, Maths; 100 marks each, negative marking), then SSB interview',
      ] },
      { title: 'Documents needed', points: [
        'Recent photo (plus a live photo taken while filling the form)',
        'Signature done three times on plain white paper in black ink (scanned)',
        'A photo ID (Aadhaar advised); carry the same original ID to the exam',
      ] },
    ],
    applyUrl: { label: 'upsconline.nic.in (UPSC apply site)', url: 'https://upsconline.nic.in/' },
    source: { label: 'UPSC (Notice 04/2027-CDS-I)', url: 'https://upsc.gov.in' },
    official: true, topic: 'UPSC CDS', posted: '2026-12-18', expires: '2026-12-22', guide: 'job/upsc-cds',
  },
  {
    // RBI Officers in Grade 'A' (DR) (General) CSG cadre PY 2026, Advt. RBISB/DA/03/2026-27, read from
    // opportunities.rbi.org.in/Scripts/bs_viewcontent.aspx?Id=5241 on 2026-12-17 (the collector can't read RBI: bot check).
    id: 'rbi-grade-a-csg-2026', company: "RBI Officers in Grade 'A' (General) 2026 · 40 posts", location: 'All India', region: 'Maharashtra',
    roles: [
      { title: "Officer in Grade 'A' (DR) General, CSG cadre · 40 posts", points: [
        'GEN 17, EWS 4, OBC 10, SC 6, ST 3',
        'Pay ₹62,500 basic a month (about ₹1,33,730 gross without HRA)',
      ] },
      { title: 'Who can apply', points: [
        'Any degree with 55% marks (45% for SC/ST/PwBD), or a pass in a PG degree',
        'Age 21 to 28 years as on 1 Dec 2026 (born 2 Dec 1998 to 1 Dec 2005; relaxation for SC/ST, OBC, PwBD, ex-servicemen)',
        'Fee ₹850 + GST; ₹100 + GST for SC/ST/PwBD',
      ] },
      { title: 'Dates', points: [
        'Apply online from 4 Dec 2026 to 24 Dec 2026, 6 PM',
        'Online exam (CBT) on 18 Jan 2027, then Personal Interaction (group activity and interview)',
      ] },
      { title: 'Documents needed', points: [
        'Photo, signature, left thumb impression and a handwritten declaration (uploaded while applying)',
        'SC/ST, OBC (non-creamy layer), EWS or PwBD certificate dated on or before 24 Dec 2026 (shown at the interview)',
      ] },
    ],
    applyUrl: { label: 'ibpsreg.ibps.in (RBI apply link)', url: 'https://ibpsreg.ibps.in/rbiocsgaug26/' },
    source: { label: 'RBI Opportunities (Advt. RBISB/DA/03/2026-27)', url: 'https://opportunities.rbi.org.in/Scripts/bs_viewcontent.aspx?Id=5241' },
    official: true, topic: 'RBI GRADE A', posted: '2026-12-17', expires: '2026-12-24',
  },
  {
    // TG Police Constable prelims 2026: TGPRB press note dated 10-12-2026 (tgprb.in/SI_PC_2026/Press Note dated 10-12-2026.pdf,
    // read 2026-12-12): Preliminary Written Test for 7,112 SCT PC (Civil) and equivalent posts on Sun 20 Dec 2026, 10 AM-1 PM,
    // ~920 centres, ~3.89 lakh candidates; hall tickets 12 Dec 8 AM to 19 Dec midnight. Every rule below is from that note.
    id: 'tg-police-constable-hall-ticket-2026', company: 'TG Police Constable prelims · 7,112 posts · hall tickets out, exam 20 Dec', location: 'Telangana',
    roles: [
      { title: 'Hall ticket', points: [
        'Download from 12 Dec (8 AM) to 19 Dec 2026 (midnight) on tgprb.in, logging in with your registered details and password',
        'Print it on A4 paper, both sides if you can',
        'Help: support@tslprb.in or 040-41895151',
      ] },
      { title: 'Exam day', points: [
        'Preliminary written test: Sunday 20 Dec 2026, 10 AM to 1 PM, at about 920 centres in Telangana (about 3.89 lakh candidates)',
        'Reach early: entry starts one hour before the exam; even 1 minute late, you are not let in',
        'Wrong answers carry negative marks · questions in English, Telugu and Urdu',
        'Fingerprints, photo and Aadhaar face check at the centre: no mehendi or tattoos on hands',
        'Phones, watches, wallets, notes and gadgets are not allowed; there is no cloak room',
      ] },
      { title: 'Documents needed', points: [
        'Printed hall ticket with the same passport photo you uploaded pasted at the bottom left of page 1 (gum only, no pins or staples); without the photo you are not allowed in',
        'Black or blue ballpoint pen (only the pen and hall ticket are allowed)',
      ] },
    ],
    applyUrl: { label: 'tgprb.in', url: 'https://www.tgprb.in/' },
    source: { label: 'TGPRB press note, 10 Dec 2026', url: 'https://www.tgprb.in/SI_PC_2026/Press%20Note%20dated%2010-12-2026.pdf' },
    official: true, update: true, topic: 'TG POLICE', posted: '2026-12-12', expires: '2026-12-20', guide: 'job/tg-police',
  },
  {
    // TG KGBV + URS contract teaching posts 2026 (Samagra Shiksha). schooledu.telangana.gov.in lists "Filling of Online fee
    // Payment and Application Submission for KGBVs & URSs - Engagement of Staff on Contract Basis - 2026" -> myapplication.in/TGSR
    // and an "Exam Dates and Tentative Vacancies" PDF (read via the Mumbai function 2026-12-12). Post counts, 10-20 Dec (5 PM),
    // women-only KGBV, age and ₹600 per post agree across Deccan Chronicle, way2news, berojgarpur and sarkarijobway.
    // The notification PDF itself could not be opened from our servers, so no "Documents needed" yet.
    id: 'tg-kgbv-urs-2026', company: 'Telangana KGBV & URS · 501 contract teacher posts', location: 'Telangana',
    roles: [
      { title: 'Posts', points: [
        'KGBV (496): PGCRT 261 · CRT 199 · PET 29 · Special Officer 7',
        'Urban Residential Schools (URS): CRT 5',
        'Temporary contract posts under Samagra Shiksha',
      ] },
      { title: 'Who can apply', points: [
        'KGBV posts: women only (girls\' schools)',
        'Age 18 to 44 as on 1 Jul 2026, with more years for SC, ST, BC, EWS, ex-servicemen and disabled',
        'Degree or PG in the subject with B.Ed (PET: physical education course); full rules in the notification',
      ] },
      { title: 'How to apply', points: [
        'Apply online from 10 Dec to 20 Dec 2026, 5 PM, on myapplication.in/TGSR',
        'Fee ₹600 for each post; pay first, then fill the form with the payment ID',
        'Selection by an online written test',
      ] },
    ],
    applyUrl: { label: 'myapplication.in/TGSR', url: 'https://myapplication.in/TGSR' },
    source: { label: 'TG School Education website', url: 'https://schooledu.telangana.gov.in/' },
    official: true, topic: 'TG KGBV', posted: '2026-12-12', expires: '2026-12-20',
  },
  {
    // JEE Main 2027: NTA public notice "Inviting Online Application form for JEE (Main) 2027 Session 1" (24 Oct 2026) and
    // the 2027 Information Bulletin on jeemain.nta.nic.in (read 2026-12-11): Session 1 city slip 30 Dec, admit card 13 Jan,
    // exam 20-24 and 28 Jan; Session 2 apply 5 Jan to 3 Feb 2027, exam 2-7 Apr; fees and uploads from the bulletin.
    id: 'jee-main-2027', company: 'JEE Main 2027 · Session 1 exam 20-28 Jan, Session 2 forms from 5 Jan', location: 'All India',
    roles: [
      { title: 'Session 1 (forms closed)', points: [
        'Exam city slip: 30 Dec 2026 · admit card: 13 Jan 2027',
        'Exam: 20, 21, 22, 23, 24 and 28 Jan 2027',
      ] },
      { title: 'Session 2: apply in January', points: [
        'Apply online from 5 Jan to 3 Feb 2027 on jeemain.nta.nic.in (late form with ₹500 extra until 7 Feb)',
        'Exam: 2 to 7 Apr 2027 · your better score of the two sessions counts',
        'Who can write: Class 12 passed in 2025 or 2026, or appearing in 2027 · no age limit',
        'Fee for one paper: ₹1,000 general boys, ₹800 girls, ₹900 EWS/OBC boys, ₹500 SC, ST and PwD',
      ] },
      { title: 'Documents needed', points: [
        'Passport-size colour photo, JPG 10 to 200 KB, white background, ears visible',
        'Signature, JPG 10 to 100 KB',
        'Class 10 certificate or marks memo, PDF 50 to 300 KB',
        'Disability (UDID) certificate, if it applies to you',
      ] },
    ],
    applyUrl: { label: 'jeemain.nta.nic.in', url: 'https://jeemain.nta.nic.in/' },
    source: { label: 'NTA JEE Main website', url: 'https://jeemain.nta.nic.in/' },
    official: true, topic: 'JEE MAIN', posted: '2026-12-11', expires: '2027-02-03', guide: 'exam/jee-main',
  },
  {
    // TG SSC public exams March 2027, timetable released by BSE Telangana about 1 Dec 2026. Subject dates agree across
    // Channel Hyderabad (1 Dec 2026), Sakshi Education and Shiksha (read 2026-12-11).
    id: 'tg-ssc-2027-timetable', company: 'Telangana 10th class exams 2027 · time table out (18 Mar to 13 Apr)', location: 'Telangana',
    roles: [
      { title: 'Exam dates', points: [
        'First Language 18 Mar · Second Language 20 Mar · English 24 Mar',
        'Maths 29 Mar · Physical Science 2 Apr · Biological Science 6 Apr',
        'Social Studies 10 Apr · OSSC and vocational papers 12 and 13 Apr 2027',
      ] },
      { title: 'Timings', points: [
        'Most papers: 9:30 AM to 12:30 PM',
        'Physical Science and Biological Science: 9:30 AM to 11:00 AM',
        'Exams go ahead even on public holidays',
      ] },
    ],
    source: { label: 'BSE Telangana (bse.telangana.gov.in)', url: 'https://bse.telangana.gov.in/' },
    official: true, update: true, topic: 'TG 10TH', posted: '2026-12-11', expires: '2027-04-13',
  },
  {
    // AP SSC public exams March 2027, timetable released by BSE AP on 30 Nov 2026. Dates agree across Careers360, Shiksha
    // and FreeJobAlert (read 2026-12-11).
    id: 'ap-ssc-2027-timetable', company: 'AP 10th class exams 2027 · time table out (15 to 31 Mar)', location: 'Andhra Pradesh',
    roles: [
      { title: 'Exam dates', points: [
        'First Language 15 Mar · Second Language 17 Mar · English 19 Mar',
        'Maths 23 Mar · Physical Science 25 Mar · Biological Science 27 Mar',
        'Social Studies 29 Mar · composite, OSSC and vocational papers 30 and 31 Mar 2027',
      ] },
      { title: 'Timings', points: [
        'Most papers: 9:30 AM to 12:45 PM',
        'Physical Science and Biological Science: 9:30 AM to 11:30 AM',
        'Practicals are set by your school: ask your headmaster',
      ] },
    ],
    source: { label: 'BSE Andhra Pradesh (bse.ap.gov.in)', url: 'https://bse.ap.gov.in/' },
    official: true, update: true, topic: 'AP 10TH', posted: '2026-12-11', expires: '2027-03-31',
  },
  {
    // TG Inter IPE 2027 tentative timetable from TGBIE (CareerIndia 19 Nov 2026, AglaSem, Aakash, read 2026-12-11).
    // The board called it tentative, so the Short says so.
    id: 'tg-inter-2027-timetable', company: 'Telangana Inter exams 2027 · time table (from 24 Feb)', location: 'Telangana',
    roles: [
      { title: 'Theory exams (tentative)', points: [
        'First year: 24 Feb to 19 Mar 2027 · Second year: 25 Feb to 20 Mar 2027',
        'Time: 9 AM to 12 noon',
        'The board called this schedule tentative: check tgbie.cgg.gov.in for changes',
      ] },
      { title: 'Practicals and other exams', points: [
        'Second year practicals: 1 to 10 Feb · first year practicals: 11 to 18 Feb 2027',
        'Environmental Education: 27 Jan · Ethics and Human Values: 29 Jan 2027',
      ] },
    ],
    source: { label: 'TG Board of Intermediate Education (tgbie.cgg.gov.in)', url: 'https://tgbie.cgg.gov.in/' },
    official: true, update: true, topic: 'TG INTER', posted: '2026-12-11', expires: '2027-03-20',
  },
  {
    // AP Inter IPE 2027 timetable from BIEAP (Jagran 23 Oct 2026, Shiksha, FreeJobAlert, read 2026-12-11).
    id: 'ap-inter-2027-timetable', company: 'AP Inter exams 2027 · time table out (from 24 Feb)', location: 'Andhra Pradesh',
    roles: [
      { title: 'Theory exams', points: [
        'First year: 24 Feb to 15 Mar 2027',
        'Second year: 25 Feb to 16 Mar 2027',
      ] },
      { title: 'Practicals and other exams', points: [
        'Practicals: 1 to 10 Feb 2027 (vocational courses until 15 Feb)',
        'Ethics and Human Values: 27 Jan · Environmental Education: 29 Jan 2027',
      ] },
    ],
    source: { label: 'AP Board of Intermediate Education (bie.ap.gov.in)', url: 'https://bie.ap.gov.in/' },
    official: true, update: true, topic: 'AP INTER', posted: '2026-12-11', expires: '2027-03-16',
  },
  {
    // TG TET January 2027 exam schedule (School Education Dept, 19 Dec 2026). Way2News (19 Dec, ~6 PM IST, user screenshot) and
    // Disha Daily (19 Dec 2026 6:52 PM IST) agree: online exam 3 to 7 Jan 2027, 5 days, 10 sessions, session 1 9-11:30 AM,
    // session 2 2-4:30 PM (the notification had said 3-15 Jan). Paper-wise dates not in either report yet. Hall tickets from
    // 28 Dec 2026 as per the TGTET January 2027 notification.
    id: 'tg-tet-jan-2027-schedule', company: 'TG TET January 2027 · exam schedule out · 3 to 7 Jan', location: 'Telangana',
    roles: [
      { title: 'Exam schedule', points: [
        'Computer-based exam on 5 days: 3 to 7 Jan 2027 (earlier the window was 3 to 15 Jan)',
        '10 sessions, 2 a day: session 1 from 9 AM to 11:30 AM, session 2 from 2 PM to 4:30 PM',
        'Your own date, session and centre will be on your hall ticket',
      ] },
      { title: 'What to do now', points: [
        'Hall tickets from 28 Dec 2026 (as per the notification)',
        'Paper 1 (classes 1 to 5) and Paper 2 (classes 6 to 8): check the full schedule on the official website',
        'You need a TET pass to apply for TG DSC teacher jobs',
      ] },
    ],
    applyUrl: { label: 'tgtet.aptonline.in', url: 'https://tgtet.aptonline.in/' },
    source: { label: 'TG School Education Department', url: 'https://schooledu.telangana.gov.in/SCHOOLEDUCATION/' },
    official: true, update: true, topic: 'TG TET', posted: '2026-12-19', expires: '2027-01-07', guide: 'job/tg-tet',
  },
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
    id: 'asrb-t3-t4-2026', company: 'ASRB (ICAR) Technical Assistant 2026 · 1,393 posts', location: 'All India (ICAR institutes and KVKs)', region: 'Delhi',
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
    // APPSC web note of 11 Dec 2026 (Group_II_Extenstion_Webnote_11122026.pdf, read by the user in India) extended the
    // last date to 21 Dec 2026, 11:59 PM.
    id: 'appsc-group2-2026', company: 'APPSC Group-II 2026 · 720 posts · last date extended to 21 Dec', location: 'Andhra Pradesh',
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
        'Last date extended: apply online until 21 Dec 2026, 11:59 PM (was 11 Dec)',
        'APPSC says there will be no further extension (web note, 11 Dec 2026)',
        'Screening test (offline, OMR): 21 Feb 2027',
        'Main exam (computer-based): date to be announced',
      ] },
    ],
    applyUrl: { label: 'portal-psc.ap.gov.in', url: 'https://portal-psc.ap.gov.in/' },
    source: { label: 'APPSC website (notifications)', url: 'https://portal-psc.ap.gov.in/' },
    official: true, posted: '2026-11-30', expires: '2026-12-21', guide: 'job/ap-group2',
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
