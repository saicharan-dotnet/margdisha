import type { Article } from './types';

/**
 * Longer second half for guides that were short (about 300 words): a week-by-week plan, common mistakes,
 * what happens after you qualify, and more questions. Added to the guide's own sections by index.ts.
 * Facts here only repeat what the guide and the official notifications already say; the rest is advice.
 */
export const EXTRA: Record<string, Pick<Article, 'sections' | 'faq' | 'updated'>> = {
  'job/tg-tet': {
    updated: '2027-01-01',
    sections: [
      { h: 'Which paper should you write?', p: [
        'Write Paper 1 if you have, or are completing, D.El.Ed after Intermediate and want to teach Classes 1 to 5 as a Secondary Grade Teacher. Write Paper 2 if you have, or are completing, a degree with B.Ed and want to be a School Assistant for Classes 6 to 8. Candidates who have both qualifications can write both papers, and many do, because it opens both kinds of DSC posts.',
        'In Paper 2, choose the optional that matches your B.Ed methodology subjects: Mathematics and Science teachers take the Maths and Science paper, and Social Studies teachers take the Social Studies paper. Language teachers follow the option given for languages in the notification.',
      ] },
      { h: 'An eight-week plan', list: [
        'Weeks 1 and 2: Child Development and Pedagogy. Learn the stages of development, the main learning theories (Piaget, Vygotsky, Kohlberg, Bruner), intelligence, motivation, inclusive education and the Right to Education Act. Pedagogy is 30 marks in both papers and the concepts repeat every year.',
        'Weeks 3 and 4: Language 1 (Telugu or your language) and Language 2 (English): grammar, comprehension and language pedagogy. These are scoring if you practise old papers.',
        'Weeks 5 and 6: content. For Paper 1, Classes 1 to 5 Mathematics and Environmental Studies from the Telangana state board books; for Paper 2, your subject from the Class 6 to 8 books, and a quick look at Classes 9 and 10 for depth.',
        'Week 7: content pedagogy (how to teach your subject): aims, methods, teaching aids and evaluation. Many candidates skip this and lose easy marks.',
        'Week 8: four or five full previous TET papers under the 2.5-hour limit, then revision of the topics you got wrong.',
      ] },
      { h: 'Common mistakes', list: [
        'Preparing content and ignoring pedagogy. Almost half of each paper is about children, learning and teaching methods, not subject facts.',
        'Writing the TET only to "qualify". Your TET marks carry 20% of the DSC merit, so every extra mark in TET helps your DSC rank.',
        'Leaving questions blank. TET has no negative marking, so answer every question.',
        'Using other states\' books. Content questions follow the Telangana state board textbooks.',
      ] },
    ],
    faq: [
      ['Can I write TET while doing B.Ed or D.El.Ed?', 'Candidates in the final year of D.El.Ed or B.Ed have been allowed in recent TG TET notifications. Check the eligibility section of the current notification.'],
      ['Should I write TET again if I have already qualified?', 'If your score is low, yes. TET is held about twice a year and the certificate is valid for life, so a higher score improves your DSC merit.'],
    ],
  },

  'job/ap-dsc': {
    updated: '2027-01-01',
    sections: [
      { h: 'What to do in the weeks before your exam slot', list: [
        'Download your hall ticket from the AP DSC website as soon as it is released and check your exam date, shift and centre. The test runs over several weeks, so candidates of the same post may write on different days.',
        'Practise on the official mock test, if provided, so you are used to the computer screen, the question palette and the "mark for review" button.',
        'Revise the Class 1 to 10 AP state board textbooks for your subject (SGT candidates: all primary subjects) and the educational psychology and perspectives in education portions.',
        'Keep your AP TET marks memo, educational certificates, caste and local status (study) certificates ready for verification right after the results.',
      ] },
      { h: 'After the exam', list: [
        'A preliminary key is published on the official website with a window to raise objections. Check your responses against it and calculate your score.',
        'The final key and the merit list follow. For SGT and School Assistant posts, merit combines 80% of the DSC score and 20% of your TET score.',
        'Shortlisted candidates attend certificate verification in their district, and then counselling, where you pick a school from the vacancies in order of merit.',
      ] },
      { h: 'Common mistakes', list: [
        'Preparing only content. Perspectives in education and educational psychology carry a good share of marks and are easier to score in.',
        'Ignoring local status rules. Your study certificates decide whether you are local to a district; keep them ready.',
        'Missing the objection window for the key. If you think an answer is wrong, raise it with proof within the dates.',
      ] },
    ],
    faq: [
      ['Is there negative marking in AP DSC?', 'Check the scheme in the current notification. Recent AP DSC tests have not had negative marking, but always confirm for your post.'],
      ['Can I use a CTET score instead of AP TET?', 'For some posts the notification accepts CTET. Read the eligibility section for your post; where TET weightage is used, the notification explains which score counts.'],
    ],
  },

  'job/tg-dsc': {
    updated: '2027-01-01',
    sections: [
      { h: 'Start before the notification', p: [
        'Telangana DSC notifications do not come on a fixed calendar, and the time between the notification and the exam can be short. The candidates who do best usually prepare through the year: they write every TG TET to push up their TET score (20% of DSC merit) and keep revising the state board textbooks for the classes they want to teach.',
      ] },
      { h: 'A twelve-week plan', list: [
        'Weeks 1 to 4: content of your subject from the Telangana state board textbooks (Classes 1 to 5 for SGT; Classes 6 to 10 for School Assistant), with notes on definitions, formulas and facts.',
        'Weeks 5 and 6: child development and pedagogy, and the teaching methodology of your subject.',
        'Weeks 7 and 8: general knowledge and current affairs, with focus on Telangana: its history, geography, economy, schemes and the Telangana movement.',
        'Weeks 9 to 12: previous DSC and TET papers as timed tests, one every two or three days, with revision of weak areas between tests.',
      ] },
      { h: 'Certificates to keep ready', list: [
        'SSC (Class 10) certificate for date of birth, Intermediate, D.El.Ed or degree and B.Ed certificates and marks memos.',
        'TET marks memo for the paper that matches your post.',
        'Study certificates that prove your local district, and caste, EWS or disability certificates if you claim a reservation.',
      ] },
      { h: 'Common mistakes', list: [
        'Waiting for the notification to start preparing.',
        'Writing the TET only once: a higher TET score is the cheapest way to improve your DSC rank.',
        'Not checking the local cadre rules, which decide in which district you compete.',
      ] },
    ],
    faq: [
      ['Can I apply for posts in more than one district?', 'DSC selection is district-wise and local cadre rules apply. Read the notification for how many districts you can choose and how local and non-local posts are divided.'],
    ],
  },

  'job/rrb-d': {
    updated: '2027-01-01',
    sections: [
      { h: 'A ten-week plan for the CBT', list: [
        'Weeks 1 to 3: Mathematics. Number system, percentages, ratio, profit and loss, simple and compound interest, time and work, speed and distance, averages, mensuration and basic algebra. Practise 30 to 40 questions every day.',
        'Weeks 2 to 5: Reasoning (30 questions, the largest section). Analogies, series, coding, blood relations, directions, syllogism, Venn diagrams and puzzles. Speed comes only from daily practice.',
        'Weeks 4 to 7: General Science from the Class 10 textbooks: physics (motion, electricity, light), chemistry (acids, metals, carbon) and biology (human body, diseases, plants).',
        'Weeks 6 to 8: General Awareness and current affairs for the last 6 to 12 months, plus railway facts asked often.',
        'Weeks 9 and 10: full mock tests with the one-third negative marking, at least every other day.',
      ] },
      { h: 'Training for the physical test', p: [
        'The Physical Efficiency Test comes soon after the CBT result, and many candidates who clear the CBT fail here. Start training early. For the 1,000-metre run, begin with easy jogging three or four days a week and build up to timed runs under the limit. For the weight carry, practise carrying a bag of the required weight over 100 metres. Train on flat ground in running shoes, and warm up before each session to avoid injuries.',
      ] },
      { h: 'Common mistakes', list: [
        'Guessing blindly: with one-third negative marking, a random guess gains nothing on average. Attempt a question only if you can rule out at least one option.',
        'Ignoring the physical test until the CBT result.',
        'Choosing an RRB far from home just because it shows more posts; you will usually be posted in that railway zone.',
      ] },
    ],
    faq: [
      ['Is Group D a permanent job?', 'Yes. Level 1 posts in Indian Railways are regular central government jobs with pay, allowances, pension scheme and railway passes.'],
      ['Can ITI candidates apply?', 'Yes. 10th pass, ITI or a National Apprenticeship Certificate is accepted as written in the notification.'],
    ],
  },

  'job/rrb-alp': {
    updated: '2027-01-01',
    sections: [
      { h: 'How to prepare, stage by stage', list: [
        'CBT 1 (screening): maths, reasoning, general science and general awareness at about Class 10 level. Aim for high accuracy; there is negative marking.',
        'CBT 2 Part A (counts for merit): the same areas in more depth plus basic science and engineering (engineering drawing, units, levers, work, power, heat, electricity and basic IT). This is the most important paper.',
        'CBT 2 Part B (qualifying, 35%): your ITI or diploma trade. Revise your trade theory book fully; do not treat it as easy.',
        'CBAT: practise memory, reaction and concentration type tests. The T-score is relative to other candidates, so calm, steady practice helps more than guessing.',
      ] },
      { h: 'Medical fitness', p: [
        'Assistant Loco Pilots must meet medical standard A-1, the strictest in the railways. This includes distant and near vision without glasses and normal colour vision. Get a basic eye test done before you apply, so you know you meet the standard before spending months preparing.',
      ] },
      { h: 'The job after selection', list: [
        'Training at a zonal railway training centre, then work as Assistant Loco Pilot on goods and shunting trains.',
        'Promotion to Loco Pilot (Goods), then Passenger and Mail or Express with experience.',
        'Running duties include night shifts and rest away from home; the running allowance makes pay higher than other Level 2 posts.',
      ] },
    ],
    faq: [
      ['Is there negative marking in CBAT?', 'No, CBAT has no negative marking, but each test is timed and the T-score depends on both speed and accuracy.'],
      ['Can I wear glasses and become an ALP?', 'The A-1 standard requires the prescribed vision without glasses. Check the medical standards table in the notification before you apply.'],
    ],
  },

  'job/gds': {
    updated: '2027-01-01',
    sections: [
      { h: 'How to choose post offices wisely', list: [
        'Look at the vacancy list for your circle and division. Each branch office shows the post (BPM, ABPM or Dak Sevak) and the category it is reserved for.',
        'Give preferences for posts in your category and in villages you can really reach and live near; BPMs must stay in the village where the branch office is.',
        'Cut-off marks differ widely between offices. Offices in remote villages or with rare category vacancies often have lower cut-offs, so giving more preferences increases your chance.',
        'You can be selected for only one post, so put the office you want most first.',
      ] },
      { h: 'Before and after applying', list: [
        'Keep your 10th marks memo ready and enter the marks exactly as printed. Wrong marks are a common reason for rejection at verification.',
        'If your 10th certificate shows grades, convert them to marks or percentage as the notification explains.',
        'Keep your basic computer training certificate if you have one, and your caste, EWS or disability certificates.',
        'Watch the India Post GDS website for the merit lists. If your name appears, report for document verification at the divisional office by the date given, with originals.',
      ] },
      { h: 'Common mistakes', list: [
        'Applying from a browser cafe without checking the preview: wrong marks or category cannot be corrected after the last date.',
        'Choosing only one or two offices. More preferences mean more chances.',
        'Skipping the local language condition. You must have studied the local language up to at least 10th.',
      ] },
    ],
    faq: [
      ['What happens if two candidates have the same marks?', 'Ties are broken by date of birth as explained in the notification; the older candidate usually gets preference.'],
      ['Is a GDS post a regular government job?', 'GDS are extra-departmental employees paid a Time Related Continuity Allowance. They can later move to departmental posts such as Postman or MTS through a departmental exam.'],
    ],
  },

  'exam/ts-polycet': {
    updated: '2027-01-01',
    sections: [
      { h: 'A plan from January to the exam', list: [
        'January and February: keep up with your Class 10 board preparation. POLYCET questions come from the same maths, physics and chemistry textbooks, so board study is POLYCET study.',
        'March (during and after the board exams): solve one previous POLYCET paper every week under the 2.5-hour limit.',
        'After the board exams until the POLYCET date: revise maths daily, especially mensuration, trigonometry, coordinate geometry, quadratic equations and statistics, and practise short numerical problems in physics.',
        'Since there is no negative marking, practise answering every question within time.',
      ] },
      { h: 'Choosing a branch', list: [
        'Computer, Electronics and Electrical branches usually close first in counselling; Civil and Mechanical have more seats.',
        'Choose a branch you like studying, not only the one with the highest demand: a diploma is three years of practical work.',
        'Government polytechnics have low fees and good workshops. Check the college\'s labs, placement record and distance from home before entering options.',
      ] },
      { h: 'After the diploma', list: [
        'Lateral entry to second-year B.Tech through ECET.',
        'Jobs and apprenticeships in industry, and technical posts in PSUs and state departments that ask for a diploma.',
      ] },
    ],
    faq: [
      ['Is there negative marking in TG POLYCET?', 'No. Answer every question.'],
      ['Can I join a polytechnic if I fail POLYCET?', 'A rank in POLYCET is needed for convener quota seats. Some management quota seats follow separate rules; check with the college and SBTET.'],
    ],
  },

  'exam/ap-polycet': {
    updated: '2027-01-01',
    sections: [
      { h: 'A plan from January to the exam', list: [
        'Keep preparing for your Class 10 board exams first: POLYCET questions are direct applications of the same textbook chapters.',
        'Maths carries 50 of the 120 marks. Revise every chapter and solve the textbook exercises again after the board exams.',
        'Physics (40) and Chemistry (30): focus on definitions, units, laws and short numericals.',
        'From the end of the board exams to POLYCET: one full previous paper every two or three days under the 2-hour limit.',
      ] },
      { h: 'Counselling tips', list: [
        'Keep your SSC marks memo, study certificates, caste and income certificates ready for verification.',
        'Enter many options in order of preference: college and branch together. A longer, well-ordered list gives you a better chance of a good seat in the first round.',
        'Check the fee and the fee reimbursement rules for each college before joining.',
      ] },
    ],
    faq: [
      ['Is there negative marking in AP POLYCET?', 'No. Each question carries one mark with no deduction.'],
      ['What are the qualifying marks?', '30% (36 of 120) for a rank, with no minimum for SC and ST candidates.'],
    ],
  },

  'exam/ecet': {
    updated: '2027-01-01',
    sections: [
      { h: 'A plan for final-year diploma students', list: [
        'Start in the final year itself. Your branch subject carries half the paper, so revise one subject a week from your diploma textbooks along with your semester study.',
        'Mathematics (50 marks): practise matrices, differentiation, integration, differential equations and the other topics of the diploma syllabus.',
        'Physics and Chemistry (25 each): these come from the first-year diploma syllabus, which most students have forgotten. Revise them early.',
        'Last two months: previous ECET papers under the 3-hour limit. No negative marking, so answer every question.',
      ] },
      { h: 'Why ECET is worth it', list: [
        'You join B.Tech in the second year and finish a degree in three years instead of four.',
        'A B.Tech opens jobs and exams that ask for a degree, such as GATE, PSU recruitment and many state engineering posts.',
        'Fee reimbursement is available for eligible students, as for regular B.Tech.',
      ] },
    ],
    faq: [
      ['Is there negative marking in ECET?', 'No.'],
      ['Can B.Sc graduates write ECET?', 'Yes, B.Sc graduates with Mathematics can write it for B.Tech lateral entry, with their own paper combination.'],
    ],
  },

  'exam/icet': {
    updated: '2027-01-01',
    sections: [
      { h: 'A six-week plan', list: [
        'Weeks 1 and 2: Mathematical Ability. Arithmetic (percentages, ratio, profit and loss, time and work), algebra and statistics at a basic level. Practise daily.',
        'Weeks 2 to 4: Analytical Ability. Data sufficiency, series, coding, date and time, and puzzles. This section rewards practice more than theory.',
        'Week 5: Communication Ability. Vocabulary, grammar, reading comprehension, and the computer and business terms listed in the syllabus.',
        'Week 6: previous ICET papers under the 2.5-hour limit. There is no negative marking, so finish every question.',
      ] },
      { h: 'MBA or MCA?', list: [
        'MBA suits you if you want management, marketing, finance or HR roles. Look at each college\'s placements and internships, not only its name.',
        'MCA suits you if you want software jobs and have, or can learn, programming. Check the labs and the college\'s placement record in IT companies.',
        'Government and university colleges have low fees; fee reimbursement covers eligible students in private colleges.',
      ] },
    ],
    faq: [
      ['Is there negative marking in ICET?', 'No. All 200 questions carry one mark each with no deduction.'],
      ['Can I write ICET in my final year of degree?', 'Yes, final-year degree students can apply.'],
    ],
  },

  'exam/ts-eapcet': {
    updated: '2027-01-01',
    sections: [
      { h: 'How to balance Intermediate and EAPCET', p: [
        'TG EAPCET follows the Telangana Intermediate syllabus, so your Intermediate study is the base. Students who finish the syllabus by January and use February for board revision usually do well in both. After the board exams, the 4 to 6 weeks before EAPCET are for timed practice, not new chapters.',
        'Use the official mock tests on the EAPCET website to get used to the computer-based test screen.',
      ] },
      { h: 'Common mistakes', list: [
        'Leaving questions blank. There is no negative marking.',
        'Spending too long on one hard question. 160 questions in 180 minutes is a little over a minute each.',
        'Forgetting the Intermediate marks rule for admission, even though the rank uses the EAPCET score.',
        'Missing counselling dates. Keep checking the official website after results for registration, verification slots and web options.',
      ] },
    ],
  },

  'exam/ap-eapcet': {
    updated: '2027-01-01',
    sections: [
      { h: 'Study plan', list: [
        'Your Intermediate marks carry weight in the AP EAPCET rank (25% in recent years), so board exam preparation matters twice.',
        'Mathematics is half the engineering paper: finish Intermediate maths with plenty of practice by January.',
        'After the board exams, spend the remaining weeks on previous AP EAPCET papers in the official mock test interface. There is no negative marking, so answer every question.',
      ] },
      { h: 'Common mistakes', list: [
        'Ignoring board marks because "only the entrance matters". In AP, Intermediate marks affect your rank.',
        'Not keeping certificates ready for verification: Intermediate and SSC memos, study certificates, caste and income certificates.',
        'Giving too few web options. A longer, carefully ordered list of colleges and branches gives you a better seat.',
      ] },
    ],
    faq: [
      ['Is there negative marking in AP EAPCET?', 'No. Every question carries one mark with no deduction.'],
    ],
  },
};
