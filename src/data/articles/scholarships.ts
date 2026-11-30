import type { Article } from './types';

// Written guides for scholarships. Amounts and income limits change; each page links to the official portal.

export const SCHOLARSHIP_ARTICLES: Record<string, Article> = {
  'scholarship/ts-epass': {
    summary: 'Telangana ePASS explained: post-matric scholarship and fee reimbursement (RTF and MTF) for SC, ST, BC, EBC, minority and disabled students, income limits, documents and how to apply or renew.',
    updated: '2026-11-29',
    sections: [
      { h: 'What you get', list: [
        'Reimbursement of Tuition Fee (RTF): the government pays your college tuition fee, fully or up to a ceiling, directly to the college.',
        'Maintenance Fee (MTF): a scholarship amount for your living costs, paid to your bank account, which varies with the course and whether you stay in a hostel.',
        'It covers Intermediate, ITI, polytechnic, degree, B.Tech, MBA, MCA, pharmacy, nursing, PG and more, in government and recognised private colleges.',
      ] },
      { h: 'Who is eligible', list: [
        'SC, ST, BC, EBC, minority and disabled students who are Telangana residents studying in Telangana.',
        'Family income limit (recent years): ₹2 lakh a year for SC and ST students; for BC, EBC and minority students ₹1.5 lakh in rural areas and ₹2 lakh in urban areas. Check the current limits on the portal.',
        'Students admitted through the convenor (counselling) quota get full reimbursement; management quota seats are generally not covered.',
        'You must keep at least 75% attendance and pass your exams to renew.',
      ] },
      { h: 'Documents to keep ready', list: [
        'Aadhaar card (linked to your mobile) and a bank account in your own name, linked to Aadhaar.',
        'Caste certificate and income certificate from MeeSeva, issued in the current academic year for income.',
        'Previous marks memos, admission or allotment order, and the college fee receipt.',
      ] },
      { h: 'How to apply', list: [
        'Open telanganaepass.cgg.gov.in and choose Fresh Registration (first year of a course) or Renewal (later years).',
        'Enter your SSC (10th) details, Aadhaar, caste and income certificate numbers, then fill course and bank details.',
        'Submit, print the application and give it to your college with copies of certificates.',
        'Give your biometric (fingerprint) authentication at the college or as instructed; without it the application is not processed.',
        'Track the status on the portal under "Know your status" until the amount is sanctioned and paid.',
      ] },
      { h: 'Common mistakes', list: [
        'Missing the deadline for renewal: renewal must be done every year, even if nothing changed.',
        'Income certificate from a previous year, or a bank account that is not seeded with Aadhaar.',
        'Name spelt differently in Aadhaar, SSC memo and certificates: get it corrected before applying.',
      ] },
    ],
    faq: [
      ['Do I have to pay the college fee first?', 'In convenor quota seats, the college usually waits for the reimbursement. Ask your college, because some collect the fee and refund it after the government pays.'],
      ['Can OC students apply?', 'Economically weaker OC students are not covered by ePASS, but they can try central schemes such as the Central Sector Scholarship and private scholarships.'],
    ],
  },

  'scholarship/nmms': {
    summary: 'NMMS scholarship explained: ₹12,000 a year from Class 9 to 12 for Class 8 students in government and aided schools, eligibility, the MAT and SAT exam, and how to apply.',
    updated: '2026-11-29',
    sections: [
      { h: 'What you get', p: [
        'The National Means-cum-Merit Scholarship gives ₹12,000 a year (₹1,000 a month) to selected students from Class 9 until Class 12, as long as they keep studying in a government, local body or aided school and pass each year with the required marks. The money is paid through the National Scholarship Portal to the student\'s bank account.',
      ] },
      { h: 'Who can apply', list: [
        'Students studying Class 8 in a government, local body or aided school (not private unaided schools, Kendriya Vidyalayas, Navodaya or residential schools with free boarding).',
        'At least 55% marks in Class 7 (50% for SC and ST).',
        'Parents\' income not more than ₹3.5 lakh a year.',
      ] },
      { h: 'The exam', list: [
        'Conducted by the state (in Telangana and Andhra Pradesh, the Directorate of Government Examinations) usually in November or December.',
        'Mental Ability Test (MAT): 90 questions on reasoning and critical thinking.',
        'Scholastic Aptitude Test (SAT): 90 questions on Class 7 and 8 science, social studies and maths.',
        'Each paper is 90 minutes. You must score 40% in each (32% for SC and ST) to be considered; selection is district-wise by merit.',
        'The exam is in Telugu, English and Urdu medium.',
      ] },
      { h: 'How to apply', list: [
        'Apply online on the state exam board website (bse.telangana.gov.in or bse.ap.gov.in) through your school, usually between August and October.',
        'Pay the small exam fee and collect the hall ticket from the school.',
        'After selection, register every year on the National Scholarship Portal (scholarships.gov.in) for fresh or renewal payment.',
      ] },
    ],
    faq: [
      ['Is NMMS paid even after Class 10?', 'Yes, until Class 12, if you continue in a government or aided school or junior college and get at least 60% in Class 10 (55% for SC and ST) and pass Class 9 and 11 in the first attempt.'],
    ],
  },

  'scholarship/ap-fee-reimbursement': {
    summary: 'Andhra Pradesh fee reimbursement and post-matric scholarship explained: who is eligible, what is paid, the Jnanabhumi portal, documents and how to apply.',
    updated: '2026-11-29',
    sections: [
      { h: 'What you get', list: [
        'Full tuition fee reimbursement for eligible students in Intermediate, ITI, polytechnic, degree, engineering, pharmacy, MBA, MCA and other post-matric courses.',
        'A separate hostel and food (maintenance) amount for students from eligible families.',
        'The scheme names have changed with governments, but the support is applied through the same state system.',
      ] },
      { h: 'Who is eligible', list: [
        'SC, ST, BC, EBC, Kapu, minority and disabled students of Andhra Pradesh studying in AP.',
        'Family income up to ₹2.5 lakh a year in recent years, and limits on land holding and other assets. Check the current rules on the portal.',
        'Admission through the convenor quota, and at least 75% attendance.',
      ] },
      { h: 'How to apply', list: [
        'Your college registers you on the Jnanabhumi portal (jnanabhumi.ap.gov.in) after admission; check that your details are correct.',
        'Complete eKYC with Aadhaar and keep your caste and income certificates valid.',
        'Village or ward secretariat staff verify eligibility; track your status on the portal.',
      ] },
    ],
  },

  'scholarship/cs-college': {
    summary: 'Central Sector Scholarship explained: ₹12,000 to ₹20,000 a year for top-scoring 12th students from families earning up to ₹4.5 lakh, eligibility, renewal and how to apply on NSP.',
    updated: '2026-11-29',
    sections: [
      { h: 'What you get', list: [
        '₹12,000 a year for the first three years of a degree and ₹20,000 a year for postgraduation (or the 4th and 5th years of professional courses such as B.Tech).',
        'Paid to your Aadhaar-seeded bank account through the National Scholarship Portal.',
      ] },
      { h: 'Who can apply', list: [
        'Students above the 80th percentile of successful candidates in their Class 12 board (the board publishes the cut-off marks).',
        'Studying a regular full-time degree or professional course in a recognised college; not a correspondence or distance course.',
        'Family income up to ₹4.5 lakh a year, and not receiving any other scholarship.',
        'Open to all categories, with seats reserved for SC, ST, OBC and PwD students as per rules. Half the scholarships are for girls.',
      ] },
      { h: 'How to apply', list: [
        'Register on scholarships.gov.in with your Aadhaar and mobile, usually between July and October.',
        'Choose the "Central Sector Scheme of Scholarship for College and University Students" and upload the income certificate and marks memo.',
        'Your college and then the state board verify the application online.',
        'Renew every year on NSP with at least 50% marks and 75% attendance.',
      ] },
    ],
  },
};
