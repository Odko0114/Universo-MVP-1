export const SPEC = {
  "series": "IS IT REAL?",
  "source": "turkiyeburslari.gov.tr",
  "sourceUrls": [
    "https://www.turkiyeburslari.gov.tr/fulltimeprograms",
    "https://www.turkiyeburslari.gov.tr/scholarshipsprograms",
    "https://www.turkiyeburslari.gov.tr/calendar",
    "https://www.turkiyeburslari.gov.tr/applysteps"
  ],
  "page": "https://universo-edu.com/scholarship/turkiye-burslari",
  "checked": "7 Dec 2026",
  "verdict": "REAL",
  "verdictSub": "but you don't pick the uni",
  "catch": [
    "You don't choose the uni",
    "Age limits: 21 / 30 / 35",
    "1 year of Turkish first"
  ],
  "markPaths": [
    "M21.5 38.8 L28.6 42.7 L29.7 44.9 L65 70 L70.1 72.2 L80.6 80.6 L83.8 86.3 L85.3 86.8 L85.3 127.3 L86.1 127.8 L85.3 129.5 L85.7 146.7 L84.9 148 L86.1 148.9 L88.5 158.6 L94.7 164.8 L94.3 167 L92.4 165.2 L93.5 164.8 L92.8 163.9 L88.5 163.4 L80.6 158.6 L77.5 155.1 L29.4 120.3 L21.9 111 L19.2 101.3 L20 99.1 L19.2 88.5 L20.4 81.9 L19.6 67 L18.8 67.8 L20.4 60.8 L19.6 47.1 L20.4 39.6 Z",
    "M178.5 38.8 L171.4 42.7 L170.3 44.9 L135 70 L129.9 72.2 L119.4 80.6 L116.2 86.3 L114.7 86.8 L114.7 127.3 L113.9 127.8 L114.7 129.5 L114.3 146.7 L115.1 148 L113.9 148.9 L111.5 158.6 L105.3 164.8 L105.7 167 L107.6 165.2 L106.5 164.8 L107.2 163.9 L111.5 163.4 L119.4 158.6 L122.5 155.1 L170.6 120.3 L178.1 111 L180.8 101.3 L180 99.1 L180.8 88.5 L179.6 81.9 L180.4 67 L181.2 67.8 L179.6 60.8 L180.4 47.1 L179.6 39.6 Z"
  ],
  "scenes": [
    {
      "kind": "claim",
      "say": "Free degree in Türkiye plus dorm, flight and a monthly stipend? Is it real?"
    },
    {
      "kind": "verdict",
      "say": "Real, but Türkiye Bursları chooses your university."
    },
    {
      "kind": "title",
      "say": "We checked it on the official site."
    },
    {
      "kind": "big",
      "say": "Tuition, dorm, health insurance and flight are covered."
    },
    {
      "kind": "roll",
      "say": "Plus 9,500 lira a month for a master's."
    },
    {
      "kind": "zoom",
      "say": "Age limits: under 21 for bachelor's, 30 for master's, 35 for PhD."
    },
    {
      "kind": "catch",
      "say": "You don't choose the university, age limits apply, and you study Turkish for a year first."
    },
    {
      "kind": "dates",
      "say": "Applications every year 10 January to 20 February. The 2027 call isn't out yet."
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
  "claim": {
    "clip": "b_17980079.mp4",
    "l1": "FREE DEGREE",
    "l2": "IN TÜRKİYE",
    "follow": "+ dorm, flight & a stipend?"
  },
  "slamSize": 190,
  "verdictClip": "b_33679186.mp4",
  "verdictFrom": 0,
  "titleClip": "b_7969484.mp4",
  "big": {
    "clip": "b_7311797.mp4",
    "value": "0 TL",
    "size": 330,
    "label": "tuition",
    "sub": "+ dorm · health insurance · flight · 1-year Turkish course"
  },
  "roll": {
    "clip": "b_37739169.mp4",
    "top": "PLUS",
    "prefix": "9,",
    "digits": "500",
    "suffix": " TL",
    "size": 190,
    "label": "a month",
    "sub": "for a master's · 6,500 TL bachelor's · 13,000 TL PhD"
  },
  "zoom": {
    "clip": "b_7683445.mp4",
    "rect": "age",
    "head": "AGE LIMITS",
    "sub": "bachelor's under 21 · master's under 30 · PhD under 35"
  },
  "catchClip": "b_7969427.mp4",
  "dates": {
    "a": {
      "label": "Applications every year",
      "big": "10 JAN–20 FEB",
      "size": 118,
      "sub": "free online form · 2027 call not announced yet",
      "src": "turkiyeburslari.gov.tr, checked 7 Dec 2026"
    },
    "b": {
      "label": "Results",
      "big": "early August",
      "size": 140,
      "sub": "interviews April–June · studies start in September"
    }
  },
  "ctaClip": "b_17980079.mp4",
  "ctaFrom": 150,
  "ctaLine": "documents · age limits · steps"
};
