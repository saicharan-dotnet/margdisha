import type { Article } from './types';

// Second batch of entrance exam guides.

export const EXAM_ARTICLES_2: Record<string, Article> = {
  'exam/ap-polycet': {
    summary: 'AP POLYCET explained: the polytechnic entrance after 10th in Andhra Pradesh, the 120-mark pattern, qualifying marks, counselling and how to prepare.',
    updated: '2026-11-29',
    sections: [
      { h: 'What it gets you', p: [
        'AP POLYCET, conducted by the State Board of Technical Education and Training (SBTET) Andhra Pradesh, gives admission to 3-year engineering and non-engineering diplomas in government and private polytechnics. After the diploma you can join B.Tech in second year through AP ECET, or take industry jobs and apprenticeships.',
      ] },
      { h: 'Exam pattern', list: [
        '120 objective questions in 2 hours at Class 10 level: Mathematics 50, Physics 40, Chemistry 30.',
        'One mark per question and no negative marking.',
        'You need 30% (36 marks) to get a rank; there is no minimum for SC and ST candidates.',
      ] },
      { h: 'Counselling', list: [
        'Web counselling on the AP POLYCET website: pay the processing fee, get certificates verified at a help-line centre, then enter web options.',
        'Fee reimbursement for eligible students is processed through the Jnanabhumi portal after you join.',
      ] },
      { h: 'Preparation', list: [
        'Revise the full Class 10 maths and physical science textbooks; most questions are direct applications.',
        'Solve old POLYCET papers from polycetap.ap.gov.in under a 2-hour timer.',
      ] },
    ],
  },

  'exam/ecet': {
    summary: 'TG ECET and AP ECET explained: lateral entry to second-year B.Tech and B.Pharm for diploma holders and B.Sc maths graduates, the pattern and counselling.',
    updated: '2026-11-29',
    sections: [
      { h: 'What it gets you', p: [
        'ECET (Engineering Common Entrance Test) lets diploma holders join B.Tech or B.Pharm directly in the second year, saving a year. B.Sc graduates with Mathematics can also write it for B.Tech lateral entry. TG ECET is conducted by Osmania University or JNTU Hyderabad and AP ECET by a university chosen by APSCHE each year.',
      ] },
      { h: 'Exam pattern', list: [
        '200 questions for 200 marks in 3 hours.',
        'For engineering diploma holders: Mathematics 50, Physics 25, Chemistry 25 and your branch subject 100.',
        'Pharmacy and B.Sc maths candidates have their own subject combinations.',
        'No negative marking. You need 25% to qualify (no minimum for SC and ST).',
      ] },
      { h: 'Eligibility', list: [
        'A diploma in engineering, technology or pharmacy with at least 45% (40% for reserved categories), or a B.Sc with Mathematics for B.Tech lateral entry.',
      ] },
      { h: 'Preparation', list: [
        'Half the paper is your branch subject: revise your diploma textbooks, especially final-year subjects.',
        'Practise maths from the diploma first and second year syllabus.',
      ] },
    ],
  },

  'exam/icet': {
    summary: 'TG ICET and AP ICET explained: the state entrance for MBA and MCA, the three sections, scoring, counselling and preparation tips.',
    updated: '2026-11-29',
    sections: [
      { h: 'What it gets you', p: [
        'ICET (Integrated Common Entrance Test) is used for MBA and MCA admissions in university and affiliated colleges in Telangana (TG ICET) and Andhra Pradesh (AP ICET). Fee reimbursement is available for eligible students through ePASS or Jnanabhumi.',
      ] },
      { h: 'Exam pattern', list: [
        '200 objective questions in 2.5 hours, one mark each, with no negative marking.',
        'Analytical Ability 75 (data sufficiency and problem solving), Mathematical Ability 75 (arithmetic, algebra, statistics) and Communication Ability 50 (vocabulary, grammar, comprehension, computer and business terms).',
        'You need 25% to qualify; no minimum for SC and ST.',
      ] },
      { h: 'Eligibility', list: [
        'MBA: any degree of at least 3 years with 50% (45% for reserved categories).',
        'MCA: a degree with Mathematics at 10+2 or degree level, with 50% (45% reserved).',
        'Final-year degree students can apply.',
      ] },
      { h: 'Preparation', list: [
        'Data sufficiency and puzzles in Analytical Ability need practice more than theory.',
        'Since there is no negative marking, answer every question.',
      ] },
    ],
  },

  'exam/rgukt-basar': {
    summary: 'RGUKT Basar IIIT admissions explained: the 6-year integrated B.Tech in Telangana, selection on 10th GPA, extra weight for government school students, eligibility and how to apply.',
    updated: '2026-11-29',
    sections: [
      { h: 'What it is', p: [
        'Rajiv Gandhi University of Knowledge Technologies, Basar (Nirmal district) is Telangana\'s residential IIIT for rural students. Students join after Class 10 for 6 years: 2 years of Pre-University Course (equal to Intermediate MPC) and 4 years of B.Tech, with a laptop and hostel. Fees are low and fee reimbursement covers eligible students.',
      ] },
      { h: 'How selection works', list: [
        'No entrance exam: seats go by Class 10 GPA.',
        'Students from government schools get an extra deprivation score, so rural government school students have a real chance.',
        'Ties are broken by subject marks and then date of birth.',
      ] },
      { h: 'Eligibility', list: [
        'Passed Class 10 in Telangana in the first attempt, in the year of admission.',
        'Age limits as per the notification (usually 18, or 21 for SC and ST).',
      ] },
      { h: 'Applying', list: [
        'Apply online at rgukt.ac.in soon after the 10th results, usually in May or June.',
        'Check the provisional selection list and attend counselling at Basar with original certificates.',
      ] },
    ],
  },
};
