export const SPEC = {
  "series": "IS IT REAL?",
  "source": "University of Pisa",
  "sourceUrls": [
    "https://www.unipi.it/en/education/registration/enrolment-and-registration/enrolment-for-international-students/reduction-of-tuition-fees/",
    "https://www.unipi.it/wp-content/uploads/Tabella_estero.pdf",
    "https://applymscenglish.unipi.it/en/studenti/cdlattivi/1"
  ],
  "page": "https://universo-edu.com/study-in/italy",
  "checked": "10 Dec 2026",
  "verdict": "REAL",
  "verdictSub": "At the University of Pisa",
  "catch": [
    "+ €156 tax and stamp duty",
    "Visa: show €10,179.85",
    "2027/28 fees not out yet"
  ],
  "markPaths": [
    "M21.5 38.8 L28.6 42.7 L29.7 44.9 L65 70 L70.1 72.2 L80.6 80.6 L83.8 86.3 L85.3 86.8 L85.3 127.3 L86.1 127.8 L85.3 129.5 L85.7 146.7 L84.9 148 L86.1 148.9 L88.5 158.6 L94.7 164.8 L94.3 167 L92.4 165.2 L93.5 164.8 L92.8 163.9 L88.5 163.4 L80.6 158.6 L77.5 155.1 L29.4 120.3 L21.9 111 L19.2 101.3 L20 99.1 L19.2 88.5 L20.4 81.9 L19.6 67 L18.8 67.8 L20.4 60.8 L19.6 47.1 L20.4 39.6 Z",
    "M178.5 38.8 L171.4 42.7 L170.3 44.9 L135 70 L129.9 72.2 L119.4 80.6 L116.2 86.3 L114.7 86.8 L114.7 127.3 L113.9 127.8 L114.7 129.5 L114.3 146.7 L115.1 148 L113.9 148.9 L111.5 158.6 L105.3 164.8 L105.7 167 L107.6 165.2 L106.5 164.8 L107.2 163.9 L111.5 163.4 L119.4 158.6 L122.5 155.1 L170.6 120.3 L178.1 111 L180.8 101.3 L180 99.1 L180.8 88.5 L179.6 81.9 L180.4 67 L181.2 67.8 L179.6 60.8 L180.4 47.1 L179.6 39.6 Z"
  ],
  "scenes": [
    { "kind": "claim", "say": "580 euros a year to study in Italy? Is it real?" },
    { "kind": "verdict", "say": "Real, at the University of Pisa." },
    { "kind": "title", "say": "On Universo, with the official sources." },
    { "kind": "big", "say": "580 euros a year if you come from India, Pakistan, Bangladesh, Nigeria, Egypt or Kenya." },
    { "kind": "roll", "say": "290 for low-income countries. 1,160 for Iran, Turkiye, Algeria or Indonesia." },
    { "kind": "zoom", "say": "It's automatic if your income and assets are outside Italy." },
    { "kind": "catch", "say": "Plus 156 euros in tax and stamp duty, proof of 10,179.85 euros for the visa, and these are the 2026/27 fees." },
    { "kind": "dates", "say": "Several English-taught master's close for non-EU students on 1 February 2027." },
    { "kind": "cta", "say": "Full checklist free on universo-edu.com." },
    { "kind": "end", "say": "Send this to a friend who's applying." }
  ]
} as const;

// Per-video words + footage. Everything a new reel changes lives here (and in SPEC above).
export const V = {
  "claim": { "clip": "b_28831669.mp4", "l1": "€580 A YEAR", "l2": "IN ITALY", "follow": "for university tuition?" },
  "slamSize": 190,
  "verdictClip": "b_28831665.mp4",
  "verdictFrom": 20,
  "titleClip": "b_7969484.mp4",
  "big": { "clip": "b_31402662.mp4", "value": "€580", "size": 300, "label": "a year", "sub": "from India, Pakistan, Bangladesh, Nigeria, Egypt, Morocco, Kenya…" },
  "roll": { "clip": "b_38019489.mp4", "top": "AND FOR SOME", "prefix": "€", "digits": "290", "suffix": "", "size": 300, "label": "a year", "sub": "low-income countries like Ethiopia or Uganda. Iran, Türkiye, Algeria: €1,160" },
  "zoom": { "clip": "b_8060931.mp4", "rect": "fact2", "head": "BY COUNTRY", "sub": "set automatically if your income is outside Italy" },
  "catchClip": "b_7969427.mp4",
  "dates": {
    "a": { "label": "Non-EU deadline", "big": "1 FEB 2027", "size": 150, "sub": "Computer Science, AI and Data Science master’s", "src": "unipi.it, checked 10 Dec 2026" },
    "b": { "label": "Economics", "big": "30 April 2027", "size": 120, "sub": "dates differ by programme · check yours" }
  },
  "ctaClip": "b_11969593.mp4",
  "ctaFrom": 0,
  "ctaLine": "fees · deadlines · visa money"
};
