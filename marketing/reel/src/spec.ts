export const SPEC = {
  "series": "IS IT REAL?",
  "source": "etudiant.gouv.fr",
  "sourceUrls": [
    "https://www.etudiant.gouv.fr/fr/droits-d-inscription-1489",
    "https://www.etudiant.gouv.fr/fr/faq-cvec-2402",
    "https://www.service-public.gouv.fr/particuliers/vosdroits/F2231?lang=en"
  ],
  "page": "https://universo-edu.com/study-in/france",
  "checked": "7 Dec 2026",
  "verdict": "HALF TRUE",
  "verdictSub": "not for most non-EU students",
  "catch": [
    "€178 is the EU price",
    "Waivers: max 30% of students",
    "Visa: €891.8 a month"
  ],
  "markPaths": [
    "M21.5 38.8 L28.6 42.7 L29.7 44.9 L65 70 L70.1 72.2 L80.6 80.6 L83.8 86.3 L85.3 86.8 L85.3 127.3 L86.1 127.8 L85.3 129.5 L85.7 146.7 L84.9 148 L86.1 148.9 L88.5 158.6 L94.7 164.8 L94.3 167 L92.4 165.2 L93.5 164.8 L92.8 163.9 L88.5 163.4 L80.6 158.6 L77.5 155.1 L29.4 120.3 L21.9 111 L19.2 101.3 L20 99.1 L19.2 88.5 L20.4 81.9 L19.6 67 L18.8 67.8 L20.4 60.8 L19.6 47.1 L20.4 39.6 Z",
    "M178.5 38.8 L171.4 42.7 L170.3 44.9 L135 70 L129.9 72.2 L119.4 80.6 L116.2 86.3 L114.7 86.8 L114.7 127.3 L113.9 127.8 L114.7 129.5 L114.3 146.7 L115.1 148 L113.9 148.9 L111.5 158.6 L105.3 164.8 L105.7 167 L107.6 165.2 L106.5 164.8 L107.2 163.9 L111.5 163.4 L119.4 158.6 L122.5 155.1 L170.6 120.3 L178.1 111 L180.8 101.3 L180 99.1 L180.8 88.5 L179.6 81.9 L180.4 67 L181.2 67.8 L179.6 60.8 L180.4 47.1 L179.6 39.6 Z"
  ],
  "scenes": [
    {
      "kind": "claim",
      "say": "University in France for 178 euros a year? Is it real?"
    },
    {
      "kind": "verdict",
      "say": "Half true: not for most students from outside the EU."
    },
    {
      "kind": "title",
      "say": "We checked the French government's fee page."
    },
    {
      "kind": "big",
      "say": "Most non-EU students pay 2,902 euros a year for a bachelor's."
    },
    {
      "kind": "roll",
      "say": "And 3,950 euros a year for a master's."
    },
    {
      "kind": "zoom",
      "say": "PhD students pay the normal 398 euros, whatever their nationality."
    },
    {
      "kind": "catch",
      "say": "178 is the EU price, waivers go to at most 30 percent, and the visa needs 891.80 euros a month."
    },
    {
      "kind": "dates",
      "say": "Everyone pays the 105 euro CVEC. These are the 2026/27 fees."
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
    "clip": "b_29509593.mp4",
    "l1": "UNIVERSITY IN",
    "l2": "FRANCE: €178?",
    "follow": "a year, for everyone?"
  },
  "slamSize": 140,
  "verdictClip": "b_35640368.mp4",
  "verdictFrom": 0,
  "titleClip": "b_7969484.mp4",
  "big": {
    "clip": "b_32382194.mp4",
    "value": "€2,902",
    "size": 250,
    "label": "a year",
    "sub": "bachelor's (licence) · most non-EU students · 2026/27"
  },
  "roll": {
    "clip": "b_31402662.mp4",
    "top": "MASTER'S",
    "prefix": "€3,",
    "digits": "950",
    "suffix": "",
    "size": 230,
    "label": "a year",
    "sub": "most non-EU students · EU students pay €255"
  },
  "zoom": {
    "clip": "b_7683445.mp4",
    "rect": "fact3",
    "head": "PhD: €398",
    "sub": "same price whatever your nationality"
  },
  "catchClip": "b_7969427.mp4",
  "dates": {
    "a": {
      "label": "Everyone also pays",
      "big": "€105 CVEC",
      "size": 150,
      "sub": "student contribution · every year · scholarship holders exempt",
      "src": "etudiant.gouv.fr, checked 7 Dec 2026"
    },
    "b": {
      "label": "Money for the visa",
      "big": "€891.8/month",
      "size": 124,
      "sub": "minimum resources · service-public.fr, verified 1 Dec 2026"
    }
  },
  "ctaClip": "b_29509593.mp4",
  "ctaFrom": 120,
  "ctaLine": "fees · visa money · universities"
};
