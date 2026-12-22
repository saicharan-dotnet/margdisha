// "Jobs outside AP & TG" (margdisha.com/jobs-india): all-India jobs that Telangana and Andhra Pradesh
// candidates can apply for, kept apart from the Government jobs tab (user asked 2026-12-17).
import type { HotAlert } from './hot-alerts.ts';
import { jobPosting } from './alert-pages.ts';
import type { Lang } from '../i18n/strings';

/** Notice sectors (src/notices/sources.ts) of recruiters that hire from all over India. */
export const ALL_INDIA_SECTORS = ['UPSC', 'SSC', 'Railways', 'Banking', 'Insurance', 'PSU', 'Departments', 'Defence', 'Apprenticeship'];

const HOME_STATES = /Telangana|Andhra Pradesh|\bTG\b|\bAP\b/;
/** An official job alert (not an exam or a date update) whose posts are not limited to Telangana or Andhra Pradesh. */
export const isAllIndiaAlert = (a: HotAlert) => !!a.official && !!jobPosting(a) && !HOME_STATES.test(a.location);

/** General ways to face fewer applicants. Always true in general; each notification has the final word. */
export const LESS_COMPETITION: Record<Lang, { h: string; p: string }[]> = {
  en: [
    { h: 'Look beyond the famous exams', p: 'Everyone writes SSC CGL and bank PO. Fewer people apply for EPFO, ESIC, NABARD, SIDBI, CSIR labs, ISRO and DRDO centres, AIIMS and IIT non-teaching posts, central universities and PSU apprentice drives. Same central pay rules, far fewer forms.' },
    { h: 'Railways: choose your RRB wisely', p: 'You can apply to any one RRB in India, not only Secunderabad. Compare the vacancies each RRB lists in the notice; a zone with many posts can mean a lower cut-off.' },
    { h: 'Skill posts have fewer takers', p: 'Stenographer, Junior Hindi Translator, technical and lab posts, and posts for diploma or ITI holders usually get far fewer applicants than clerk or officer posts.' },
    { h: 'Bank clerk posts are state-wise', p: 'IBPS Clerk, IBPS RRB and SBI Clerk vacancies are given state by state, and you must read, write and speak that state\'s language. Apply in another state only if you know its language.' },
    { h: 'Central jobs can post you anywhere', p: 'All-India jobs may post you outside AP and TG. Many people go for it, gain experience and later ask for a transfer closer to home.' },
  ],
  te: [
    { h: 'పెద్ద పేరున్న పరీక్షలే కాదు', p: 'అందరూ SSC CGL, బ్యాంక్ PO రాస్తారు. EPFO, ESIC, NABARD, SIDBI, CSIR ల్యాబ్‌లు, ISRO, DRDO సెంటర్లు, AIIMS, IIT నాన్-టీచింగ్ పోస్టులు, కేంద్ర విశ్వవిద్యాలయాలు, PSU అప్రెంటిస్ నోటిఫికేషన్లకు తక్కువ మంది అప్లై చేస్తారు. జీతాలు కేంద్ర నిబంధనల ప్రకారమే.' },
    { h: 'రైల్వే: RRB ని తెలివిగా ఎంచుకోండి', p: 'సికింద్రాబాద్ మాత్రమే కాదు, దేశంలో ఏ ఒక్క RRB కైనా అప్లై చేయొచ్చు. నోటిఫికేషన్‌లో ఒక్కో RRB ఖాళీలు చూడండి; ఎక్కువ పోస్టులు ఉన్న జోన్‌లో కట్-ఆఫ్ తక్కువ ఉండే అవకాశం ఉంది.' },
    { h: 'స్కిల్ పోస్టులకు పోటీ తక్కువ', p: 'స్టెనోగ్రాఫర్, జూనియర్ హిందీ ట్రాన్స్‌లేటర్, టెక్నికల్, ల్యాబ్ పోస్టులు, డిప్లొమా లేదా ITI పోస్టులకు క్లర్క్, ఆఫీసర్ పోస్టుల కంటే చాలా తక్కువ మంది అప్లై చేస్తారు.' },
    { h: 'బ్యాంక్ క్లర్క్ పోస్టులు రాష్ట్రాల వారీగా', p: 'IBPS క్లర్క్, IBPS RRB, SBI క్లర్క్ ఖాళీలు రాష్ట్రాల వారీగా ఉంటాయి, ఆ రాష్ట్ర భాష చదవడం, రాయడం, మాట్లాడటం రావాలి. ఆ భాష వస్తేనే వేరే రాష్ట్రానికి అప్లై చేయండి.' },
    { h: 'కేంద్ర ఉద్యోగాలు ఎక్కడైనా పోస్టింగ్', p: 'దేశవ్యాప్త ఉద్యోగాల్లో AP, TG బయట పోస్టింగ్ రావచ్చు. చాలా మంది జాయిన్ అయి, అనుభవం సంపాదించి, తర్వాత ఇంటికి దగ్గరగా ట్రాన్స్‌ఫర్ అడుగుతారు.' },
  ],
  hi: [],
};
