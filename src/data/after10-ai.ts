/**
 * After 10th in the AI era: where each path after Class 10 leads, and how AI is changing the jobs at the end of it.
 * Shown at margdisha.com/after-10th. The AI outlook for each job follows the World Economic Forum
 * Future of Jobs Report 2025 (fastest growing and declining jobs); the new ITI trades are DGT "new age" courses.
 */

/** How AI touches a job: grows because of AI, changes (learn the tools), needs a person, or is shrinking. */
export type Outlook = 'rise' | 'change' | 'human' | 'shrink';

export interface Job {
  name: string;
  te: string;
  ai: Outlook;
}

export interface Lane {
  id: string;
  /** Short name on the map. */
  name: string;
  te: string;
  /** Colour of the lane on the map. */
  color: string;
  years: string;
  /** Entrance exam or how to join, with the guide page it links to (if any). */
  join: string;
  joinRoute?: string;
  /** Stations after the first course, in order (course, then next course or first job). */
  steps: string[];
  jobs: Job[];
  /** One plain sentence: what AI means for this path. */
  aiNote: string;
  /** Skills to add on this path so AI helps you instead of replacing you. */
  skills: string[];
  /** Pages on MargDisha for the next step. */
  links: [string, string][];
  /** Earn early? Years until a first job is possible. */
  firstJob: string;
}

export const OUTLOOK: Record<Outlook, { label: string; te: string; hint: string; icon: string }> = {
  rise: { label: 'Growing with AI', te: 'AI తో పెరుగుతోంది', hint: 'New jobs because of AI, data and new technology.', icon: '🚀' },
  change: { label: 'AI changes the work', te: 'AI పని తీరు మారుస్తోంది', hint: 'The job stays, but people who use AI tools will be picked first.', icon: '🔄' },
  human: { label: 'Needs a human', te: 'మనిషి తప్పనిసరి', hint: 'Hands-on, trust or care work. AI helps, but cannot do it alone.', icon: '🤝' },
  shrink: { label: 'Shrinking', te: 'తగ్గుతోంది', hint: 'Routine work that AI and software already do. Do not plan your life around it.', icon: '⚠️' },
};

