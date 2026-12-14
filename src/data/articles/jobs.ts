import type { Article } from './types';

// Written guides for government jobs. Facts are from past official notifications; every page tells
// readers to check the latest notification. Keep numbers only when they are stable across notifications.

export const JOB_ARTICLES: Record<string, Article> = {
  'job/tg-police': {
    summary: 'How Telangana Police Constable and Sub-Inspector recruitment works, with the 2026 drive: the preliminary test pattern and negative marking, qualifying marks, exam-day rules, the physical tests, the final exam and how posts are given district by district.',
    updated: '2026-12-14',
    sections: [
      { h: 'The 2026 drive in short', p: [
        'The Telangana State Level Police Recruitment Board (TGSLPRB, tgprb.in) notified 7,437 posts on 29 July 2026. Of these, 7,112 are constable-level posts: SCT Police Constable (Civil) 3,697, Police Constable (AR) 1,052, Police Constable (SAR CPL, men only) 24, Constable in the Telangana Special Protection Force 1,380, Fire Fighter 751, Warder (Male) 196 and Warder (Female) 12. Pay is ₹24,280 to ₹72,850. Applicants had to be Intermediate (10+2) pass and 18 to 22 years old on 1 July 2026, with more years for reserved categories.',
        'The constable preliminary written test is on Sunday 20 December 2026, 10 AM to 1 PM, at about 920 centres for about 3.89 lakh candidates. Hall tickets can be downloaded on tgprb.in until midnight on 19 December.',
      ] },
      { h: 'Preliminary test pattern (2026 notification)', list: [
        'One paper of 200 objective questions for 200 marks (1 mark each), 3 hours, answered on an OMR sheet.',
        'Subjects: English, Arithmetic, General Science, History of India, Indian culture and the national movement, Geography, Polity and Economy, current events, Reasoning and mental ability, and Telangana topics.',
        'Questions come in English, Telugu and Urdu. The English questions are in English in every version, and if anything is unclear the English version is final.',
        'Negative marking: each wrong answer loses 20% of its mark, that is 0.2 marks. A question you leave blank loses nothing.',
        'Qualifying marks: OC and EWS 60 of 200 (30%), BC 50 (25%), SC, ST, ex-servicemen and Home Guards 40 (20%).',
        'The prelims only decide who goes on. Its marks are not added to the final merit list.',
      ] },
      { h: 'How the scoring works, with an example', p: [
        'Score = correct answers − 0.2 × wrong answers. Say you answer 150 questions and leave 50 blank. If 110 are right and 40 are wrong, your score is 110 − (0.2 × 40) = 110 − 8 = 102. That clears every category\'s qualifying mark.',
        'Should you guess? With four choices, a blind guess is right one time in four: on average it gains 0.25 and loses 0.15 (0.2 for each of the 3 wrong chances in 4), so it adds about 0.1 mark. If you can rule out one option, the average gain doubles to 0.2. Many wrong guesses still pull your score down, so guess only after you have done every question you know. Use the score calculator on this page to check your own numbers with the answer key.',
      ] },
      { h: 'Exam day, step by step (TGPRB press note, 10 Dec 2026)', list: [
        'Before the day: print the hall ticket on A4 paper (both sides if you can) and paste the same passport photo you uploaded at the bottom left of page 1, with gum only, no pins or staples. A hall ticket without the photo is not accepted. Visit your centre a day before so you know the way.',
        'Bring only the hall ticket and a black or blue ballpoint pen. Phones, smart watches, any watch, wallets, notes, loose papers and gadgets are banned, and there is no cloak room, so leave them at home.',
        'Reach early. Entry starts one hour before the exam (9 AM for the 10 AM test), and you will not be let in even one minute late.',
        'At the gate your photo, fingerprints and signature are taken and your face is checked with Aadhaar. Do not put mehendi, tattoos or anything on your fingers.',
        'On the OMR sheet use only the black or blue ballpoint pen. Writing anything that is not asked, such as symbols, religious marks or your name in odd places, is treated as malpractice. Read the instructions printed on the sheet before you start.',
        'Hand your OMR sheet to the invigilator before you leave the hall. Keep your hall ticket safe until the whole recruitment is over.',
      ] },
      { h: 'After the prelims: answer key and result', list: [
        'TGPRB publishes a key. If a question is wrong it can be deleted, and marks for deleted questions are made up in proportion. The board\'s subject expert committee has the final word on any question.',
        'Everyone who clears the qualifying mark for their category is called to the physical tests. There is no ratio or cut-off beyond the qualifying mark.',
      ] },
      { h: 'Physical tests (PMT and PET)', list: [
        'Height: at least 167.6 cm for men and 152.5 cm for women (160 cm and 150 cm for ST candidates from the listed agency areas).',
        'Run: men 1,600 metres within 7 minutes 15 seconds (ex-servicemen 9 minutes 30 seconds); women 800 metres within 5 minutes 20 seconds.',
        'Long jump: 4 metres for men (ex-servicemen 3.5 m), 2.5 metres for women. Shot put: 6 metres with 7.26 kg for men, 4 metres with 4 kg for women. These two are pass or fail only.',
        'For Civil, Fire Fighter and Warder posts the run is pass or fail. For AR, SAR CPL and SPF constables the run also gives up to 100 marks, with full marks for 4 minutes 15 seconds or less (men, 1,600 m) or 3 minutes 5 seconds or less (women, 800 m).',
        'Start running practice now, not after the result. Most people who fail the physical test started too late.',
      ] },
      { h: 'Final written exam', list: [
        'One objective paper of 3 hours on an OMR sheet, on the prelims subjects plus a part on ethics, gender and weaker-section sensitivity, social awareness and emotional intelligence.',
        'Out of 200 marks for Civil constables, Fire Fighters and Warders, and 100 marks for AR, SAR CPL and SPF constables.',
        'Qualifying marks: OC and EWS 40%, BC 35%, SC, ST and ex-servicemen 30%.',
      ] },
      { h: 'How the merit list and posts are decided', list: [
        'Civil constables, Fire Fighters and Warders are ranked on the final written exam marks alone.',
        'AR and SPF constables are ranked on the final exam plus their run marks, and SAR CPL on the total of the final exam and the run.',
        'Posts are filled district by district: for Civil and AR constables, 95% of each police district or commissionerate\'s posts go to local candidates of that unit. Fire Fighter posts go by district, and Warder posts by district within each contiguous district cadre.',
        'Women get 33⅓% of posts in Civil, SPF and Fire Fighter, and 10% in AR. There are also quotas for Home Guards (15% in Civil and AR), NCC (3%), police martyrs\' children and others, plus sports persons.',
        'The post preferences you gave in your application are final. If two people have the same marks, the older one is placed higher.',
        'Selected candidates then go through the medical test and certificate and character verification before training.',
      ] },
      { h: 'How to prepare', list: [
        'For arithmetic, revise percentages, ratio, time and work, speed and distance, simple and compound interest and averages at Class 8 to 10 level.',
        'For General Studies, read Telangana history, the Telangana movement, state schemes, Indian polity, geography and the last 6 months of current affairs.',
        'Practise previous TGSLPRB papers, which are on tgprb.in, with a 3-hour timer. Finish the questions you know first, then guess only where you can rule out an option.',
      ] },
    ],
    faq: [
      ['How many marks do I need to pass the 2026 prelims?', '60 of 200 for OC and EWS, 50 for BC, and 40 for SC, ST, ex-servicemen and Home Guards. Wrong answers cut 0.2 marks each, so count those too.'],
      ['Do prelims marks count in the final selection?', 'No. The prelims only decide who goes to the physical tests. The final list is made from the final written exam (plus run marks for AR, SAR CPL and SPF constables).'],
      ['Is there negative marking?', 'Yes. In the 2026 prelims each wrong answer loses 0.2 marks (20% of the mark). Blank answers lose nothing.'],
      ['What if I forget to paste my photo on the hall ticket?', 'You will not be allowed in. Paste the same photo you uploaded, at the bottom left of the first page, with gum.'],
      ['Can I apply for both Constable and SI?', 'Yes, if you meet both sets of rules. The written tests are separate, but you attend one physical test.'],
    ],
  },

  'job/ap-police': {
    summary: 'AP Police SI and Constable recruitment explained: posts in the 2026 drive, eligibility, the preliminary test, physical tests and final exam, and how to prepare for each stage.',
    updated: '2026-11-29',
    sections: [
      { h: 'The 2026 drive', p: [
        'The AP State Level Police Recruitment Board (SLPRB, slprb.ap.gov.in) notified 378 Sub-Inspector posts (Civil 253, Reserve SI in Armed Reserve 116, SPF 9) and constable-level posts (Civil 542, Armed Reserve 285, Firemen 158, Jail Warders 171). Online applications ran from 27 November to 16 December 2026 on apslprb.onlineportal.org.in. The SI preliminary written test is scheduled for 28 February 2027 and the constable test for 31 January 2027.',
      ] },
      { h: 'Eligibility', list: [
        'SI: any degree; age 21 to 27 as on 1 July 2026.',
        'Constable: Intermediate pass; age 18 to 24 (18 to 32 for Firemen and Jail Warders) as on 1 July 2026.',
        'SC, ST, BC and EWS candidates get 5 extra years. Fee: ₹600 for SI (₹300 for SC/ST of AP) and ₹300 for constables (₹150 for SC/ST of AP).',
        'Height and chest standards apply; check the notification for your category and region.',
      ] },
      { h: 'Selection process', list: [
        'Preliminary written test: objective, qualifying only. It covers arithmetic, reasoning and general studies.',
        'Physical Measurement Test (height, chest) and Physical Efficiency Test (running, long jump and similar events).',
        'Final written examination: decides your rank. For SI it has several papers including arithmetic, reasoning, general studies and language papers.',
        'Medical examination and verification of certificates.',
      ] },
      { h: 'How to prepare', list: [
        'Download and read the full notification PDF from slprb.ap.gov.in: it lists the exact syllabus, physical standards and marks needed to qualify.',
        'Practise past AP SLPRB preliminary papers under a timer. Arithmetic and reasoning carry many marks and are the easiest to improve with daily practice.',
        'For general studies, focus on Andhra Pradesh history and geography, the Indian constitution, science basics and current affairs of the last year.',
        'Start physical training at the same time as written preparation, because the physical tests come soon after the preliminary results.',
      ] },
    ],
    faq: [
      ['Where do I apply?', 'Only on the official SLPRB portal linked from slprb.ap.gov.in. Applying is not possible through agents.'],
      ['I am from Telangana. Can I apply?', 'Candidates from outside Andhra Pradesh can apply only for the open (non-local) quota and do not get AP reservation benefits. Check the local status rules in the notification.'],
    ],
  },

  'job/tg-group1': {
    summary: 'TGPSC Group 1 explained: the posts (Deputy Collector, DSP, Commercial Tax Officer and more), eligibility, the prelims and mains exam pattern and a preparation plan.',
    updated: '2026-11-29',
    sections: [
      { h: 'What Group 1 gets you', p: [
        'Group 1 is the top state civil service exam of the Telangana State Public Service Commission. It fills posts such as Deputy Collector, Deputy Superintendent of Police, Commercial Tax Officer, Regional Transport Officer, District Panchayat Officer, District Registrar and Assistant Commissioner of Labour. The 2024 recruitment had 563 posts.',
      ] },
      { h: 'Exam pattern', list: [
        'Preliminary exam: one objective paper on General Studies and Mental Ability, 150 questions for 150 marks in 2.5 hours. It is a screening test; marks do not count for the final rank. About 50 candidates per post are called to the mains.',
        'Main exam: seven descriptive papers of 3 hours each. General English is qualifying. The six counted papers (150 marks each, 900 in total) are: General Essay; History, Culture and Geography; Indian Society, Constitution and Governance; Economy and Development; Science, Technology and Data Interpretation; and the Telangana Movement and State Formation.',
        'Telangana removed the interview for Group 1 in 2022, so the final rank is based on the mains marks.',
        'Mains can be written in English, Telugu or Urdu.',
      ] },
      { h: 'Eligibility', list: [
        'Any degree from a recognised university (some posts such as DSP have physical standards).',
        'Age usually 18 to 46 for most posts, with relaxations for SC, ST, BC, EWS, PwD and serving employees; DSP and some police posts have a lower upper limit.',
        'Register your One Time Registration (OTR) on tgpsc.gov.in before applying.',
      ] },
      { h: 'Preparation plan', list: [
        'Read the official syllabus on tgpsc.gov.in and keep it beside you. Every topic you study should map to a line in it.',
        'For Telangana-specific papers (movement, history, economy), use the Telugu Academy books and the Telangana Socio Economic Outlook published by the state planning department each year.',
        'Practise answer writing from the start: one or two 250-word answers every day, timed.',
        'Use previous Group 1 papers to see which topics repeat; prelims questions often come from current affairs of the last 12 months.',
      ] },
    ],
    faq: [
      ['Is there an interview?', 'Not since 2022. Selection is on mains marks, then certificate verification.'],
      ['Can I write mains in Telugu?', 'Yes, in English, Telugu or Urdu, but General English is a qualifying paper for everyone.'],
    ],
  },

  'job/tg-group2': {
    summary: 'TGPSC Group 2: posts such as Naib Tehsildar, Sub-Registrar and Municipal Commissioner, eligibility, the four-paper objective exam and how to prepare.',
    updated: '2026-11-29',
    sections: [
      { h: 'Posts', p: [
        'Group 2 fills executive and non-executive state posts including Municipal Commissioner Grade 3, Assistant Commercial Tax Officer, Naib Tehsildar, Sub-Registrar Grade 2, Assistant Labour Officer, Mandal Panchayat Officer, Prohibition and Excise Sub-Inspector, Assistant Development Officer and Assistant Section Officer in the Secretariat.',
      ] },
      { h: 'Exam pattern', list: [
        'One stage of written exams, all objective: four papers of 150 marks each (600 in total), 150 questions per paper, 2.5 hours each.',
        'Paper 1: General Studies and General Abilities. Paper 2: History, Polity and Society. Paper 3: Economy and Development. Paper 4: the Telangana Movement and State Formation.',
        'There is no interview since 2022; merit is on the written marks, followed by certificate verification.',
      ] },
      { h: 'Eligibility', list: [
        'Any degree. Some posts need a specific degree (for example law for some legal posts).',
        'Age usually 18 to 44 or 46, with the usual relaxations. Excise SI has physical standards.',
      ] },
      { h: 'How to prepare', list: [
        'Papers 3 and 4 are Telangana-heavy: study the state economy, budget, welfare schemes and the 1948 to 2014 movement in detail.',
        'Solve at least the last two Group 2 papers and the Group 1 prelims papers, which share much of the syllabus.',
        'Group 2, Group 3 and Group 1 prelims overlap heavily, so one preparation can cover all three.',
      ] },
    ],
  },

  'job/tg-group4': {
    summary: 'TGPSC Group 4: Junior Assistant, Junior Accountant, Typist and similar posts in Telangana departments, eligibility, the two-paper exam and preparation tips.',
    updated: '2026-11-29',
    sections: [
      { h: 'Posts and why it is popular', p: [
        'Group 4 recruits Junior Assistants, Junior Accountants, Junior Auditors, Typists, Steno-Typists and Ward Officers for Telangana government departments and municipalities. It needs only a degree and has a large number of posts (8,180 in the 2022 notification), so it gets the most applicants of any TGPSC exam.',
      ] },
      { h: 'Exam pattern', list: [
        'Two objective papers of 150 marks each, 2.5 hours each: Paper 1 General Knowledge and Paper 2 Secretarial Abilities.',
        'Secretarial Abilities tests mental ability (verbal and non-verbal), logical reasoning, comprehension, rearranging sentences and numerical and arithmetic skills.',
        'No interview. Typist and steno posts also need a typing or shorthand qualification.',
      ] },
      { h: 'Eligibility', list: [
        'Any degree (some posts need commerce or a typing certificate).',
        'Age usually 18 to 44 or 46 with relaxations.',
      ] },
      { h: 'How to prepare', list: [
        'Paper 2 is where marks are gained: practise reasoning and arithmetic daily with a timer.',
        'For Paper 1, focus on Telangana current affairs, schemes, history and geography, and basic Indian polity.',
        'Group 4 cut-offs are high because of competition, so accuracy matters more than attempting every question.',
      ] },
    ],
  },

  'job/ssc-gd': {
    summary: 'SSC GD Constable explained: posts in BSF, CRPF, CISF, ITBP, SSB and Assam Rifles, eligibility after 10th, the computer test, physical test and how to prepare.',
    updated: '2026-11-29',
    sections: [
      { h: 'Posts', p: [
        'SSC GD recruits Constables (General Duty) for the Central Armed Police Forces (BSF, CISF, CRPF, ITBP, SSB), Secretariat Security Force, Assam Rifles Riflemen and NCB Sepoys. It is one of the largest government recruitments for 10th pass candidates, with tens of thousands of posts most years. Pay is Level 3 (₹21,700 basic) plus allowances.',
      ] },
      { h: 'Eligibility', list: [
        '10th class pass.',
        'Age usually 18 to 23 years, with 5 extra years for SC/ST and 3 for OBC.',
        'Physical standards: height 170 cm for men and 157 cm for women in general, with lower limits for hill and tribal areas.',
      ] },
      { h: 'Selection process', list: [
        'Computer-based exam: 80 questions for 160 marks in 60 minutes, in four parts of 20 questions each: Reasoning, General Knowledge, Elementary Maths and English or Hindi. Each wrong answer costs 0.25 marks.',
        'The exam is available in English, Hindi and 13 regional languages including Telugu.',
        'Physical Efficiency Test: men run 5 km in 24 minutes; women run 1.6 km in 8.5 minutes. Then the Physical Standard Test (height, chest, weight).',
        'Detailed medical examination and document verification. NCC certificate holders get bonus marks.',
      ] },
      { h: 'How to prepare', list: [
        'Maths and reasoning are at Class 10 level: practise 30 to 40 questions a day.',
        'For GK, revise static GK (history, geography, polity, science) and 6 months of current affairs.',
        'Run 5 km three times a week from the day you apply: the running test eliminates many candidates.',
      ] },
    ],
    faq: [
      ['Can I write the exam in Telugu?', 'Yes. SSC GD is offered in Telugu and 12 other regional languages besides English and Hindi.'],
      ['Is there an interview?', 'No. Selection is on the computer test, physical tests and medical.'],
    ],
  },

  'job/ssc-cgl': {
    summary: 'SSC CGL explained: Inspector, Assistant Section Officer, Auditor and other graduate-level central posts, eligibility, the Tier 1 and Tier 2 pattern and a preparation plan.',
    updated: '2026-11-29',
    sections: [
      { h: 'Posts', p: [
        'The Combined Graduate Level exam fills Group B and C posts in central ministries and departments: Assistant Section Officer (CSS, MEA), Income Tax Inspector, Central Excise and GST Inspector, Preventive Officer, Examiner, Assistant Enforcement Officer, Sub-Inspector (CBI, NIA), Divisional Accountant, Junior Statistical Officer, Auditor, Accountant and Upper Division Clerk. Pay ranges from Level 4 to Level 7.',
      ] },
      { h: 'Exam pattern', list: [
        'Tier 1 (qualifying): 100 questions for 200 marks in 60 minutes, covering Reasoning, General Awareness, Quantitative Aptitude and English (25 each). Wrong answers lose 0.5 marks.',
        'Tier 2 (decides rank): Mathematical Abilities, Reasoning, English, General Awareness and Computer Knowledge, plus a Data Entry Speed Test. Junior Statistical Officer and Statistical Investigator candidates also write a Statistics paper.',
        'Some posts need physical standards or a medical test; there is no interview.',
      ] },
      { h: 'Eligibility', list: [
        'A degree in any subject (JSO needs maths or statistics in the degree).',
        'Age 18 to 27, 30 or 32 depending on the post, with SC/ST +5 and OBC +3 years.',
      ] },
      { h: 'How to prepare', list: [
        'Quantitative aptitude and English decide most ranks: practise daily and revise formulas weekly.',
        'Take full-length mock tests under 60 minutes and review every wrong answer.',
        'Choose your post preferences carefully in the form: you cannot change them after the result.',
      ] },
    ],
  },

  'job/rrb-ntpc': {
    summary: 'Railway NTPC explained: graduate and Inter-level posts like Station Master, Goods Train Manager and Clerk, eligibility, the CBT pattern and how to prepare.',
    updated: '2026-11-29',
    sections: [
      { h: 'Posts', p: [
        'Non-Technical Popular Categories (NTPC) recruitment has two levels. Graduate posts: Station Master, Goods Train Manager, Chief Commercial cum Ticket Supervisor, Junior Account Assistant cum Typist and Senior Clerk cum Typist. Undergraduate (12th pass) posts: Commercial cum Ticket Clerk, Accounts Clerk cum Typist, Junior Clerk cum Typist and Trains Clerk.',
      ] },
      { h: 'Eligibility', list: [
        'Graduate posts: any degree; upper age limit 33 to 36 depending on the notice (it was 36 in 2024).',
        'Undergraduate posts: 12th pass (50% marks for general candidates for some posts); upper age limit 30 to 33 depending on the notice.',
        'SC/ST get 5 extra years and OBC 3 years.',
      ] },
      { h: 'Selection process', list: [
        'CBT 1: 100 questions in 90 minutes: General Awareness 40, Mathematics 30, General Intelligence and Reasoning 30. One-third mark is deducted for each wrong answer. It is a screening test.',
        'CBT 2: 120 questions in 90 minutes on the same subjects, with level-specific difficulty. This decides merit.',
        'Then a typing skill test (clerk and typist posts) or a Computer Based Aptitude Test (Station Master and Traffic Assistant), followed by document verification and medical examination.',
      ] },
      { h: 'How to prepare', list: [
        'General Awareness carries the most marks: read static GK, science up to Class 10 and current affairs.',
        'RRB exams are in many languages including Telugu, and questions repeat patterns: solve previous NTPC papers.',
        'If you want Station Master, prepare for the aptitude test, which has its own qualifying marks.',
      ] },
    ],
  },

  'job/rrb-d': {
    summary: 'Railway Group D (Level 1) explained: Track Maintainer, Helper and Assistant posts for 10th or ITI candidates, the CBT, physical test and preparation tips.',
    updated: '2026-11-29',
    sections: [
      { h: 'Posts', p: [
        'Level 1 posts in Indian Railways include Track Maintainer Grade 4, Assistant (Bridge, Signal and Telecom, Track Machine, Workshop), Pointsman and Helper in electrical, mechanical and engineering departments. Starting pay is ₹18,000 basic (Level 1) plus allowances, and these are permanent central government jobs.',
      ] },
      { h: 'Eligibility', list: [
        '10th pass, or ITI, or National Apprenticeship Certificate, as stated in the notification.',
        'Age 18 to 33 or 36 depending on the notice, with relaxations for SC, ST, OBC and ex-servicemen.',
      ] },
      { h: 'Selection process', list: [
        'Computer-based test: 100 questions in 90 minutes: Mathematics 25, General Intelligence and Reasoning 30, General Science 25, General Awareness 20. One-third mark is deducted for each wrong answer.',
        'Physical Efficiency Test: men lift and carry 35 kg for 100 metres in 2 minutes and run 1,000 metres in 4 minutes 15 seconds; women carry 20 kg for 100 metres in 2 minutes and run 1,000 metres in 5 minutes 40 seconds.',
        'Document verification and medical examination.',
      ] },
      { h: 'How to prepare', list: [
        'General Science is from Class 10 physics, chemistry and biology: revise NCERT or state board textbooks.',
        'Practise the 1,000-metre run and the weight carry well before the exam result.',
        'Apply to the RRB of your own region (Secunderabad for Telangana and most of AP) so you get postings closer to home.',
      ] },
    ],
  },

  'job/gds': {
    summary: 'India Post Gramin Dak Sevak (GDS) explained: BPM, ABPM and Dak Sevak posts, the 10th-marks merit system with no exam, eligibility, pay and how to apply.',
    updated: '2026-11-29',
    sections: [
      { h: 'Why GDS is different', p: [
        'Gramin Dak Sevak posts are filled without any written exam. India Post publishes state-wise merit lists based only on Class 10 marks, so a good 10th percentage is the main thing that matters. Recruitment usually happens once or twice a year, with thousands of posts in Telangana and Andhra Pradesh.',
      ] },
      { h: 'Posts and pay', list: [
        'Branch Postmaster (BPM): runs a village branch post office. Time Related Continuity Allowance (TRCA) about ₹12,000 to ₹29,380 a month.',
        'Assistant Branch Postmaster (ABPM) and Dak Sevak: deliver mail and help in the office. TRCA about ₹10,000 to ₹24,470 a month.',
      ] },
      { h: 'Eligibility', list: [
        '10th pass with Mathematics and English, and you must have studied the local language (Telugu for TG and AP circles) up to at least 10th.',
        'Age 18 to 40, with relaxations for SC, ST, OBC and PwD.',
        'Basic computer knowledge and the ability to ride a cycle. The BPM must arrange a place for the branch office after selection.',
      ] },
      { h: 'How selection works', list: [
        'Apply online at indiapostgdsonline.gov.in and choose up to many post offices in order of preference.',
        'A computer-generated merit list is made from 10th marks (converted to percentage); ties go to the older candidate.',
        'Selected candidates go to the divisional office for document verification with original certificates, then a short training.',
      ] },
    ],
    faq: [
      ['Is there an exam for GDS?', 'No. Merit is only on your 10th class marks.'],
      ['Can I apply for posts in many villages?', 'Yes, you can give preferences for many branch offices in your circle; you will be selected for at most one.'],
    ],
  },

  'job/tg-dsc': {
    summary: 'Telangana DSC (teacher recruitment) explained: SGT, School Assistant and Language Pandit posts, the TET requirement, exam pattern, weightage and how to prepare.',
    updated: '2026-11-29',
    sections: [
      { h: 'Posts', p: [
        'The District Selection Committee (DSC) recruitment fills teacher posts in Telangana government and local body schools: Secondary Grade Teacher (SGT, Classes 1 to 5), School Assistant (subject teachers for Classes 6 to 10), Language Pandit, Physical Education Teacher and special education teachers. The 2024 DSC had about 11,000 posts.',
      ] },
      { h: 'Eligibility', list: [
        'SGT: Intermediate with D.El.Ed (2-year diploma in elementary education).',
        'School Assistant: degree with the relevant subject and B.Ed.',
        'You must have qualified TG TET (Paper 1 for SGT, Paper 2 for School Assistant).',
        'Age usually 18 to 46, with relaxations.',
      ] },
      { h: 'Exam and weightage', list: [
        'One computer-based Teacher Recruitment Test with objective questions on general knowledge and current affairs, child development and pedagogy, the content of the subject you will teach, and teaching methods.',
        'Final merit counts the DSC written score for 80% and your TET score for 20%.',
        'Selection is district-wise, with local cadre rules, then certificate verification and counselling for school allotment.',
      ] },
      { h: 'How to prepare', list: [
        'Improve your TET score if you can: it carries 20% of the final merit.',
        'Study the Telangana state board textbooks of the classes you will teach; content questions come from them.',
        'Practise pedagogy questions from past DSC and TET papers, which repeat concepts.',
      ] },
    ],
  },
};
