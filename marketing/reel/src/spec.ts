export const SPEC = {
  "series": "IS IT REAL?",
  "source": "Swedish Institute (si.se)",
  "sourceUrls": [
    "https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/",
    "https://www.kau.se/en/si-scholarship-global-professionals"
  ],
  "page": "https://universo-edu.com/scholarship/swedish-institute-scholarships",
  "checked": "7 Dec 2026",
  "verdict": "REAL",
  "verdictSub": "but only 34 countries",
  "catch": [
    "Only 34 countries can apply",
    "Work + leadership experience",
    "Get into a master's first"
  ],
  "markPaths": [
    "M21.5 38.8 L28.6 42.7 L29.7 44.9 L65 70 L70.1 72.2 L80.6 80.6 L83.8 86.3 L85.3 86.8 L85.3 127.3 L86.1 127.8 L85.3 129.5 L85.7 146.7 L84.9 148 L86.1 148.9 L88.5 158.6 L94.7 164.8 L94.3 167 L92.4 165.2 L93.5 164.8 L92.8 163.9 L88.5 163.4 L80.6 158.6 L77.5 155.1 L29.4 120.3 L21.9 111 L19.2 101.3 L20 99.1 L19.2 88.5 L20.4 81.9 L19.6 67 L18.8 67.8 L20.4 60.8 L19.6 47.1 L20.4 39.6 Z",
    "M178.5 38.8 L171.4 42.7 L170.3 44.9 L135 70 L129.9 72.2 L119.4 80.6 L116.2 86.3 L114.7 86.8 L114.7 127.3 L113.9 127.8 L114.7 129.5 L114.3 146.7 L115.1 148 L113.9 148.9 L111.5 158.6 L105.3 164.8 L105.7 167 L107.6 165.2 L106.5 164.8 L107.2 163.9 L111.5 163.4 L119.4 158.6 L122.5 155.1 L170.6 120.3 L178.1 111 L180.8 101.3 L180 99.1 L180.8 88.5 L179.6 81.9 L180.4 67 L181.2 67.8 L179.6 60.8 L180.4 47.1 L179.6 39.6 Z"
  ],
  "scenes": [
    {
      "kind": "claim",
      "say": "Sweden pays your tuition plus SEK 12,000 a month? Is it real?"
    },
    {
      "kind": "verdict",
      "say": "Real, but only for citizens of 34 countries."
    },
    {
      "kind": "title",
      "say": "We checked it on the official page."
    },
    {
      "kind": "tuition",
      "say": "Full tuition paid by the Swedish Institute, for a master's."
    },
    {
      "kind": "stipend",
      "say": "Plus SEK 12,000 a month to live on and a travel grant. No insurance."
    },
    {
      "kind": "countries",
      "say": "Only 34 countries: Bangladesh, Nigeria, Egypt, Indonesia and more. Not India or Pakistan."
    },
    {
      "kind": "catch",
      "say": "You need work and leadership experience, and you must get into a master's first."
    },
    {
      "kind": "dates",
      "say": "Apply to the master's by 15 January 2027. Scholarship form 8 to 24 February."
    },
    {
      "kind": "cta",
      "say": "Full checklist free on universo-edu.com."
    },
    {
      "kind": "end",
      "say": "Send this to a friend who's applying."
    }
  ]
} as const;

// Per-video words + footage. Everything a new reel changes lives here (and in SPEC above).
export const V = {
  slamSize: 190,
  claim: { clip: 'b_32717694.mp4', l1: 'SWEDEN PAYS', l2: 'YOUR TUITION', follow: '+ SEK 12,000 a month?' },
  verdictClip: 'b_34508982.mp4', verdictFrom: 90,
  titleClip: 'b_7969484.mp4',
  big: { clip: 'b_36762078.mp4', value: '100%', size: 330, label: 'tuition paid', sub: "SI pays your Swedish university directly · master's only" },
  roll: { clip: 'b_32821713.mp4', top: 'PLUS', prefix: 'SEK 12,', digits: '000', suffix: '', size: 200, label: 'every month', sub: 'to live on · plus a one-time travel grant · no insurance included' },
  zoom: { clip: 'b_7683445.mp4', rect: 'nationality', head: 'ONLY 34 COUNTRIES', sub: 'e.g. Nigeria, Egypt · not India or Pakistan' },
  catchClip: 'b_7969427.mp4',
  dates: {
    a: { label: "Step 1 · apply to a master's by", big: '15 JAN 2027', size: 150, sub: 'universityadmissions.se · studies start autumn 2027', src: 'Swedish Institute, si.se, checked 7 Dec 2026' },
    b: { label: 'Step 2 · scholarship form', big: '8–24 Feb 2027', size: 140, sub: "on SI's portal · open two weeks · results 22 April" },
  },
  ctaClip: 'b_30156205.mp4', ctaFrom: 120,
  ctaLine: 'countries · steps · deadlines',
};
