export const SPEC = {
  "series": "IS IT REAL?",
  "source": "DAAD scholarship database",
  "sourceUrls": [
    "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/?detail=50026200"
  ],
  "page": "https://universo-edu.com/scholarship/daad-scholarships",
  "checked": "7 Dec 2026",
  "verdict": "REAL",
  "verdictSub": "but it's very competitive",
  "catch": [
    "Very competitive",
    "Degree max 6 years old",
    "Deadline depends on your country"
  ],
  "markPaths": [
    "M21.5 38.8 L28.6 42.7 L29.7 44.9 L65 70 L70.1 72.2 L80.6 80.6 L83.8 86.3 L85.3 86.8 L85.3 127.3 L86.1 127.8 L85.3 129.5 L85.7 146.7 L84.9 148 L86.1 148.9 L88.5 158.6 L94.7 164.8 L94.3 167 L92.4 165.2 L93.5 164.8 L92.8 163.9 L88.5 163.4 L80.6 158.6 L77.5 155.1 L29.4 120.3 L21.9 111 L19.2 101.3 L20 99.1 L19.2 88.5 L20.4 81.9 L19.6 67 L18.8 67.8 L20.4 60.8 L19.6 47.1 L20.4 39.6 Z",
    "M178.5 38.8 L171.4 42.7 L170.3 44.9 L135 70 L129.9 72.2 L119.4 80.6 L116.2 86.3 L114.7 86.8 L114.7 127.3 L113.9 127.8 L114.7 129.5 L114.3 146.7 L115.1 148 L113.9 148.9 L111.5 158.6 L105.3 164.8 L105.7 167 L107.6 165.2 L106.5 164.8 L107.2 163.9 L111.5 163.4 L119.4 158.6 L122.5 155.1 L170.6 120.3 L178.1 111 L180.8 101.3 L180 99.1 L180.8 88.5 L179.6 81.9 L180.4 67 L181.2 67.8 L179.6 60.8 L180.4 47.1 L179.6 39.6 Z"
  ],
  "scenes": [
    {
      "kind": "claim",
      "say": "Germany pays you 992 euros a month to do a master's? Is it real?"
    },
    {
      "kind": "verdict",
      "say": "Real, but it's very competitive."
    },
    {
      "kind": "title",
      "say": "We checked it on the DAAD database."
    },
    {
      "kind": "big",
      "say": "992 euros every month, for 10 to 24 months."
    },
    {
      "kind": "roll",
      "say": "Plus 460 euros a year for study costs, and insurance."
    },
    {
      "kind": "zoom",
      "say": "DAAD doesn't pay tuition, but most public universities in Germany charge none."
    },
    {
      "kind": "catch",
      "say": "Very competitive, your degree must be at most 6 years old, and deadlines depend on your country."
    },
    {
      "kind": "dates",
      "say": "This round's funding starts 1 October 2027. New deadlines come out each April to June."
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
    "clip": "b_29955338.mp4",
    "l1": "GERMANY PAYS",
    "l2": "YOU €992/MONTH",
    "follow": "to do a master's?"
  },
  "slamSize": 190,
  "verdictClip": "b_29955338.mp4",
  "verdictFrom": 90,
  "titleClip": "b_7969484.mp4",
  "big": {
    "clip": "b_31402662.mp4",
    "value": "€992",
    "size": 330,
    "label": "every month",
    "sub": "DAAD Study Scholarship · master's in Germany · 10–24 months"
  },
  "roll": {
    "clip": "b_8060931.mp4",
    "top": "PLUS",
    "prefix": "€",
    "digits": "460",
    "suffix": "",
    "size": 250,
    "label": "a year",
    "sub": "study allowance · + health insurance · travel allowance on request"
  },
  "zoom": {
    "clip": "b_7683445.mp4",
    "rect": "tuition",
    "head": "TUITION? NOT PAID",
    "sub": "DAAD won't pay it · most public unis charge none"
  },
  "catchClip": "b_7969427.mp4",
  "dates": {
    "a": {
      "label": "This round's funding starts",
      "big": "1 OCT 2027",
      "size": 150,
      "sub": "deadlines differ by country · check yours",
      "src": "DAAD scholarship database, checked 7 Dec 2026"
    },
    "b": {
      "label": "Next deadlines published",
      "big": "April–June",
      "size": 150,
      "sub": "every year · usually the same dates as the year before"
    }
  },
  "ctaClip": "b_30740060.mp4",
  "ctaFrom": 60,
  "ctaLine": "documents · deadlines · costs"
};