export const LANES: Lane[] = [
  {
    id: 'mpc', name: 'Inter MPC', te: 'ఇంటర్ MPC', color: '#2f6fe4', years: '2 + 4 years', firstJob: 'about 6 years',
    join: 'Any 10th pass, then EAPCET or JEE Main after Inter', joinRoute: 'exam/ts-eapcet',
    steps: ['B.Tech CSE / AI & ML / Data Science / ECE', 'or B.Sc Maths, Statistics, Data Science'],
    jobs: [
      { name: 'AI / machine learning engineer', te: 'AI ఇంజనీర్', ai: 'rise' },
      { name: 'Data scientist / data analyst', te: 'డేటా సైంటిస్ట్', ai: 'rise' },
      { name: 'Cyber security analyst', te: 'సైబర్ సెక్యూరిటీ', ai: 'rise' },
      { name: 'Software developer', te: 'సాఫ్ట్‌వేర్ డెవలపర్', ai: 'change' },
      { name: 'Civil / mechanical / electrical engineer', te: 'కోర్ ఇంజనీర్', ai: 'change' },
      { name: 'Defence officer (NDA)', te: 'డిఫెన్స్ ఆఫీసర్', ai: 'human' },
    ],
    aiNote: 'The strongest path for AI jobs, but only if you build real projects. Simple coding is now done by AI, so companies want people who can design systems, work with data and check what AI writes.',
    skills: ['Maths and logic (AI runs on them)', 'Python and one real project on GitHub', 'Using AI coding tools and checking their mistakes', 'English to explain your work'],
    links: [['exam/ts-eapcet', 'TG EAPCET'], ['exam/ap-eapcet', 'AP EAPCET'], ['exam/jee-main', 'JEE Main'], ['job/upsc-nda', 'NDA']],
  },
  {
    id: 'rgukt', name: 'RGUKT IIIT (6 years)', te: 'RGUKT IIIT', color: '#6a4ee0', years: '6 years in one campus', firstJob: 'about 6 years',
    join: 'Admission on 10th marks (no entrance exam), AP and Basar campuses', joinRoute: 'exam/rgukt-ap',
    steps: ['2-year PUC (Inter) inside the IIIT', '4-year B.Tech (CSE, ECE, EEE, Mech, Civil, Chemical, MME)'],
    jobs: [
      { name: 'Software / AI engineer', te: 'సాఫ్ట్‌వేర్ / AI ఇంజనీర్', ai: 'rise' },
      { name: 'Electronics / chip design engineer', te: 'చిప్ డిజైన్ ఇంజనీర్', ai: 'rise' },
      { name: 'Core engineer, PSU via GATE', te: 'PSU ఇంజనీర్', ai: 'change' },
    ],
    aiNote: 'Same AI-era jobs as B.Tech, with no Inter coaching or EAPCET pressure and low fees. Seats go on 10th marks, so your SSC score decides it.',
    skills: ['Score high in 10th (that is the selection)', 'Start Python early in PUC', 'Hackathons and internships from 2nd year of B.Tech'],
    links: [['exam/rgukt-ap', 'RGUKT AP IIITs'], ['exam/rgukt-basar', 'RGUKT Basar'], ['exam/gate', 'GATE']],
  },
  {
    id: 'bipc', name: 'Inter BiPC', te: 'ఇంటర్ BiPC', color: '#14955b', years: '2 + 4 to 5.5 years', firstJob: 'about 6 to 7.5 years',
    join: 'Any 10th pass, then NEET or EAPCET (Agri & Pharmacy) after Inter', joinRoute: 'exam/neet',
    steps: ['MBBS / BDS / Nursing / B.Pharm', 'or B.Sc Agriculture, Biotechnology, Bioinformatics'],
    jobs: [
      { name: 'Doctor / dentist', te: 'డాక్టర్', ai: 'human' },
      { name: 'Staff nurse', te: 'నర్సు', ai: 'human' },
      { name: 'Agri-tech / drone farming officer', te: 'అగ్రి-టెక్', ai: 'rise' },
      { name: 'Bioinformatics / health data analyst', te: 'హెల్త్ డేటా', ai: 'rise' },
      { name: 'Pharmacist / lab technician', te: 'ఫార్మసిస్ట్', ai: 'change' },
    ],
    aiNote: 'AI reads scans and reports faster, but a doctor or nurse still examines, decides and cares for the patient. Nursing and care work are among the jobs growing most in numbers worldwide.',
    skills: ['Biology with understanding, not only memorising', 'Basic computer and data skills for hospital software', 'Communication with patients in Telugu and English'],
    links: [['exam/neet', 'NEET UG'], ['exam/ts-eapcet', 'TG EAPCET (BiPC)'], ['job/norcet', 'Nursing jobs (NORCET)']],
  },
  {
    id: 'mec', name: 'Inter MEC / CEC', te: 'ఇంటర్ MEC / CEC', color: '#d98a0b', years: '2 + 3 years', firstJob: 'about 5 years',
    join: 'Any 10th pass; CA Foundation or CUET after Inter', joinRoute: 'exam/cuet-ug',
    steps: ['B.Com / BBA / B.Com (Data Analytics or Fintech)', 'CA / CMA / CS alongside'],
    jobs: [
      { name: 'Fintech and financial analyst', te: 'ఫిన్‌టెక్ అనలిస్ట్', ai: 'rise' },
      { name: 'Chartered accountant (CA)', te: 'చార్టర్డ్ అకౌంటెంట్', ai: 'change' },
      { name: 'Bank PO / bank officer', te: 'బ్యాంక్ PO', ai: 'change' },
      { name: 'Data entry, cashier, billing clerk', te: 'డేటా ఎంట్రీ, క్యాషియర్', ai: 'shrink' },
    ],
    aiNote: 'Bookkeeping and typing work is being automated fast. The commerce student who can read data, use Excel and AI tools, and advise people on money will still be in demand.',
    skills: ['Excel and Power BI or Google Sheets', 'Tally plus AI tools for accounts', 'Talking to customers and explaining numbers'],
    links: [['exam/cuet-ug', 'CUET UG'], ['job/ibps-po', 'IBPS PO'], ['job/sbi-po', 'SBI PO']],
  },
  {
    id: 'hec', name: 'Inter HEC / Arts', te: 'ఇంటర్ HEC', color: '#c2417a', years: '2 + 3 to 5 years', firstJob: 'about 5 to 7 years',
    join: 'Any 10th pass; CLAT, LAWCET or CUET after Inter', joinRoute: 'exam/clat',
    steps: ['B.A. / 5-year LLB / BSW / Journalism', 'Group 1, Group 2, UPSC preparation'],
    jobs: [
      { name: 'Civil servant (Group 1, UPSC)', te: 'సివిల్ సర్వెంట్', ai: 'human' },
      { name: 'Teacher', te: 'టీచర్', ai: 'human' },
      { name: 'Lawyer', te: 'లాయర్', ai: 'change' },
      { name: 'Journalist / content creator', te: 'జర్నలిస్ట్', ai: 'change' },
      { name: 'Typist / routine office assistant', te: 'టైపిస్ట్', ai: 'shrink' },
    ],
    aiNote: 'Government officers, judges and teachers work with people and take responsibility, which AI cannot do. Writing and research get faster with AI, so use it to prepare, not to copy.',
    skills: ['Reading newspapers and current affairs daily', 'Clear writing and speaking', 'Using AI for notes and practice questions, checking facts yourself'],
    links: [['exam/clat', 'CLAT'], ['exam/lawcet', 'LAWCET'], ['job/tg-group1', 'TG Group 1'], ['job/ap-group1', 'AP Group 1']],
  },
  {
    id: 'poly', name: 'Polytechnic diploma', te: 'పాలిటెక్నిక్', color: '#0e8a9a', years: '3 years', firstJob: 'about 3 years',
    join: 'POLYCET after 10th', joinRoute: 'exam/ts-polycet',
    steps: ['Diploma: Computer, ECE, EEE, Mechanical, Civil, Automobile', 'Job, or ECET to join B.Tech 2nd year'],
    jobs: [
      { name: 'EV, robotics and automation technician', te: 'EV / రోబోటిక్స్ టెక్నీషియన్', ai: 'rise' },
      { name: 'Electronics / semiconductor plant technician', te: 'సెమీకండక్టర్ టెక్నీషియన్', ai: 'rise' },
      { name: 'Junior engineer (SSC JE, RRB JE, power, RTC)', te: 'జూనియర్ ఇంజనీర్', ai: 'human' },
      { name: 'B.Tech through ECET, then engineer', te: 'ECET ద్వారా B.Tech', ai: 'change' },
    ],
    aiNote: 'Factories, power plants, EVs and chip plants need people who can install, run and repair machines. AI makes the machines smarter, but someone has to keep them running. You can earn in 3 years and still do B.Tech later.',
    skills: ['Hands-on lab and workshop practice', 'PLC, sensors and basic coding', 'Apprenticeship in a real factory'],
    links: [['exam/ts-polycet', 'TG POLYCET'], ['exam/ap-polycet', 'AP POLYCET'], ['exam/ecet', 'ECET'], ['job/ssc-je', 'SSC JE'], ['job/rrb-je', 'RRB JE']],
  },
  {
    id: 'iti', name: 'ITI (new-age trades)', te: 'ITI', color: '#7a5a2b', years: '1 to 2 years', firstJob: 'about 1 to 2 years',
    join: 'Merit on 10th marks (some trades take 8th pass)', joinRoute: 'exam/iti',
    steps: ['Trade: Electrician, Fitter, or new ones like AI Programming Assistant, Cyber Security Assistant, Drone, Solar, Semiconductor Technician', 'Apprenticeship, then job, or diploma lateral entry'],
    jobs: [
      { name: 'Electrician / solar and EV technician', te: 'ఎలక్ట్రీషియన్ / సోలార్', ai: 'human' },
      { name: 'Drone, IoT and 3D printing technician', te: 'డ్రోన్ / IoT టెక్నీషియన్', ai: 'rise' },
      { name: 'Railway assistant loco pilot / technician', te: 'రైల్వే లోకో పైలట్', ai: 'human' },
      { name: 'Fitter, welder, mechanic', te: 'ఫిట్టర్, వెల్డర్', ai: 'human' },
    ],
    aiNote: 'The fastest way to earn. An AI cannot climb a pole, wire a house or fix a motor, and solar, EV and construction work is growing. The government has added new ITI trades for AI, cyber security, drones and chips.',
    skills: ['Finish the apprenticeship (it gets you hired)', 'Learn smart meters, solar and EV wiring', 'Keep a phone video portfolio of your work'],
    links: [['exam/iti', 'ITI admissions'], ['job/rrb-alp', 'RRB ALP'], ['job/rrb-tech', 'RRB Technician'], ['job/tg-power', 'TG power jobs']],
  },
];

