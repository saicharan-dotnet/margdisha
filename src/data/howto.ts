import type { Article } from './articles/types';

/**
 * How-to articles that are not about one exam or job: margdisha.com/guide/<slug>.
 * Each is an original long-form guide written by the MargDisha team, indexed and in the sitemap.
 * Keep facts general enough to stay true across notifications, and point readers to the official notice.
 */
export interface HowTo extends Article {
  slug: string;
  title: string;
  /** Short label for lists. */
  short: string;
}

export const HOWTOS: HowTo[] = [
  {
    slug: 'read-job-notification',
    title: 'How to read a government job notification, section by section',
    short: 'How to read a job notification',
    summary: 'A government job notification can run to 40 pages. This guide explains every part of it in plain words, which lines decide whether you can apply, and a 10-minute checklist to use before you pay the fee.',
    updated: '2027-01-01',
    sections: [
      { h: 'Why the notification matters more than any news post', p: [
        'Every recruitment by TGPSC, APPSC, SSC, RRB, IBPS, police boards or a PSU is governed by one document: the official notification (also called the advertisement or the information bulletin). News sites, coaching channels and even our own alerts are summaries. If a summary and the notification disagree, the notification wins, and so does any corrigendum (correction) published after it.',
        'Most candidates read only the post name, the number of vacancies and the last date. Most rejections happen because of something in the other 35 pages: an age cut-off date, a qualification that must be complete by a certain day, a certificate in a particular format, or a photo rule. Reading the notification once, properly, takes about 30 minutes and can save a whole year.',
      ] },
      { h: 'The parts of a notification, in the order they usually appear', list: [
        'Notification number and date (for example "Notification No. 08/2026"). Note it down; you will need it in the application form, on the hall ticket and when you search for updates.',
        'Important dates: start of online application, last date for the application, last date for the fee, the correction (edit) window and the tentative exam month. The last date for paying the fee is sometimes a day or two after the application last date, and sometimes the same day at a fixed time such as 5 PM or 11:59 PM.',
        'Vacancy table: posts split by department, zone or district, and by category (OC, BC-A to BC-E, SC, ST, EWS, women, PwBD, ex-servicemen, sports). In AP and Telangana, local and non-local reservation by zone or district is shown here too.',
        'Pay scale: the level or scale of pay, not the take-home salary. Allowances (DA, HRA) are added on top.',
        'Eligibility: nationality, age limit with the exact date on which age is counted, age relaxations, educational qualification and the date by which it must be complete, physical standards for police and forest posts, and any experience needed.',
        'Application fee and exemptions: who pays what, and who is exempted (often SC, ST, PwBD, ex-servicemen and, in some state notifications, unemployed candidates of the state).',
        'Scheme of examination: stages (prelims, mains, skill test, physical test, interview), the number of questions, marks, time, negative marking and the qualifying marks in each stage.',
        'Syllabus: usually as an annexure at the end. Print this part; it is your study plan.',
        'How to apply: the website, one-time registration (OTR/OTPR) if needed, photo and signature sizes, and what to upload.',
        'Certificates to be produced at verification: the list and the format (state or central format, date of issue).',
        'General instructions and disqualifications: rules on multiple applications, wrong information, mobile phones in the exam hall and so on.',
      ] },
      { h: 'The five lines that decide whether you can apply', p: [
        'Look for these five lines first, before you read anything else. If any one of them rules you out, you have saved yourself the fee.',
      ], list: [
        'The age cut-off date. "21 to 30 years as on 01-07-2026" means your age is counted on 1 July 2026, not on the day you apply. Work it out from your date of birth in your SSC (Class 10) certificate.',
        'The age relaxation table. Reserved categories, ex-servicemen, in-service government employees and PwBD candidates usually get extra years, but the relaxations do not always add up together. Read the footnote under the table.',
        'The qualification date. Many notifications say the qualification must be held "on or before the last date of the application". A final-year student may or may not be allowed; the notification says which.',
        'The exact qualification wording. "Degree in any discipline", "Degree with Mathematics as one subject" and "B.Tech in Civil Engineering" are very different. Equivalent qualifications are accepted only if the notification says so.',
        'Local and non-local rules (for AP and Telangana state posts). Whether you count as a local candidate for a district or zone depends on where you studied, usually shown by your study certificates. Check the definition in the notification and in the G.O. it refers to.',
      ] },
      { h: 'Reading the vacancy table without confusion', p: [
        'A vacancy table can look like a wall of numbers. Read it one row at a time: find your post, then your zone or district, then your category column, then the women column if you are a woman candidate. The total at the top is not the number you are competing for; the cell for your category is.',
        'Some rows show "CF" (carried forward) vacancies. These are reserved posts that were not filled in an earlier recruitment and are added again. "Backlog" posts are only for the category shown. If the table shows horizontal reservation (women, PwBD, sports), those posts are counted inside the vertical categories, not added on top.',
        'Vacancies in a notification are often "tentative". They can go up or down before the final selection, and the notification will usually say so.',
      ] },
      { h: 'Understanding the scheme of examination', p: [
        'The scheme tells you how selection really works, so it should shape how you prepare. Note four things for every stage: is it qualifying only or counted for the merit list, how many marks it carries, whether there is negative marking (and how much), and what the minimum qualifying mark is for your category.',
        'A qualifying stage (for example a typing test, a physical test or a language paper) only needs to be passed; your marks there do not change your rank. A merit stage is where the competition is. Candidates often spend weeks on a qualifying paper and too little time on the paper that decides the rank.',
      ] },
      { h: 'After you apply: what to keep', list: [
        'A PDF or printout of the filled application, and the fee receipt with its transaction number.',
        'Your registration number and password, written in a safe place.',
        'A copy of the notification itself. Official websites sometimes move or remove old files, and you may need it for verification months later.',
        'The same photo you uploaded. Some exams ask you to bring a copy to the exam hall or to verification.',
      ] },
      { h: 'A 10-minute checklist before you pay the fee', list: [
        'I have read the notification number and the last date for both the application and the fee.',
        'My age on the cut-off date is inside the limit, including any relaxation I actually qualify for.',
        'My qualification matches the exact wording, and will be complete by the date asked.',
        'I have every certificate the notification lists, in the right format and with a valid date, or I know how to get it in time.',
        'I know which stage decides the merit list and whether there is negative marking.',
        'My photo and signature meet the size and background rules written in the notification.',
        'I am applying on the official website named in the notification, not through a link someone forwarded.',
      ] },
    ],
    faq: [
      ['Where do I find the real notification?', 'Only on the recruiting body\'s own website (for example tgpsc.gov.in, psc.ap.gov.in, ssc.gov.in or the regional RRB website). Every MargDisha alert links to it. A PDF shared on WhatsApp or Telegram can be old, edited or fake, so always open it from the official site.'],
      ['What is a corrigendum?', 'A correction to the notification: changed dates, added posts, a new rule or a fixed mistake. It has the same force as the notification. After you apply, check the official website every week or two until the exam for corrigenda and for the hall ticket.'],
      ['The notification says "tentative". Will the exam date change?', 'It can. Tentative dates and vacancies are plans. The final dates come with the hall ticket or a separate press note, so keep your preparation going rather than waiting for a fixed date.'],
    ],
  },

  {
    slug: 'negative-marking',
    title: 'Negative marking explained: when guessing helps and when it hurts',
    short: 'Negative marking and guessing',
    summary: 'A simple explanation of negative marking in SSC, RRB, banking and state exams, with the arithmetic that shows when an educated guess adds marks, when a blind guess costs marks, and how to decide in the exam hall.',
    updated: '2027-01-01',
    sections: [
      { h: 'What negative marking means', p: [
        'In most recruitment exams in India, each wrong answer takes away a part of a mark. The fraction is written in the scheme of examination in the notification. Common values are one-quarter (0.25 of the marks for that question), one-third, and in some exams a fixed figure such as 0.5 marks for a 2-mark question. A question you leave blank gets zero: no gain, no loss.',
        'The fraction is chosen so that blind guessing, on average, gains nothing. But almost no one guesses blindly. Once you can rule out one or two options, the arithmetic changes in your favour, and that is what this guide is about.',
      ] },
      { h: 'The arithmetic, with four options per question', p: [
        'Suppose each question carries 1 mark and has four options. If you pick at random, you have a 1 in 4 chance of being right.',
      ], list: [
        'With a one-quarter negative mark: on average you gain 0.25 × 1 and lose 0.75 × 0.25 = 0.19, so a random guess is worth about +0.06 marks. Slightly positive, but close to zero.',
        'With a one-third negative mark: you gain 0.25 and lose 0.75 × 0.33 = 0.25. A random guess is worth exactly zero on average, so it only adds risk.',
        'If you can rule out one wrong option, your chance becomes 1 in 3. With a one-quarter penalty that guess is worth 0.33 − 0.67 × 0.25 = about +0.17 marks. With a one-third penalty it is worth about +0.11.',
        'If you can rule out two options, it becomes a 50-50 choice. With a one-quarter penalty the guess is worth 0.5 − 0.5 × 0.25 = +0.375 marks; with one-third, about +0.33.',
      ] },
      { h: 'What this means in the exam hall', list: [
        'Never guess blindly on a paper with a one-third penalty. On a one-quarter paper, a blind guess barely helps, and only over many questions.',
        'If you can confidently rule out even one option, attempting the question is worth it on average under both common penalties.',
        'If you can rule out two options, attempt it. This is where most "extra" marks come from for well-prepared candidates.',
        'If there is no negative marking (some state entrance exams and a few recruitment papers), answer every single question, even if you have to guess in the last minute.',
        'Some exams mark a question as wrong if you shade more than one bubble or leave a bubble half-filled. That also attracts the penalty, so shade carefully.',
      ] },
      { h: 'Why "accuracy" matters more than "attempts"', p: [
        'Coaching videos often talk about "good attempts". The number of questions you attempt matters less than how many of them you get right. Take 100 questions with one-quarter negative marking. A candidate who attempts 80 with 90% accuracy gets 72 right and 8 wrong: 72 − 2 = 70 marks. A candidate who attempts 95 with 70% accuracy gets about 66 right and 29 wrong: 66 − 7.25 = about 59 marks. The first candidate attempted fewer questions and scored 11 marks more.',
        'So in practice tests, record your accuracy, not just your score. If your accuracy in a section is below about 70%, slow down in that section and attempt only what you can narrow down.',
      ] },
      { h: 'A simple three-round method', list: [
        'Round one: go through the paper and answer every question you are sure of. Do not stop on any question for more than a minute.',
        'Round two: come back to questions where you could rule out one or two options. Work them out and answer.',
        'Round three: look at what is left. On a paper with a one-third penalty, leave the true blind guesses blank. With a one-quarter penalty, leave them unless you have a real hunch.',
        'Keep the last 5 minutes to check the answer sheet (OMR) or the "review" list in a computer test, and make sure you have not marked answers against the wrong question numbers.',
      ] },
      { h: 'Check your own exam\'s rules', p: [
        'Penalties differ from exam to exam and can change between notifications. Some exams have negative marking in one paper and not in another, some deduct marks for unanswered questions in particular sections, and in some the penalty applies only to certain question types. Read the "Scheme of examination" in the current notification before you decide your strategy, and practise with the same rule in your mock tests.',
      ] },
    ],
    faq: [
      ['Is it better to leave a question blank or guess?', 'If you can rule out at least one option, guessing is better on average with the common one-quarter and one-third penalties. If you cannot rule out anything, leave it blank when the penalty is one-third, and it makes almost no difference when it is one-quarter.'],
      ['Does negative marking apply to qualifying papers too?', 'Often yes. A qualifying paper may still have negative marking, which can push you below the pass mark. Read the scheme for each paper.'],
      ['How do I calculate my score after the answer key comes out?', 'Count right answers and wrong answers separately. Score = (right × marks per question) − (wrong × penalty). Blank questions count zero. Our TG Police Constable guide has a calculator that does this for you.'],
    ],
  },

  {
    slug: 'certificates-ap-telangana',
    title: 'Certificates you need for AP and Telangana job applications, and how to get them in time',
    short: 'Certificates for AP and TG jobs',
    summary: 'Which certificates state and central job applications ask for (caste, income, EWS, non-creamy layer, study and residence), which ones have expiry dates, where to apply in Telangana and Andhra Pradesh, and the common mistakes that cause rejection at verification.',
    updated: '2027-01-01',
    sections: [
      { h: 'Why certificates decide so many selections', p: [
        'Many candidates clear the written exam and then lose the job at certificate verification. The usual reasons are simple: a certificate in the wrong format, a certificate issued after the date the notification asked for, a name spelt differently from the SSC certificate, or a category claimed without the right document. None of these is about merit, and all of them can be avoided by preparing documents early.',
        'Start collecting certificates the day a notification comes out, or better, before it. Government offices and MeeSeva centres get busy right before every major last date.',
      ] },
      { h: 'Certificates almost every application needs', list: [
        'Date of birth proof: normally your SSC (Class 10) marks memo or certificate. The date on it is the date used to count your age.',
        'Educational certificates: marks memos and provisional or original degree certificates for every qualification the post asks for. If the result of your final semester is out but the degree certificate is not, keep the provisional certificate and the consolidated marks memo.',
        'Study certificates: for AP and Telangana state posts, these prove where you studied and are used to decide your local district or zone. Get them from each school you studied in; the notification tells you which classes count.',
        'Community (caste) certificate, if you apply under a reserved category.',
        'Identity proof: Aadhaar, and sometimes a second photo ID for the exam hall.',
      ] },
      { h: 'Certificates that change with your income or have a date', p: [
        'These are the ones that cause most problems, because an old copy may not be accepted.',
      ], list: [
        'EWS certificate (Economically Weaker Section): for candidates not covered by SC, ST or OBC/BC reservation, whose family income is below the limit in the rules. It is usually issued for one financial year, based on the previous year\'s income. The notification says which financial year\'s certificate is needed.',
        'OBC non-creamy layer certificate for central jobs (SSC, RRB, banks, UPSC, PSUs): this must be in the central government format. A state BC certificate alone is not the same thing. It also depends on family income and has a validity period.',
        'BC certificate for state jobs: for TGPSC, APPSC and other state recruitments, the state BC certificate with the correct group (BC-A, BC-B, BC-C, BC-D or BC-E) is needed, and for most groups the candidate must not be in the creamy layer for the state\'s rules.',
        'Income certificate: needed for fee exemptions, some scholarships and EWS or non-creamy layer claims.',
        'Disability certificate (PwBD): from the authority named in the rules, now generally the UDID card or certificate, with the percentage of disability shown.',
      ] },
      { h: 'Where to apply in Telangana', list: [
        'Caste, income, residence and EWS certificates are applied for through MeeSeva centres or the MeeSeva online portal, and are issued by the Tahsildar (MRO) office of your mandal after verification.',
        'Keep your Aadhaar, ration card, your parents\' details and any old certificates ready. Verification can include a field enquiry, so apply well before the last date.',
        'Study certificates come from your schools. If a school has closed, the Mandal Educational Officer (MEO) office can usually help.',
      ] },
      { h: 'Where to apply in Andhra Pradesh', list: [
        'Caste, income, residence and EWS certificates can be applied for through your village or ward secretariat, or through MeeSeva centres, and are issued by the Tahsildar after verification.',
        'Integrated community and nativity certificates are common in AP; check the exact certificate name the notification asks for.',
        'As in Telangana, study certificates come from the schools where you studied.',
      ] },
      { h: 'The most common mistakes at verification', list: [
        'Name mismatch: your name, your father\'s name or your date of birth written differently on different certificates. Fix spellings before applying, using the SSC certificate as the base.',
        'Wrong format: submitting a state BC certificate for a central OBC post, or an old EWS certificate for the wrong financial year.',
        'Wrong date of issue: some notifications ask for certificates issued on or after a certain date, or valid on the last date of application.',
        'Claiming a category in the online form without having the certificate. If you cannot prove it, you can lose the post even if your marks are enough for the general list in some cases.',
        'Forgetting originals: verification means originals plus self-attested copies, usually two sets. Carry both.',
      ] },
      { h: 'A folder that saves you every year', p: [
        'Keep one physical file and one folder on your phone or email with clear scans (PDF, readable, not blurred) of every certificate: SSC, Intermediate, degree, marks memos, study certificates, caste, the latest income and EWS or non-creamy layer certificates, Aadhaar, and a recent passport photo on a plain light background. Name each scan clearly, for example "SSC-certificate.pdf". When a notification comes out, you will only need to renew the date-bound certificates.',
      ] },
    ],
    faq: [
      ['Is a state BC certificate accepted for central government jobs?', 'For central jobs the OBC non-creamy layer certificate must be in the central government format, and your caste must be in the central OBC list for your state. Check the format given in the notification; the state BC certificate alone is usually not enough.'],
      ['How long is an EWS certificate valid?', 'Generally for one financial year, based on the previous year\'s income. The notification says which year\'s certificate it needs, so read that line before you apply for a new one.'],
      ['My school has closed. How do I get a study certificate?', 'Ask the Mandal Educational Officer (MEO) or the District Educational Officer (DEO) office. They hold records of recognised schools and can guide you.'],
    ],
  },

  {
    slug: 'fake-job-scams',
    title: 'How to spot fake government job notices and job scams',
    short: 'Spot fake job notices and scams',
    summary: 'Fake recruitment notices, "confirmed job for a fee" offers and cloned websites cheat thousands of job seekers every year. Learn the warning signs, how to check a notice in two minutes, and what to do if you have already paid.',
    updated: '2027-01-01',
    sections: [
      { h: 'How the scams usually work', p: [
        'Job scams follow a few patterns. A fake notification is made to look like a real one, with a government emblem, a notification number and a long list of posts, and shared on WhatsApp, Telegram and Facebook. It points to a website that looks official but is not. Candidates pay an "application fee" that goes to the fraudsters, and nothing else ever happens.',
        'Another pattern is the "backdoor" offer: someone claims to know an officer and promises a confirmed government job, a railway job or a bank job for a large payment. A third is the fake private or overseas offer letter, which asks for a "security deposit", "training fee" or "visa processing fee" before joining.',
      ] },
      { h: 'Warning signs of a fake notice', list: [
        'The website address is not the department\'s real one. Real Indian government websites mostly end in .gov.in or .nic.in. A name like "railway-recruitment-2027.in" or a free blog address is a red flag.',
        'The notice is only on social media or in forwarded PDFs, and you cannot find it on the recruiting body\'s own website.',
        'Very large numbers of posts with no selection process, or "selection without exam", "direct joining" or "interview only" for posts that always have an exam.',
        'Payment to a personal bank account, a UPI ID of a person, or through a payment link in a chat. Official fees are paid on the official portal through its payment gateway.',
        'Pressure to act quickly: "only 2 seats left", "pay today or lose the post".',
        'Spelling mistakes, odd logos, a contact number that is a personal mobile, or a Gmail or Yahoo email address for a "government" department.',
      ] },
      { h: 'Check any notice in two minutes', list: [
        'Type the recruiting body\'s website yourself (for example ssc.gov.in or tgpsc.gov.in) instead of clicking a forwarded link, and look for the notice under "Notifications", "Recruitment" or "What\'s new".',
        'Match the notification number and date. A fake notice often reuses a real number with changed details.',
        'For central government news, the Press Information Bureau\'s fact check (PIB Fact Check) regularly flags fake recruitment notices.',
        'For railway jobs, remember that RRB recruitments are announced through the official RRB websites and the Employment News. RRBs do not recruit through agents.',
        'Check MargDisha too: our job alerts and the "Latest from official websites" section only link to notices found on official websites.',
      ] },
      { h: 'Rules that never change', list: [
        'No genuine government recruitment guarantees a job for money. Selection is through the published process.',
        'Nobody needs your OTP, your UPI PIN or your bank password to register you for an exam.',
        'An appointment order for a government job comes after the published selection process and document verification, not through a WhatsApp message.',
        'A real private employer does not ask you to pay to be hired. Training fees, deposits and "uniform charges" before joining are warning signs.',
      ] },
      { h: 'If you have already paid or shared details', list: [
        'Call the national cyber crime helpline 1930 as soon as possible. Quick reporting gives the best chance of the bank freezing the money.',
        'File a complaint on the National Cyber Crime Reporting Portal (cybercrime.gov.in) with screenshots of chats, the website, payment receipts and phone numbers.',
        'Inform your bank and ask them to block further debits if you shared card or account details. Change any passwords you gave out.',
        'Warn others: tell the group where the notice was shared, so fewer people fall for it.',
      ] },
    ],
    faq: [
      ['Is a Telegram channel that posts job notices fake?', 'Not always. Many channels, including ours at t.me/margdisha, share genuine notices. The test is whether the notice links to the official website and whether you apply only there. Never pay anyone in a channel to "apply for you".'],
      ['I got an offer letter by email without any interview. Is it real?', 'Very unlikely. Genuine employers interview or test candidates first. Look up the company\'s official website and careers page, and never pay a deposit to join.'],
      ['Where do I check whether a government website is real?', 'Most central and state government sites end in .gov.in or .nic.in. You can also reach them through the National Portal of India (india.gov.in) or the state portal instead of through search ads.'],
    ],
  },

  {
    slug: 'photo-signature-upload',
    title: 'Photo, signature and document upload: how to avoid rejection in online applications',
    short: 'Photo and signature upload tips',
    summary: 'Step-by-step help with the part of the online application that trips up the most candidates: taking a photo that meets the rules, scanning a clear signature, resizing files to the KB limit, and checking everything before final submission.',
    updated: '2027-01-01',
    sections: [
      { h: 'Why uploads get rejected', p: [
        'Every year, some applications are rejected or candidates are stopped at the exam hall because of the photo or signature. The photo was too dark, had a cap or dark glasses, did not match the candidate\'s face, was a selfie with a busy background, or was an old photo when the notification asked for a recent one. The signature was in capital letters, was too faint, or was signed on a phone screen. All of these are easy to avoid.',
        'The exact rules (file type, size in KB, pixel dimensions, background colour) are written in each notification, usually under "How to apply" or in an annexure. They are not the same for every exam, so read them for the exam you are applying to.',
      ] },
      { h: 'Taking the photo', list: [
        'Use a plain white or light background, with no patterns, no other person and no shadow behind you.',
        'Face the camera straight, with both ears and your full face visible, eyes open and a neutral expression. No cap, no dark glasses. Religious headwear is usually allowed if the face is fully visible.',
        'Use daylight from a window in front of you, not behind you. Avoid the phone flash, which makes the face shiny.',
        'Keep the photo recent. Many notifications ask for a photo taken within the last few months, and some ask for the date of taking the photo and your name to be printed on it.',
        'Crop so your head and shoulders fill most of the frame. Do not use beauty filters or editing apps that change your face.',
        'Use the same photo everywhere for one exam. If you bring a printed photo to the exam or to verification, it should be a copy of the one you uploaded.',
      ] },
      { h: 'Scanning the signature', list: [
        'Sign on plain white paper with a black or dark blue pen, in your normal running signature. Do not sign in capital letters unless that is how you always sign; many notifications reject capital-letter signatures.',
        'Sign a little larger than usual and take the photo or scan straight from above in good light, so there are no shadows.',
        'Crop tightly around the signature so there is little empty space.',
        'Some applications also ask for a left thumb impression and a handwritten declaration. Use the same care: dark ink, plain paper, sharp image.',
      ] },
      { h: 'Resizing to the required KB and pixel size', p: [
        'Online forms often accept only JPG or JPEG files inside a small size range, for example a photo between 20 and 50 KB and a signature between 10 and 20 KB. The numbers vary; use the ones in your notification.',
      ], list: [
        'On a phone, free photo editor apps let you crop and then "resize" or "compress" to a target size. Choose JPG output.',
        'On a computer, the built-in Paint (Windows) or Preview (Mac) can resize by pixels; save as JPG and check the file size in the file properties.',
        'If the file is too large, reduce the pixel dimensions a little or lower the quality setting slightly. If it is too small, increase the dimensions. Do not stretch the photo out of shape.',
        'Check the final file by opening it. It should still be sharp and the face clearly recognisable.',
      ] },
      { h: 'Uploading certificates as PDFs', list: [
        'Scan each document flat, in good light, so every word and seal is readable. Crooked, cut-off or dark scans can be treated as not uploaded.',
        'If the form gives a size limit for PDFs, use a PDF compressor, but open the result to make sure it is still readable.',
        'Upload each document in the correct box. Uploading the wrong document (for example the marks memo where the caste certificate is asked for) can lead to rejection.',
      ] },
      { h: 'Before you press final submit', list: [
        'Use the preview page. Look at the uploaded photo and signature as the system shows them: are they the right way up, clear and in the right boxes?',
        'Check your name, father\'s name, date of birth, category and exam centre choices against your certificates. Many forms cannot be changed after the last date, or only in a short correction window.',
        'Download and keep the submitted application PDF and the fee receipt.',
      ] },
    ],
    faq: [
      ['Can I use a selfie as the application photo?', 'Only if it meets every rule: plain light background, face straight and fully visible, good light and no filter. A photo taken by someone else from about a metre away is usually much better than a selfie held at arm\'s length.'],
      ['The form says my file is too large, but it looks small. Why?', 'The form counts kilobytes (KB), not the size on the screen. Resize or compress the file and check its size in the file details, then try again.'],
      ['Some new exams take a live photo during the application. Do I still need a photo file?', 'Some portals capture a live photo with your camera and may still ask for an uploaded photo. Follow the notification. For live capture, sit in front of a plain wall in good light.'],
    ],
  },

  {
    slug: 'previous-papers',
    title: 'How to use previous question papers the right way',
    short: 'Using previous question papers',
    summary: 'Previous papers are the most useful free resource for any government exam, but most candidates use them only as practice tests. Here is a method to use them to find what the exam really asks, plan your syllabus and test yourself properly.',
    updated: '2027-01-01',
    sections: [
      { h: 'Why previous papers come first', p: [
        'The syllabus tells you what can be asked. Previous papers tell you what is actually asked, how deep the questions go and which parts of the syllabus carry the most marks. For exams conducted by the same body year after year (TGPSC and APPSC groups, SSC, RRB, IBPS, police boards, DSC and TET), the style stays similar even when the questions change.',
        'Many recruiting bodies publish their question papers and final keys on their official websites after each exam. Download them from there; copies on random sites are sometimes incomplete or have wrong answers.',
      ] },
      { h: 'Step 1: Read, do not solve, the last 3 to 5 papers', p: [
        'Before you start studying, spend a day just reading the last three to five papers of your exam, with the key. Do not try to answer them. Your aim is to understand the exam, not to test yourself yet.',
      ], list: [
        'For each question, write which syllabus topic it comes from.',
        'Count how many questions came from each topic in each paper.',
        'Note the level: is it a direct fact, a concept, a calculation, or a statement-based question ("Which of the statements above is correct?").',
      ] },
      { h: 'Step 2: Make a topic table', p: [
        'Put your counts in a simple table: topics in rows, years in columns. Within an hour you will see patterns. For example, in many state group exams, questions on the state\'s history, movements and government schemes appear every year, and in SSC and RRB papers, arithmetic topics like percentages, ratio and time-and-work come up again and again.',
        'Mark the topics that appear in every paper as "must do", the ones that appear in some papers as "should do", and the rare ones as "if time". This is your study order. It is far better than starting from page one of a big book.',
      ] },
      { h: 'Step 3: Study by topic, then solve that topic\'s old questions', p: [
        'When you finish a topic, go back to the old papers and solve every question from that topic. This tells you immediately whether your study was deep enough. If you get old questions wrong, study the topic again before moving on.',
        'Keep a notebook of every old question you got wrong, with the correct answer and one line on why. Revise this notebook every week. It becomes the most valuable notes you have.',
      ] },
      { h: 'Step 4: Use the latest papers as full mock tests', p: [
        'Keep the most recent one or two papers untouched until about a month before your exam. Then sit them as real tests: same time limit, same negative marking, no phone, an OMR sheet or a timer on screen. Score yourself honestly with the official key.',
        'After each test, spend more time analysing than you spent writing. Which questions did you get wrong because you did not know, and which because you were careless or ran out of time? Each kind needs a different fix: study for the first, slow down and check for the second, and a better order of attempting for the third.',
      ] },
      { h: 'Common mistakes with previous papers', list: [
        'Only solving papers and never studying the topics behind the mistakes.',
        'Memorising the answers of old questions. Questions are rarely repeated word for word; the concept is what repeats.',
        'Using papers from a different exam body and assuming the level is the same.',
        'Ignoring the official final key. Preliminary keys sometimes change after objections; use the final one.',
        'Skipping the analysis after a mock test.',
      ] },
    ],
    faq: [
      ['How many previous papers are enough?', 'Three to five recent papers of your own exam are enough to see the pattern. More papers help with practice, especially for arithmetic and reasoning, but the analysis of the first few matters most.'],
      ['The syllabus changed this year. Are old papers still useful?', 'Yes, for the parts that did not change, and for understanding the level and style. For the new parts, rely on the new syllabus and any model paper the recruiting body publishes.'],
      ['Where can I find official papers and keys?', 'On the recruiting body\'s website, usually under "Question papers", "Keys" or in the archive of past notifications. Our exam and job guides link to the official website for each exam.'],
    ],
  },

  {
    slug: 'study-plan-90-days',
    title: 'A 90-day study plan for government exams, even if you study or work full time',
    short: '90-day study plan',
    summary: 'A realistic 90-day plan for TGPSC and APPSC group exams, SSC, RRB, police and bank exams: how to split the days, how many hours you really need, what to do each week, and how to revise so that you remember it on exam day.',
    updated: '2027-01-01',
    sections: [
      { h: 'Who this plan is for', p: [
        'Most candidates for government jobs in Telangana and Andhra Pradesh are not full-time aspirants. They are final-year students, people working in private jobs, or parents managing a home. This plan assumes you have 2 to 3 hours on weekdays and 5 to 6 hours on weekends. If you have more time, you can move faster; the structure stays the same.',
        'Ninety days is enough to prepare seriously for a prelims or a single-stage exam if you follow the syllabus and previous papers closely. For a mains exam with descriptive papers, use this plan for the prelims and make a separate plan for writing practice.',
      ] },
      { h: 'Before day 1: one day of setting up', list: [
        'Download the official notification and print the syllabus and the scheme of examination.',
        'Download the last three to five question papers with keys from the official website, and make a topic table as explained in our guide on previous papers.',
        'Choose one standard book or one set of notes per subject. Changing books every week is one of the biggest time-wasters.',
        'Fix your study slots: for example 6:00 to 7:30 AM and 9:00 to 10:00 PM on weekdays. Put them in your phone calendar.',
      ] },
      { h: 'Days 1 to 60: learn every topic once', p: [
        'Split your "must do" and "should do" topics across eight weeks. Every week, aim to finish a fixed set of topics, and keep one day for revision.',
      ], list: [
        'Weekdays: one new topic a day from your main subjects, plus 30 minutes of daily practice in arithmetic or reasoning if your exam has them. Arithmetic needs daily practice more than long sessions.',
        'Weekends: longer topics (for example a period of history, or the Indian Constitution), plus solving all the old questions from the topics of the week.',
        'Sunday evening: 1 hour of revision of everything learnt in the week, and 20 minutes of current affairs notes for the week.',
        'Keep a one-page summary for each topic, with facts, dates, formulas and the questions you got wrong. You will revise from these pages, not from the books.',
      ] },
      { h: 'Days 61 to 80: revise and test', list: [
        'Revise from your one-page summaries, two to three subjects a day, so that you go through the full syllabus at least twice in these three weeks.',
        'Take a full mock test every third or fourth day under real conditions, with the official negative marking.',
        'Spend the day after each mock test on its analysis and on the weak topics it shows.',
        'Current affairs: revise the last 6 to 12 months, focusing on the state and central schemes, appointments, awards, sports and science topics that your exam asks about.',
      ] },
      { h: 'Days 81 to 90: light, steady and confident', list: [
        'No new topics. Revise your summaries and your "mistakes" notebook.',
        'One or two last mock tests at the same time of day as your exam, so your mind is used to that timing.',
        'Download the hall ticket as soon as it is released, read its instructions, and check the exam centre on a map. If possible, visit the centre a day early.',
        'Sleep at least 7 hours a night for the last week. A tired mind loses more marks to careless mistakes than an extra hour of study can gain.',
      ] },
      { h: 'How many hours do you really need?', p: [
        'At 2.5 hours on weekdays and 5 on weekends, you study about 22 hours a week, or close to 280 hours in 90 days. That is enough to cover the syllabus of most prelims once, revise twice and take 10 or more mock tests, if the hours are focused. Two focused hours with the phone in another room are worth more than five distracted ones.',
      ] },
      { h: 'If you fall behind', list: [
        'Do not try to "catch up" by studying all night. Move the least important topics ("if time") to the end or drop them.',
        'Protect the revision weeks. A topic studied once and never revised is mostly forgotten by exam day.',
        'If you miss several days, restart with the next week\'s plan, not from where you stopped. Finish the plan; cover the gap during revision.',
      ] },
    ],
    faq: [
      ['Can I prepare for two exams with one plan?', 'Yes, if their syllabi overlap a lot, for example TG Group 2 and Group 3, or SSC CGL and CHSL. Study the common topics once and add the extra topics of the second exam in your weekend slots.'],
      ['Do I need coaching?', 'Not necessarily. Many successful candidates study on their own with the official syllabus, previous papers, standard books and mock tests. Coaching can help with discipline and doubts, but it does not replace your own practice.'],
      ['How do I study current affairs without wasting time?', 'Fix 20 to 30 minutes a day. Read one reliable newspaper or a monthly compilation, and write short notes only on what your exam asks about, using the previous papers as a guide.'],
    ],
  },

  {
    slug: 'exam-day-checklist',
    title: 'Exam day checklist: what to carry, what to avoid and how to manage time',
    short: 'Exam day checklist',
    summary: 'A practical checklist for OMR and computer-based government exams: documents to carry, things that are not allowed, when to reach the centre, how to fill the OMR sheet correctly, and a time plan for the paper.',
    updated: '2027-01-01',
    sections: [
      { h: 'The day before', list: [
        'Download and print the hall ticket. Some exams ask for two copies, or a colour print. Read every instruction on it, including the reporting time and the gate closing time.',
        'Check the exam centre address on a map and plan how you will get there. If the centre is far, leave extra time for traffic and for finding the building.',
        'Keep your original photo ID ready. The hall ticket says which IDs are accepted, usually Aadhaar, voter ID, PAN card, driving licence or passport. The name must match the hall ticket.',
        'Keep two recent passport photos, the same as the one you uploaded, if the hall ticket asks for them.',
        'Keep the pens the exam allows (usually a black or blue ballpoint pen for OMR sheets) and a transparent water bottle if allowed.',
        'Stop studying new topics. Light revision and a full night\'s sleep help more.',
      ] },
      { h: 'Things that are usually not allowed', list: [
        'Mobile phones, smart watches, Bluetooth devices, calculators and any electronic gadget, even if switched off.',
        'Bags, books, papers and notes. Many centres do not have a safe place to keep them, so leave them at home or with someone outside.',
        'Metal items and jewellery in some exams, and shoes with thick soles in some police exams. The hall ticket lists these rules.',
        'Carrying any banned item can lead to disqualification even if you did not use it.',
      ] },
      { h: 'Reaching the centre', list: [
        'Reach well before the reporting time. Gates usually close at a fixed time before the exam starts and late candidates are not allowed in, whatever the reason.',
        'There will be frisking and identity checks. Some exams take your photo and thumb impression (biometric) at the gate.',
        'Find your room and seat number on the notice board and go straight there.',
      ] },
      { h: 'Filling the OMR sheet correctly', list: [
        'Fill your roll number, question booklet series or code, and other details exactly as instructed, and shade the matching bubbles. A wrong booklet code can make the whole sheet unreadable to the machine.',
        'Shade each bubble fully and darkly with the allowed pen. Do not tick, cross or half-fill.',
        'Do not make stray marks, use whitener or fold the sheet.',
        'Once shaded, an answer usually cannot be changed. Shade only when you are sure, or mark your answer in the question booklet first if rough work there is allowed, and transfer carefully.',
        'Every 20 or 25 questions, check that the question number on the sheet matches the one in the booklet. Skipping one row shifts every answer after it.',
      ] },
      { h: 'In a computer-based test (CBT)', list: [
        'Read the on-screen instructions in the first few minutes; you can usually switch the question language and see a question palette showing answered, not answered and marked-for-review questions.',
        'Use "Mark for review" for doubtful questions and come back to them. Check the exam\'s rule on whether a marked question with an answer selected is evaluated.',
        'Keep an eye on the timer on the screen. The test submits itself when time runs out.',
        'If the computer freezes, raise your hand and tell the invigilator at once. Your time and answers are normally saved.',
      ] },
      { h: 'A simple time plan for the paper', list: [
        'First minutes: fill in the details carefully, and look through the booklet for any missing or misprinted pages.',
        'Main part: answer in rounds. Questions you know first, then the ones where you can rule out options, then the rest. Do not get stuck on one question for more than a minute or two.',
        'Last 5 to 10 minutes: stop attempting new questions. Check the OMR details, the booklet code and that no answer has been shaded against the wrong number.',
        'Keep negative marking in mind. Our guide on negative marking explains when an educated guess is worth it.',
      ] },
      { h: 'After the exam', list: [
        'If candidates are allowed to take the question booklet or a carbon copy of the OMR, keep it safe to check your answers against the key.',
        'Watch the official website for the preliminary key and the window to raise objections, then for the final key and results.',
        'Note your expected score honestly and start preparing for the next stage without waiting for the result.',
      ] },
    ],
    faq: [
      ['What if my name on the ID and hall ticket are slightly different?', 'Carry an additional document that shows both versions if possible, and contact the recruiting body\'s help desk before the exam day. Read the hall ticket instructions on this.'],
      ['Can I carry a watch?', 'Many exams now ban all watches, including simple analog ones, and show the time in the hall or on screen. Follow your hall ticket; if in doubt, leave it at home.'],
      ['I reached after the gate closed. Will they let me in?', 'Usually not. Gate closing times are strictly followed in most recruitment exams, so plan to reach early.'],
    ],
  },
];

const BY_SLUG = new Map(HOWTOS.map((h) => [h.slug, h]));
export const howtoRoute = (h: HowTo) => 'guide/' + h.slug;
export const howtoFor = (route: string) => (route.startsWith('guide/') ? BY_SLUG.get(route.split('?')[0].slice('guide/'.length)) : undefined);
export function howtoMeta(h: HowTo): [string, string] {
  const d = h.summary.length > 160 ? h.summary.slice(0, 157).replace(/\s+\S*$/, '') + '…' : h.summary;
  return [`${h.title} | MargDisha`, d];
}
