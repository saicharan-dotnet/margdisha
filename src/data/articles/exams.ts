import type { Article } from './types';

// Written guides for entrance exams. Patterns are from the latest exams held; each page asks
// readers to confirm in the current information bulletin.

export const EXAM_ARTICLES: Record<string, Article> = {
  'exam/ts-eapcet': {
    summary: 'TG EAPCET (formerly EAMCET) explained: who can write it, the engineering and agriculture-pharmacy papers, how ranks are made, counselling and a study plan.',
    updated: '2026-11-29',
    sections: [
      { h: 'What it is', p: [
        'TG EAPCET (Engineering, Agriculture and Pharmacy Common Entrance Test) is conducted by JNTU Hyderabad for the Telangana Council of Higher Education. Its rank is used for B.Tech and B.Pharm admissions in Telangana (engineering stream, MPC students) and for B.Sc Agriculture, veterinary, B.Pharm and Pharm.D courses (agriculture and pharmacy stream, BiPC students).',
      ] },
      { h: 'Exam pattern', list: [
        'Computer-based test of 160 multiple-choice questions in 3 hours, one mark each.',
        'Engineering: Mathematics 80, Physics 40, Chemistry 40. Agriculture and Pharmacy: Biology 80 (Botany 40, Zoology 40), Physics 40, Chemistry 40.',
        'No negative marking, so attempt every question.',
        'Questions follow the Telangana Intermediate first and second year syllabus.',
        'The exam is held in English and Telugu, or English and Urdu.',
      ] },
      { h: 'Ranks and qualifying marks', list: [
        'You need 25% (40 of 160) to get a rank; there is no minimum for SC and ST candidates.',
        'Recent TG EAPCET ranks have been based on the EAPCET score alone, without Intermediate marks weightage, but you must still meet the Intermediate marks rule for admission (45% in group subjects for general candidates, 40% for reserved categories, for engineering).',
      ] },
      { h: 'After the result: counselling', list: [
        'Web counselling on tgeapcet.nic.in: register, pay the processing fee, book a slot for certificate verification and then enter web options (college and branch choices).',
        'Seats are allotted in phases; accept your seat online and report to the college. Fee reimbursement for eligible students is applied through ePASS after joining.',
      ] },
      { h: 'Study plan', list: [
        'Mathematics is half the engineering paper: finish Intermediate maths with plenty of practice before February.',
        'Write previous years\' EAPCET papers in the official mock test interface, which is available on the website before the exam.',
        'Since there is no negative marking, train yourself to never leave a question blank.',
      ] },
    ],
    faq: [
      ['Is there negative marking in TG EAPCET?', 'No. Every question carries one mark and wrong answers do not lose marks.'],
      ['Can students from other states write TG EAPCET?', 'Yes, anyone can write it, but most seats are reserved for Telangana local candidates. Read the local status rules in the information bulletin before applying.'],
    ],
  },

  'exam/ap-eapcet': {
    summary: 'AP EAPCET explained: the exam conducted by JNTU Kakinada for AP engineering, agriculture and pharmacy seats, its pattern, Intermediate weightage and counselling.',
    updated: '2026-11-29',
    sections: [
      { h: 'What it is', p: [
        'AP EAPCET is the Andhra Pradesh entrance for B.Tech, B.Pharm, Pharm.D, B.Sc Agriculture, horticulture and similar courses. It is conducted by JNTU Kakinada (in some years JNTU Anantapur) for the AP State Council of Higher Education (APSCHE).',
      ] },
      { h: 'Exam pattern', list: [
        'Computer-based test of 160 questions in 3 hours, one mark each, with no negative marking.',
        'Engineering: Mathematics 80, Physics 40, Chemistry 40. Agriculture and Pharmacy: Botany 40, Zoology 40, Physics 40, Chemistry 40.',
        'Questions are based on the AP Intermediate syllabus.',
      ] },
      { h: 'How the rank is made', list: [
        'AP has given 25% weightage to Intermediate group-subject marks and 75% to the EAPCET score in recent years. Check the bulletin each year, as this rule has changed in the past.',
        'You need 25% in EAPCET to qualify (no minimum for SC and ST).',
      ] },
      { h: 'Counselling', list: [
        'Web counselling on the APSCHE portal (eapcet-sche.aptonline.in or the link in the notification): register, verify certificates online or at help-line centres, then exercise web options.',
        'Fee reimbursement for eligible students is applied through the AP Jnanabhumi portal after you join.',
      ] },
    ],
  },

  'exam/neet': {
    summary: 'NEET UG explained: the single entrance for MBBS, BDS, AYUSH and nursing seats in India, eligibility, the 720-mark pattern, cut-offs, counselling and preparation.',
    updated: '2026-11-29',
    sections: [
      { h: 'What it is', p: [
        'NEET UG, conducted by the National Testing Agency (NTA), is the only entrance exam for MBBS and BDS in India, including AIIMS and JIPMER. It is also used for BAMS, BHMS, BUMS, BSMS, B.Sc Nursing in many states and veterinary seats.',
      ] },
      { h: 'Exam pattern (2025)', list: [
        '180 compulsory questions in 3 hours: Physics 45, Chemistry 45, Biology 90 (Botany and Zoology).',
        '4 marks for a correct answer and minus 1 for a wrong one; 720 marks in total.',
        'Pen and paper (OMR) exam, held in 13 languages including Telugu.',
      ] },
      { h: 'Eligibility', list: [
        'Intermediate or 12th with Physics, Chemistry, Biology and English; 50% in PCB for general candidates (40% for SC, ST and OBC, 45% for general PwD).',
        'At least 17 years of age by 31 December of the admission year. There is no upper age limit and no attempt limit at present.',
      ] },
      { h: 'Counselling', list: [
        '15% All India Quota seats in government colleges, plus central universities, AIIMS, JIPMER and deemed universities: counselling by the Medical Counselling Committee on mcc.nic.in.',
        '85% state quota seats: in Telangana through KNRUHS (knruhs.telangana.gov.in), in Andhra Pradesh through Dr NTR University of Health Sciences (drntr.uhsap.in).',
      ] },
      { h: 'Preparation', list: [
        'Biology is half the paper: read the NCERT Class 11 and 12 biology textbooks line by line, more than once.',
        'Because of negative marking, practise full mock tests and learn when to skip a question.',
        'Physics decides many ranks: practise numericals daily rather than only reading theory.',
      ] },
    ],
    faq: [
      ['Is NEET in Telugu?', 'Yes, NEET UG can be written in Telugu, but the question paper is also given in English.'],
      ['How many attempts are allowed?', 'There is currently no limit on attempts and no upper age limit.'],
    ],
  },

  'exam/jee-main': {
    summary: 'JEE Main explained: the two sessions, the paper pattern and marking, the 75% rule for NITs and IIITs, how it leads to JEE Advanced and JoSAA, and a preparation plan.',
    updated: '2026-11-29',
    sections: [
      { h: 'What it gets you', p: [
        'JEE Main, conducted by NTA, decides admission to NITs, IIITs and other centrally funded institutes through JoSAA, and is also accepted by several state and private universities. The top 2.5 lakh candidates in Paper 1 become eligible to write JEE Advanced for the IITs.',
      ] },
      { h: 'Exam pattern (Paper 1, B.E./B.Tech)', list: [
        'Computer-based, 3 hours, 75 questions: 25 each in Mathematics, Physics and Chemistry (20 multiple-choice and 5 numerical-answer questions per subject).',
        '+4 for a correct answer and -1 for a wrong one, including numerical questions; 300 marks in total.',
        'Paper 2A (B.Arch) and 2B (B.Planning) have their own patterns with a drawing or planning section.',
        'Available in 13 languages including Telugu.',
      ] },
      { h: 'Sessions and score', list: [
        'Session 1 is held in January and Session 2 in April. You can write one or both; your better NTA score is used for the rank.',
        'NTA scores are percentiles across shifts, so they cannot be compared directly to raw marks.',
      ] },
      { h: 'The 75% rule', p: [
        'For admission to NITs, IIITs and IITs you also need at least 75% in Class 12 (65% for SC and ST), or to be in the top 20 percentile of your board. Telangana and AP Intermediate marks are counted from both years as per the board.',
      ] },
      { h: 'Preparation', list: [
        'Finish the Class 11 syllabus well, because nearly half the paper comes from it.',
        'Write at least 20 full mock tests in the computer format before Session 1.',
        'Use Session 1 as a real attempt and work on weak chapters before Session 2.',
      ] },
    ],
  },

  'exam/ts-polycet': {
    summary: 'TG POLYCET explained: the polytechnic entrance after 10th in Telangana, the paper pattern, which diplomas it leads to, counselling and how to prepare.',
    updated: '2026-11-29',
    sections: [
      { h: 'What it gets you', p: [
        'TG POLYCET, conducted by the State Board of Technical Education and Training (SBTET), gives admission to 3-year diploma courses (Civil, Mechanical, Electrical, Electronics, Computer Engineering and more) in government and private polytechnics in Telangana. Its rank is also used for agriculture, horticulture and veterinary diplomas offered by the state agricultural universities.',
        'A diploma lets you join B.Tech directly in second year through ECET, or take jobs and apprenticeships in industry and PSUs.',
      ] },
      { h: 'Exam pattern', list: [
        'Pen-and-paper objective test of 2.5 hours at Class 10 level.',
        'Mathematics 60, Physics 30, Chemistry 30 marks for engineering; Biology 30 marks is added for agriculture diplomas.',
        'No negative marking. You need 30% (36 of 120) to get a rank; no minimum for SC and ST.',
      ] },
      { h: 'Counselling', list: [
        'Online counselling on tgpolycet.nic.in: pay the processing fee, attend certificate verification, then choose colleges and branches.',
        'Government polytechnic fees are low, and fee reimbursement through ePASS covers eligible students in private colleges.',
      ] },
      { h: 'Preparation', list: [
        'Mathematics carries half the marks: revise the whole Class 10 maths textbook and practise exercise problems.',
        'Solve the previous POLYCET papers available on the SBTET website.',
      ] },
    ],
  },

  'exam/rgukt-ap': {
    summary: 'RGUKT IIIT admissions in Andhra Pradesh explained: the 6-year integrated B.Tech at Nuzvid, RK Valley, Ongole and Srikakulam, selection on 10th marks, eligibility and fees.',
    updated: '2026-11-29',
    sections: [
      { h: 'What it is', p: [
        'Rajiv Gandhi University of Knowledge Technologies (RGUKT) runs four residential IIITs in Andhra Pradesh: Nuzvid, RK Valley (Idupulapaya), Ongole and Srikakulam. Students join after Class 10 for a 6-year programme: 2 years of Pre-University Course (equal to Intermediate MPC) and 4 years of B.Tech. Fees are low, and fee reimbursement covers most students from eligible families.',
      ] },
      { h: 'How selection works', list: [
        'There is no entrance exam. Seats are given on merit based on Class 10 marks (GPA).',
        'Students from government schools get an extra deprivation score added to their marks to help rural students.',
        'Most seats are reserved for Andhra Pradesh local students; the notification lists how many are open to others.',
        'Ties are broken using marks in maths, science, English and social studies, then date of birth.',
      ] },
      { h: 'Eligibility', list: [
        'Passed Class 10 in the first attempt in the year of admission.',
        'Age 18 or under (21 for SC and ST) as per the notification.',
      ] },
      { h: 'Applying', list: [
        'Apply online at admissions.rgukt.in soon after the 10th results, usually in May or June.',
        'Selection lists are published campus-wise; selected students attend certificate verification with originals.',
      ] },
    ],
  },
};
