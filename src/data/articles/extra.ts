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
  'job/ssc-cgl': {
    updated: '2027-01-01',
    sections: [
      { h: 'A twelve-week plan for Tier 1 and Tier 2', list: [
        'Weeks 1 to 4: Quantitative Aptitude basics (percentages, ratio, averages, profit and loss, interest, time and work, speed and distance) and English grammar (parts of speech, tenses, voice, narration, error spotting). One hour of each daily.',
        'Weeks 3 to 6: advanced maths (algebra, geometry, trigonometry, mensuration, data interpretation) and reasoning (series, coding, analogies, syllogism, puzzles, non-verbal).',
        'Weeks 5 to 8: General Awareness: Indian polity, history, geography, economy, static GK and science, plus 20 minutes of current affairs a day. Learn basic computer knowledge for Tier 2.',
        'Weeks 9 to 12: one full Tier 1 mock every day or two, and sectional tests for Tier 2. Practise the data entry speed test on a computer.',
      ] },
      { h: 'Choosing your post preferences', list: [
        'You give your post preferences in the application. The final allocation follows your rank and these preferences, so think about them early.',
        'Inspector posts (Income Tax, GST, Customs) involve field work and transfers; Assistant Section Officer posts are desk jobs in Delhi ministries. Auditor and Accountant posts are spread across India.',
        'Some posts have physical standards or need specific degrees. Prefer only posts you are eligible for and will be happy to join.',
      ] },
      { h: 'Common mistakes', list: [
        'Attempting too many questions in Tier 1. With 0.5 marks lost per wrong answer, accuracy matters.',
        'Leaving English till the end. Tier 2 English carries high marks and vocabulary needs months of daily reading.',
        'Ignoring the computer and data entry parts of Tier 2, which are qualifying but can end your selection.',
      ] },
    ],
    faq: [
      ['Can final-year students apply for SSC CGL?', 'Usually yes, if you will complete the degree by the cut-off date in the notification. Read the eligibility section for that year.'],
      ['Is the exam available in Telugu?', 'SSC has offered some exams in regional languages. Check the notification for the languages of each tier of CGL.'],
    ],
  },

  'job/ssc-chsl': {
    updated: '2027-01-01',
    sections: [
      { h: 'A ten-week plan', list: [
        'Weeks 1 to 3: arithmetic basics and English grammar, one hour each daily.',
        'Weeks 3 to 6: reasoning and the rest of the maths syllabus (algebra, geometry, mensuration, data interpretation).',
        'Weeks 5 to 8: General Awareness and basic computer knowledge.',
        'Every day, from week 1: 20 to 30 minutes of typing practice on a computer keyboard, building to 35 words per minute in English with accuracy.',
        'Weeks 9 and 10: full Tier 1 mocks and Tier 2 sectional tests.',
      ] },
      { h: 'Passing the typing test', list: [
        'Practise on a real keyboard, not a phone. Use all ten fingers and do not look at the keys.',
        'Accuracy matters as much as speed: errors beyond the allowed limit mean failing the test.',
        'Practise on the kind of plain text editor used in the test, without auto-correct.',
      ] },
    ],
    faq: [
      ['Is the typing test qualifying?', 'Yes. It does not add to your marks, but you must pass it to be selected for LDC and JSA posts.'],
    ],
  },

  'job/ssc-mts': {
    updated: '2027-01-01',
    sections: [
      { h: 'An eight-week plan', list: [
        'Weeks 1 to 3: Class 10 arithmetic (number system, percentages, ratio, averages, time and work, simple interest) and reasoning (series, coding, analogies, directions). These are in Session 1 with no negative marking, so aim for full marks.',
        'Weeks 3 to 6: General Awareness (history, geography, polity, science, current affairs) and English (grammar, vocabulary, comprehension) for Session 2.',
        'Weeks 7 and 8: full mock tests in the two-session format.',
        'Havaldar candidates: start walking practice early for the 1,600-metre (men) or 1 km (women) walk.',
      ] },
      { h: 'Common mistakes', list: [
        'Guessing in Session 2, where each wrong answer loses 1 mark.',
        'Leaving questions blank in Session 1, where there is no negative marking.',
        'Not choosing the regional language option if you are more comfortable in Telugu.',
      ] },
    ],
  },

  'job/ssc-gd': {
    updated: '2027-01-01',
    sections: [
      { h: 'Plan for the written test and the run together', list: [
        'Start running from the first week. The 5 km run for men (1.6 km for women) needs at least two or three months of regular training.',
        'Weeks 1 to 4: Class 10 maths and reasoning daily, 30 to 40 questions.',
        'Weeks 3 to 6: GK (history, geography, polity, science) and English or Hindi grammar.',
        'Weeks 7 and 8: full mock tests of 80 questions in 60 minutes.',
      ] },
      { h: 'Running training in simple steps', list: [
        'Weeks 1 and 2: jog slowly for 15 to 20 minutes, four days a week.',
        'Weeks 3 to 6: build up to continuous runs of 4 to 6 km at an easy pace.',
        'Weeks 7 onwards: one timed 5 km run (or 1.6 km for women) each week, and short faster runs on other days.',
        'Rest one or two days a week, drink enough water and wear proper running shoes.',
      ] },
      { h: 'Medical and documents', list: [
        'Check your height and chest against the notification before applying; measurements are strict.',
        'The medical test checks eyesight, knock knees, flat feet, varicose veins and general fitness. Get a basic check-up early.',
        'Keep your 10th certificate, caste certificate and any NCC certificate ready for verification.',
      ] },
    ],
  },

  'job/rrb-ntpc': {
    updated: '2027-01-01',
    sections: [
      { h: 'A ten-week plan', list: [
        'Weeks 1 to 4: General Awareness, the biggest section: history, geography, polity, economy, science up to Class 10, and current affairs of the last year. 90 minutes a day.',
        'Weeks 1 to 6: Mathematics (number system, percentages, ratio, time and work, speed and distance, interest, mensuration) and reasoning, one hour a day.',
        'Weeks 7 to 10: full CBT mocks with one-third negative marking, at least every other day.',
        'Clerk and typist post candidates: daily typing practice. Station Master candidates: CBAT practice.',
      ] },
      { h: 'Understanding normalisation', p: [
        'RRB exams run in many shifts, and the papers differ slightly in difficulty. RRB normalises the marks between shifts using the method described in the notification, so your final marks can be higher or lower than your raw score. Do not compare raw scores with friends from other shifts; wait for the official normalised marks.',
      ] },
      { h: 'Choosing your RRB and posts', list: [
        'Apply through the RRB of your region (Secunderabad for Telangana and most of AP) to be posted nearer home.',
        'Station Master and Goods Train Manager posts involve shifts and outdoor duty; clerk posts are office jobs. Fill your post preferences carefully.',
        'Medical standards differ by post. Station Master and Goods Train Manager need higher vision standards; check the table in the notification.',
      ] },
    ],
  },

  'job/ibps-po': {
    updated: '2027-01-01',
    sections: [
      { h: 'A twelve-week plan', list: [
        'Weeks 1 to 4: arithmetic, simplification and number series for speed; reading comprehension and grammar for English; basic puzzles and inequalities for reasoning.',
        'Weeks 5 to 8: data interpretation, seating arrangement and complex puzzles, and higher-level English (cloze tests, para jumbles). Start reading banking and economy news daily.',
        'Weeks 9 to 12: one prelims mock a day, mains sectional tests twice a week, and one essay and one letter a week for the descriptive paper.',
      ] },
      { h: 'Preparing for the interview', list: [
        'Know your own bio-data well: your degree, your state, your hobbies and why you want to join a bank.',
        'Read the basics of banking: RBI and its role, repo rate, KYC, NPAs, financial inclusion schemes and digital payments.',
        'Practise answering in simple, clear sentences. Honesty works better than memorised answers.',
      ] },
      { h: 'Common mistakes', list: [
        'Ignoring sectional time limits in practice: in the real exam you cannot move time from one section to another.',
        'Preparing only for prelims and starting mains preparation after the prelims result.',
        'Skipping the descriptive paper practice.',
      ] },
    ],
  },

  'job/sbi-po': {
    updated: '2027-01-01',
    sections: [
      { h: 'A twelve-week plan', list: [
        'Weeks 1 to 4: English first (reading comprehension, grammar, vocabulary), because SBI prelims gives it 40 questions. Arithmetic and reasoning basics alongside.',
        'Weeks 5 to 8: data analysis, puzzles and high-level reasoning for mains, and daily reading of economy and banking news.',
        'Weeks 9 to 12: full prelims mocks, mains sectional tests and weekly descriptive writing (essay and letter).',
      ] },
      { h: 'The Phase 3 group exercise and interview', list: [
        'In the group exercise, listen, add points with facts and let others speak. Shouting or interrupting lowers your score.',
        'For the interview, know your background, SBI\'s role as the largest public sector bank and basic banking terms.',
        'The psychometric test has no right or wrong answers; answer honestly and consistently.',
      ] },
    ],
    faq: [
      ['Can I write both IBPS PO and SBI PO?', 'Yes. The syllabus is very similar, so most candidates prepare for both together and write every bank exam they are eligible for.'],
    ],
  },

  'job/tg-group1': {
    updated: '2027-01-01',
    sections: [
      { h: 'A long-term plan', list: [
        'Months 1 to 3: basics from the state board and NCERT textbooks for history, polity, geography, economy and science, along with the Telangana movement and state formation.',
        'Months 3 to 6: standard books for each mains paper, with notes organised by the official syllabus.',
        'From month 2: write one or two mains-style answers a day and one essay a week. Writing speed and structure decide mains marks.',
        'Two months before prelims: stop new reading and switch to objective practice and previous prelims papers.',
        'Follow Telangana budget, the Socio Economic Outlook and state schemes every year; they feed the economy and development paper.',
      ] },
      { h: 'Writing good mains answers', list: [
        'Start with a one or two line introduction that answers the question directly.',
        'Use short paragraphs or points, with data, examples and Telangana-specific facts where relevant.',
        'End with a balanced conclusion or the way forward.',
        'Keep to the word limit and finish the paper. Unanswered questions score zero.',
      ] },
      { h: 'Common mistakes', list: [
        'Reading too many books and not revising any of them.',
        'Leaving answer writing until after the prelims result.',
        'Ignoring General English, which is qualifying but can end your selection if you fail it.',
      ] },
    ],
  },

  'job/tg-group2': {
    updated: '2027-01-01',
    sections: [
      { h: 'A sixteen-week plan for all four papers', list: [
        'Weeks 1 to 4: Paper 2 (Indian and Telangana history, polity and society). Start with state board textbooks, then a standard book.',
        'Weeks 5 to 8: Paper 3 (Indian and Telangana economy, development and the latest budget and Socio Economic Outlook).',
        'Weeks 9 to 11: Paper 4 (the Telangana movement from 1948 to 2014, including key events, committees and leaders).',
        'Weeks 1 to 12, daily: 45 minutes of Paper 1 general studies and mental ability (reasoning, arithmetic, current affairs).',
        'Weeks 13 to 16: previous Group 2, Group 3 and Group 1 prelims papers as timed tests, and revision.',
      ] },
      { h: 'Common mistakes', list: [
        'Treating Paper 4 as easy. The Telangana movement paper has detailed questions on dates, organisations and reports.',
        'Using only coaching notes without the official syllabus as a checklist.',
        'Not practising long, statement-based questions that TGPSC often asks.',
      ] },
    ],
  },

  'job/tg-group3': {
    updated: '2027-01-01',
    sections: [
      { h: 'A twelve-week plan', list: [
        'Weeks 1 to 4: Paper 2 (history, polity and society), with Telangana history in detail.',
        'Weeks 5 to 8: Paper 3 (economy and development), using the latest Telangana budget and Socio Economic Outlook.',
        'Daily throughout: Paper 1 general studies, current affairs and mental ability.',
        'Weeks 9 to 12: previous Group 3 and Group 2 papers under the 2.5-hour limit, and revision.',
      ] },
      { h: 'After selection', list: [
        'Group 3 posts are office posts in state departments, with promotions to superintendent and higher posts over time.',
        'Keep your degree, study, caste and other certificates ready for verification as soon as the result is declared.',
      ] },
    ],
  },

  'job/tg-group4': {
    updated: '2027-01-01',
    sections: [
      { h: 'An eight-week plan', list: [
        'Weeks 1 to 4: Paper 2 (Secretarial Abilities) daily: reasoning, comprehension, sentence rearrangement and arithmetic, 40 to 50 questions a day with a timer.',
        'Weeks 1 to 6: Paper 1 general knowledge: Telangana history, geography, culture, schemes and current affairs, and basic Indian polity.',
        'Weeks 7 and 8: previous Group 4 papers as timed tests and revision of weak topics.',
      ] },
      { h: 'Common mistakes', list: [
        'Spending all the time on GK and ignoring Paper 2, where marks are easier to gain with practice.',
        'Not revising Telangana current affairs of the last year.',
        'Typist and steno candidates not keeping their typing or shorthand certificate ready.',
      ] },
    ],
  },

  'job/ap-group1': {
    updated: '2027-01-01',
    sections: [
      { h: 'A long-term plan', list: [
        'Months 1 to 3: basics from state board and NCERT textbooks for history, polity, geography, economy and science, with AP history and the AP Reorganisation Act.',
        'Months 3 to 6: standard books for each mains paper, with notes arranged by the official syllabus.',
        'From month 2: daily answer writing and a weekly essay. Mains is descriptive and decides most of the rank.',
        'Two months before prelims: objective practice and previous APPSC prelims papers.',
        'Each year, read the AP Socio Economic Survey and budget for data.',
      ] },
      { h: 'Preparing for the interview', list: [
        'Know your bio-data, your district and current issues in Andhra Pradesh.',
        'Be ready to explain why you want the posts you chose and how you would handle common administrative problems.',
        'Answer honestly and calmly; it is a personality test, not a quiz.',
      ] },
    ],
  },

  'job/ap-group2': {
    updated: '2027-01-01',
    sections: [
      { h: 'A twelve-week plan', list: [
        'Weeks 1 to 3: screening test topics (history, geography, Indian society, current affairs, mental ability).',
        'Weeks 4 to 7: mains Paper 1: social and cultural history of Andhra Pradesh and the Indian Constitution.',
        'Weeks 8 to 10: mains Paper 2: Indian and AP economy and science and technology, with the latest AP budget and Socio Economic Survey.',
        'Weeks 11 and 12: previous APPSC Group 2 screening and mains papers, and revision.',
      ] },
      { h: 'Common mistakes', list: [
        'Preparing only for the screening test and starting mains after it. The gap between the two is often short.',
        'Skipping the computer proficiency test preparation for posts that need it.',
        'Not keeping the OTPR profile details the same as in your certificates.',
      ] },
    ],
  },

  'job/ap-police': {
    updated: '2027-01-01',
    sections: [
      { h: 'Preparing for the physical events', list: [
        'Start running at least three months before the physical test. Build from easy jogs to timed runs at the distance in the notification.',
        'Practise the long jump and other events on proper ground with a trainer or a friend who can measure.',
        'Check your height and chest early. If you are close to the limit, measure at a government hospital so there are no surprises.',
      ] },
      { h: 'Written test plan', list: [
        'Arithmetic and reasoning: 30 to 40 questions a day at Class 10 level.',
        'General studies: history, geography, polity, science, current affairs and Andhra Pradesh-specific topics.',
        'Use previous AP SLPRB papers from the official website for practice.',
      ] },
    ],
  },

  'exam/rgukt-ap': {
    updated: '2027-01-01',
    sections: [
      { h: 'How to improve your chances', list: [
        'Selection is on Class 10 marks, so the board exam is your entrance exam. Every subject counts.',
        'Pass in the first attempt: candidates who pass in supplementary exams or in earlier years are generally not eligible.',
        'Keep your study certificates, caste and income certificates ready for verification.',
      ] },
      { h: 'Life at an RGUKT IIIT', list: [
        'Fully residential campuses, with classes, hostel and mess on campus.',
        'The first two years are the Pre-University Course (like Intermediate MPC). You then choose a B.Tech branch based on your PUC performance.',
        'Students write internal exams every semester; those who fail repeatedly can lose their seat, so regular study matters.',
      ] },
    ],
    faq: [
      ['Can private school students apply?', 'Yes. Government school students get an extra deprivation score, but private school students can apply and are selected on their marks.'],
    ],
  },

  'exam/rgukt-basar': {
    updated: '2027-01-01',
    sections: [
      { h: 'How to improve your chances', list: [
        'Your Class 10 GPA decides selection, so the board exam is what matters. Aim for the best possible GPA in every subject.',
        'Pass in the first attempt in the year of admission.',
        'Keep your study certificates, caste and income certificates and Aadhaar ready.',
      ] },
      { h: 'Life at RGUKT Basar', list: [
        'A fully residential campus with hostel and mess.',
        'The first two years are the Pre-University Course; you then move to a B.Tech branch based on your PUC marks.',
        'Regular semester exams keep students on track; students who fall behind can lose their seat.',
      ] },
    ],
  },

  'scholarship/nmms': {
    updated: '2027-01-01',
    sections: [
      { h: 'How to prepare for the NMMS exam', list: [
        'MAT (Mental Ability Test): practise series, analogies, coding, classification, mirror images, counting figures and similar reasoning questions every day.',
        'SAT (Scholastic Aptitude Test): revise Class 7 and 8 science, social studies and maths textbooks chapter by chapter.',
        'Solve previous NMMS papers from the state exam board website.',
      ] },
      { h: 'Keeping the scholarship', list: [
        'Keep studying in a government, local body or aided school until Class 12.',
        'Pass every year with the required marks (see the rules for your year).',
        'Renew the application on the National Scholarship Portal every year, with an Aadhaar-seeded bank account.',
      ] },
    ],
  },

  'scholarship/cs-college': {
    updated: '2027-01-01',
    sections: [
      { h: 'Common mistakes', list: [
        'Missing the NSP deadline. Applications usually open once a year; set a reminder.',
        'An income certificate that is old or not in the required format.',
        'A bank account not seeded with Aadhaar, so the money cannot be paid.',
        'Taking another scholarship at the same time, which is not allowed under this scheme.',
        'Forgetting to renew every year with the required marks and attendance.',
      ] },
    ],
    faq: [
      ['How do I know if I am in the top 20 percentile?', 'Each board publishes the cut-off marks for the 80th percentile of successful candidates. Check your board\'s cut-off on the National Scholarship Portal or the board website.'],
    ],
  },

  'scholarship/ts-epass': {
    updated: '2027-01-01',
    sections: [
      { h: 'Common mistakes', list: [
        'Applying late. Applications and renewals have deadlines each year; apply as soon as the window opens after you join.',
        'An income certificate from an earlier year. Income certificates must be valid for the current academic year.',
        'A bank account not linked to Aadhaar, or in a parent\'s name.',
        'Not submitting the printout and documents to the college after applying online.',
        'Low attendance: below 75% can stop your scholarship.',
      ] },
    ],
  },

  'scholarship/ap-fee-reimbursement': {
    updated: '2027-01-01',
    sections: [
      { h: 'Common mistakes', list: [
        'Not completing biometric or eKYC authentication when asked. Payments can stop until it is done.',
        'An income certificate or caste certificate that is not valid.',
        'Attendance below the required level.',
        'Not checking the application status on the portal after applying.',
      ] },
    ],
  },
};