/** Facts from the World Economic Forum Future of Jobs Report 2025 (published January 2025). */
export const AI_FACTS: [string, string][] = [
  ['39%', 'of the key skills workers use today are expected to change by 2030.'],
  ['11 million', 'new jobs from AI and data by 2030, while 9 million are replaced. The jobs move; they do not just vanish.'],
  ['Top growing', 'Big data specialists, fintech engineers, AI and machine learning specialists, software developers, security specialists.'],
  ['Top shrinking', 'Cashiers and ticket clerks, data entry, administrative assistants, printing workers.'],
];
export const AI_SOURCE = 'https://www.weforum.org/stories/2025/01/future-of-jobs-report-2025-the-fastest-growing-and-declining-jobs/';

/** Habits that help on every path. */
export const ALL_PATHS: [string, string][] = [
  ['Use AI as a tutor, not a copy machine', 'Ask Gemini or ChatGPT to explain a doubt in Telugu, then solve the problem yourself.'],
  ['English and communication', 'AI writes, but people who can explain, convince and lead are picked first.'],
  ['Maths and logic', 'Needed for coding, data, exams like Group 2, bank and SSC, and every technical trade.'],
  ['One hands-on skill', 'Wiring, coding, drawing, video editing, lab work: something you can show, not only a certificate.'],
];
