/**
 * Official websites the notice collector reads (scripts/collect-notices.ts).
 * Only official government or employer websites belong here. The collector stores the
 * title and link of each new notice; an admin decides what becomes a listing.
 */
export type NoticeArea = 'job' | 'school' | 'exam' | 'scholarship';

export interface NoticeSource {
  id: string;
  name: string;
  url: string;
  area: NoticeArea;
  sector?: string;
  /** Extra words that mark a link as a notice on this site (added to the defaults). */
  keywords?: string[];
  /** Read this site only every N hours on the 30-minute schedule (company career pages change slowly). */
  everyHours?: number;
  /** Only links whose address contains one of these (for sites whose menus are full of other links). */
  linkMust?: string[];
  /** The site blocks servers outside India: read it through the Supabase function in Mumbai. */
  india?: boolean;
  /** The site's links change on every visit: use each heading of this tag as the notice, linked to the page. */
  headingItems?: string;
  /** Diagnostics only: in a debug run, print the page around the first place this text appears. */
  debugAround?: string;
  /** Diagnostics only: extra addresses on the same site to fetch and print in a debug run. */
  probe?: string[];
  /** The RRB website's CEN menu: read each CEN's notice types instead of ordinary links (see cenMenuNotices). */
  cenMenu?: { minYear: number; names?: Record<string, string> };
  /** Pattern for notice links kept inside the page's own script files (see scriptNotices). */
  scriptLinks?: string;
  /** Pattern removed from every title (dates and office names some sites put before the real title). */
  titleDrop?: string;
  /** The site builds its page with scripts from a JSON feed: read the feed instead of the page. */
  json?: JsonFeed;
}

export interface JsonFeed {
  url: string;
  /** Dotted path to the list in the response, e.g. "data.items". */
  items: string;
  title: string;
  /** Field(s) holding the link, first non-empty wins. Relative links are resolved against the feed address. */
  link?: string[];
  /** Used when no link field is set: "{FIELD}" is replaced by that field's value. */
  linkTemplate?: string;
  /** Optional prefix field, e.g. a category name, shown before the title. */
  prefix?: string;
}

export const NOTICE_SOURCES: NoticeSource[] = [
  // Government jobs
  // ssc.gov.in builds its page with scripts; this is the feed behind its Notice Board.
  // ssc.gov.in times out from GitHub since 18-19 Dec 2026 (connect timeout), so it is read from the Mumbai function.
  { id: 'ssc', india: true, json: { url: 'https://ssc.gov.in/api/general-website/portal/records?page=1&limit=25&contentType=notice-boards&key=createdAt&order=DESC&isPaginationRequired=true&isAttachment=true&language=english&attributes=id,headline,examId,contentType,redirectUrl,language,createdAt', items: 'data', title: 'headline', link: ['redirectUrl'], linkTemplate: 'https://ssc.gov.in/api/attachment/{attachments.0.path}' }, name: 'Staff Selection Commission', url: 'https://ssc.gov.in/', area: 'job', sector: 'SSC' },
  { id: 'upsc', india: true, name: 'UPSC', url: 'https://upsc.gov.in/whats-new', area: 'job', sector: 'UPSC' },
  // All RRBs now share one website; the old regional sites (rrbsecunderabad.gov.in, rrbcdg.gov.in ...) fail or block us.
  // Its menu lists every CEN's notices (notification, exam schedule, admit cards, results ...). CEN names: from the notice PDFs.
  { id: 'rrb', india: true, name: 'Railway Recruitment Boards', url: 'https://rrb.indianrailways.gov.in/secunderabad', area: 'job', sector: 'Railways',
    cenMenu: { minYear: 2026, names: { '08/2026': 'Station Master' } } },
  { id: 'ibps', india: true, name: 'IBPS', url: 'https://www.ibps.in/', area: 'job', sector: 'Banking', keywords: ['crp'] },
  { id: 'sbi', india: true, name: 'State Bank of India', url: 'https://sbi.bank.in/web/careers/current-openings', area: 'job', sector: 'Banking' },
  // GitHub's servers get a bot check page from RBI (F5); read it via the Mumbai function.
  { id: 'rbi', india: true, name: 'Reserve Bank of India', url: 'https://opportunities.rbi.org.in/Scripts/Vacancies.aspx', area: 'job', sector: 'Banking', linkMust: ['bs_viewcontent'] },
  // Telangana and Andhra Pradesh recruitment boards (the user's main focus). All refuse servers outside India.
  // TG Medical & Health Services RB builds its page from this feed; each notice's PDF opens at /api/view/notif/<id> (checked 2026-11-23).
  // linkMust hides the first links saved without /api/, which did not open.
  { id: 'tgmhsrb', india: true, json: { url: 'https://mhsrb.telangana.gov.in/mhsrb/v2/apis/api/public/news?category=regular', items: 'data', title: 'title', link: ['externalUrl'], linkTemplate: 'https://mhsrb.telangana.gov.in/mhsrb/v2/apis/api/view/notif/{id}' }, name: 'TG Medical & Health Services RB', url: 'https://mhsrb.telangana.gov.in/', area: 'job', sector: 'Telangana', linkMust: ['/api/view/notif/'] },
  { id: 'treirb', india: true, name: 'TG Gurukul Recruitment Board (TREI-RB)', url: 'https://treirb.cgg.gov.in/', area: 'job', sector: 'Telangana' },
  { id: 'tghc', india: true, name: 'Telangana High Court', url: 'https://tshc.gov.in/', area: 'job', sector: 'Telangana', keywords: ['recruitment', 'vacancy'], linkMust: ['/documents/'] },
  // TG Police RB's page is built by a script that holds every notice link (press notes, notifications, results).
  { id: 'tgprb', india: true, name: 'TG Police Recruitment Board', url: 'https://www.tgprb.in/', area: 'job', sector: 'Telangana', scriptLinks: 'https://(?:www|doc)\\.tgprb\\.in/[^"\'`]+?\\.pdf' },
  // AP Police RB's website is built by a script that holds every notification and press note PDF link.
  { id: 'apslprb', india: true, name: 'AP Police Recruitment Board', url: 'https://slprb.ap.gov.in/', area: 'job', sector: 'Andhra Pradesh', scriptLinks: '/20\\d\\d_PDFS/[^"\'`]+?\\.pdf' },
  // AP High Court's Recruitment Cell list: Civil Judge, District Judge and district court staff notices.
  { id: 'aphc', india: true, name: 'AP High Court', url: 'https://aphc.gov.in/recruitments.php', area: 'job', sector: 'Andhra Pradesh', linkMust: ['/docs/notification_'], titleDrop: '^.*?\\d{2}/\\d{2}/\\d{4} Recruitment Cell\\.\\s*' },
  { id: 'tgpsc', india: true, name: 'Telangana PSC', url: 'https://www.tgpsc.gov.in/', area: 'job', sector: 'State PSC', keywords: ['group'] },
  // APPSC: read from GitHub, not Mumbai: its site leaves out an intermediate certificate, which notices.yml adds (scripts/notices/aia.mjs)
  { id: 'appsc', name: 'Andhra Pradesh PSC', url: 'https://portal-psc.ap.gov.in/Default.aspx', area: 'job', sector: 'State PSC', keywords: ['group'] },
  { id: 'army', india: true, name: 'Indian Army', url: 'https://joinindianarmy.nic.in/', area: 'job', sector: 'Defence', keywords: ['agniveer', 'entry'] },
  // Public sector companies (PSUs): recruitment and apprentice notices
  { id: 'ongc', india: true, name: 'ONGC', url: 'https://ongcindia.com/web/eng/career/recruitment-notice', area: 'job', sector: 'PSU', keywords: ['apprentice', 'advertisement', 'engagement'], linkMust: ['/documents/'], everyHours: 3 },
  { id: 'ntpc', india: true, name: 'NTPC', url: 'https://careers.ntpc.co.in/recruitment/', area: 'job', sector: 'PSU', keywords: ['advertisement', 'engagement', 'advt', 'trainee', 'interview', 'test'], headingItems: 'h5', everyHours: 3 },
  { id: 'ongc-apprentice', india: true, name: 'ONGC apprentices', url: 'https://ongcindia.com/web/eng/career/apprenticeship-opportunities', area: 'job', sector: 'Apprenticeship', keywords: ['apprentice', 'engagement', 'advertisement'], linkMust: ['/documents/'], everyHours: 3 },
  { id: 'bhel', india: true, name: 'BHEL', url: 'https://careers.bhel.in/index.jsp', area: 'job', sector: 'PSU', keywords: ['advertisement', 'apprentice'], linkMust: ['careers', 'bhel.com/'], everyHours: 3 },
  { id: 'powergrid', india: true, name: 'POWERGRID', url: 'https://www.powergrid.in/en/job-opportunities', area: 'job', sector: 'PSU', keywords: ['advertisement', 'apprentice'], linkMust: ['job', 'career', 'recruit', 'apprentic', '.pdf'], everyHours: 3 },
  { id: 'coalindia', india: true, name: 'Coal India', url: 'https://www.coalindia.in/career-cil/jobs-coal-india/', area: 'job', sector: 'PSU', keywords: ['advertisement', 'apprentice'], linkMust: ['/career-cil/'], everyHours: 3 },
  { id: 'bpcl', india: true, name: 'BPCL', url: 'https://www.bharatpetroleum.in/careers/current-openings.aspx', area: 'job', sector: 'PSU', keywords: ['advertisement', 'apprentice'], linkMust: ['/images/files/', 'career'], everyHours: 3 },
  { id: 'hpcl', india: true, name: 'HPCL', url: 'https://www.hindustanpetroleum.com/job-openings', area: 'job', sector: 'PSU', keywords: ['advertisement', 'apprentice'], linkMust: ['/documents/pdf/'], everyHours: 3 },
  { id: 'sail', india: true, name: 'SAIL', url: 'https://sailcareers.com/', area: 'job', sector: 'PSU', keywords: ['advertisement', 'apprentice'], linkMust: ['sailcareers.com'], everyHours: 3 },
  { id: 'nhpc', india: true, name: 'NHPC', url: 'https://www.nhpcindia.com/welcome/job', area: 'job', sector: 'PSU', keywords: ['advertisement', 'apprentice'], linkMust: ['.pdf'], everyHours: 3 },
  { id: 'indiapost', name: 'India Post GDS', url: 'https://indiapostgdsonline.gov.in/', area: 'job', sector: 'Departments', keywords: ['gds', 'schedule'] },
  // More sources (user asked 2026-12-09 "can you add more websites?"). Tested 41 sites; these read clean.
  // Tried and left out (menus only, script-built pages, or blocked even from Mumbai): TG/AP power companies,
  // SCCL, AP MSRB, TG/AP TET, ECIL, NMDC, BEL, HAL, IOCL, GAIL, AAI, DRDO, BSF, CRPF, ITBP, NABARD, EPFO, FCI.
  { id: 'bdl', name: 'Bharat Dynamics (Hyderabad)', url: 'https://bdl-india.in/recruitments', area: 'job', sector: 'PSU', linkMust: ['/sites/default/files/'], everyHours: 3 },
  { id: 'midhani', name: 'MIDHANI (Hyderabad)', url: 'https://midhani-india.in/department_hrd/career-', area: 'job', sector: 'PSU', linkMust: ['advt', 'select', 'recruit', 'notification', 'result', 'apprentic'], everyHours: 3 },
  { id: 'nfc', name: 'Nuclear Fuel Complex (Hyderabad)', url: 'https://www.nfc.gov.in/recruitment.html', area: 'job', sector: 'PSU', linkMust: ['/recruitment-advt/'], everyHours: 3 },
  { id: 'isro', name: 'ISRO', url: 'https://www.isro.gov.in/Careers.html', area: 'job', sector: 'Departments', everyHours: 3 },
  { id: 'navy', india: true, name: 'Indian Navy', url: 'https://www.joinindiannavy.gov.in/', area: 'job', sector: 'Defence', keywords: ['agniveer', 'entry', 'ssr', 'mr'], linkMust: ['/en/event/'] },
  // CISF (cisfrectt.cisf.gov.in) is off: its file_open.php links change on every visit, so the same notices
  // were saved again every 30 minutes (2026-12-10). Turn it back on only with links that stay the same.
  { id: 'lic', name: 'LIC', url: 'https://licindia.in/careers', area: 'job', sector: 'Insurance', keywords: ['aao', 'ado', 'assistant'], everyHours: 3 },
  { id: 'esic', india: true, name: 'ESIC', url: 'https://www.esic.gov.in/recruitments', area: 'job', sector: 'Departments', linkMust: ['/recruitmentfile/'], everyHours: 3 },
  // Entrance exams
  { id: 'nta', name: 'National Testing Agency', url: 'https://nta.ac.in/', area: 'exam' },
  // jeemain.nta.nic.in and neet.nta.nic.in refuse both GitHub and Mumbai (403, 2026-12-11); NTA news comes from nta.ac.in above.
  // Telangana and Andhra Pradesh entrance councils (EAPCET, ECET, ICET, PGECET, LAWCET, EdCET) and school boards.
  { id: 'tgche', name: 'TG Council of Higher Education (TG CETs)', url: 'https://tgche.ac.in/', area: 'exam', sector: 'Telangana', keywords: ['cet', 'eapcet', 'schedule'], linkMust: ['/wp-content/uploads/'] },
  { id: 'apsche', india: true, name: 'AP Council of Higher Education (AP CETs)', url: 'https://apsche.ap.gov.in/circ.php', area: 'exam', sector: 'Andhra Pradesh', keywords: ['cet', 'eapcet', 'schedule'] },
  // bse.telangana.gov.in resets connections from GitHub and Mumbai (2026-12-11); AP Inter (bie.ap.gov.in) lists no notice links.
  { id: 'bse-ap', india: true, name: 'BSE Andhra Pradesh (10th class exams)', url: 'https://bse.ap.gov.in/Notifications.aspx', area: 'exam', sector: 'Andhra Pradesh', keywords: ['ssc', 'time table', 'hall ticket'] },
  { id: 'tgbie', india: true, name: 'TG Board of Intermediate Education', url: 'https://tgbie.cgg.gov.in/', area: 'exam', sector: 'Telangana', keywords: ['ipe', 'time table', 'hall ticket'] },
  // Other states' engineering entrance boards. Left out: Kerala CEE (cee.kerala.gov.in lists portals, not notices).
  { id: 'kea', india: true, name: 'Karnataka Examinations Authority (KCET)', url: 'https://cetonline.karnataka.gov.in/kea/', area: 'exam', sector: 'Karnataka', keywords: ['cet', 'ugcet'], everyHours: 3 },
  { id: 'mhtcet', name: 'Maharashtra State CET Cell (MHT CET)', url: 'https://cetcell.mahacet.org/notices/', area: 'exam', sector: 'Maharashtra', keywords: ['cet'], linkMust: ['/wp-content/uploads/'], everyHours: 3 },
  { id: 'wbjeeb', name: 'WB Joint Entrance Examinations Board (WBJEE)', url: 'https://wbjeeb.nic.in/wbjee/', area: 'exam', sector: 'West Bengal', keywords: ['wbjee'], everyHours: 3 },
  // School admissions
  { id: 'navodaya', india: true, json: { url: 'https://navodaya.gov.in/api/public/media?page=1&limit=30', items: 'data.items', title: 'title_english', link: ['external_url', 'download_url'], prefix: 'media_type_name' }, name: 'Navodaya Vidyalaya Samiti', url: 'https://navodaya.gov.in/', area: 'school', sector: 'Navodaya', keywords: ['jnvst', 'lateral'] },
  { id: 'aissee', india: true, name: 'AISSEE (Sainik Schools)', url: 'https://exams.nta.nic.in/sainik-school-society/', area: 'school', sector: 'Sainik', keywords: ['aissee', 'sainik'] },
  // The KVS site moved from kvsangathan.nic.in to kvs.gov.in in 2026.
  { id: 'kvs', name: 'Kendriya Vidyalaya Sangathan', url: 'https://kvs.gov.in/en/', area: 'school', sector: 'Kendriya Vidyalaya', keywords: ['balvatika', 'class i'], everyHours: 3 },
  { id: 'rms', name: 'Rashtriya Military Schools', url: 'https://www.rashtriyamilitaryschools.edu.in/', area: 'school', sector: 'Military School', keywords: ['cet'], everyHours: 3 },
  { id: 'nests', name: 'NESTS (Eklavya schools)', url: 'https://nests.tribal.gov.in/', area: 'school', sector: 'EMRS', keywords: ['emrs', 'eklavya'], everyHours: 3 },
  // TG Gurukul societies (user asked 2026-12-09). Their own sites post admission brochures and notices as /uploads/ PDFs;
  // recruitment goes through TREI-RB and 5th class admissions through TGCET (both above/below).
  // GitHub's servers time out on tgswreis since ~16 Dec 2026 (found by the source health check); read it from India.
  { id: 'tgswreis', india: true, name: 'TG Social Welfare Gurukul (TGSWREIS)', url: 'https://tgswreis.telangana.gov.in/', area: 'school', sector: 'Telangana', linkMust: ['/uploads/'] },
  { id: 'tgtwreis', name: 'TG Tribal Welfare Gurukul (TGTWREIS)', url: 'https://tgtwreis.telangana.gov.in/', area: 'school', sector: 'Telangana', linkMust: ['/uploads/'] },
  // mjptbcwreis.telangana.gov.in was full of gambling spam on 2026-12-09 (hacked), so the society's CGG site is read instead.
  { id: 'mjpbcwreis', india: true, name: 'MJP BC Welfare Gurukul (MJPTBCWREIS)', url: 'https://mjpabcwreis.cgg.gov.in/', area: 'school', sector: 'Telangana' },
  { id: 'tgrjc', india: true, name: 'TG Residential Junior Colleges (TREIS, TGRJC CET)', url: 'https://tgrjc.cgg.gov.in/', area: 'school', sector: 'Telangana' },
  { id: 'tgcet', india: true, json: { url: 'https://tgcet.cgg.gov.in/TGCETWEB/getNotifications', items: 'data', title: 'DESCRIPTION', prefix: 'DEPT_SHORT_NAME', linkTemplate: 'https://tgcet.cgg.gov.in/TGCETWEB/?notification={NOTIFICATION_ID}' }, name: 'Telangana Gurukul (TGCET)', url: 'https://tgcet.cgg.gov.in/', area: 'school', sector: 'State residential', keywords: ['tgcet', 'gurukul'] },
  // TG School Education / Samagra Shiksha (user sent a KGBV/URS teacher recruitment tip 2026-12-12). Posts KGBV, URS,
  // TET/DSC and school notices under News & Updates; applications go through myapplication.in/TGSR.
  { id: 'tgschooledu', india: true, name: 'TG School Education (KGBV, Samagra Shiksha)', url: 'https://schooledu.telangana.gov.in/', area: 'job', sector: 'Telangana' },
  // Scholarships
  // Portals from the user's government job portals list (31 Dec 2026), test reads.
  { id: 'ncs', name: 'National Career Service', url: 'https://www.ncs.gov.in/', area: 'job', sector: 'Departments', everyHours: 3 },
  { id: 'employmentnews', name: 'Employment News', url: 'https://www.employmentnews.gov.in/', area: 'job', sector: 'Departments', everyHours: 3 },
  { id: 'afcat', name: 'Indian Air Force (AFCAT)', url: 'https://afcat.cdac.in/AFCAT/', area: 'job', sector: 'Defence', keywords: ['afcat', 'entry'] },
  { id: 'agniveervayu', name: 'Indian Air Force (Agniveer Vayu)', url: 'https://agnipathvayu.cdac.in/AV/', area: 'job', sector: 'Defence', keywords: ['agniveer', 'intake'] },
  { id: 'drdo', name: 'DRDO', url: 'https://drdo.gov.in/drdo/careers', area: 'job', sector: 'Departments', keywords: ['advertisement', 'apprentice', 'jrf', 'ceptam'], everyHours: 3 },
  { id: 'ctet', name: 'CTET (CBSE)', url: 'https://ctet.nic.in/', area: 'exam', keywords: ['ctet'] },
  { id: 'apdsc', name: 'AP DSC (School Education)', url: 'https://apdsc.apcfss.in/', area: 'job', sector: 'Andhra Pradesh', keywords: ['dsc', 'tet'] },
  { id: 'nsp', name: 'National Scholarship Portal', url: 'https://scholarships.gov.in/', area: 'scholarship', sector: 'School scholarship', keywords: ['scheme', 'nmms'] },
];
