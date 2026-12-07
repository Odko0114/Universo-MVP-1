export const SPEC = {
  "series": "IS IT REAL?",
  "source": "Study in NL (Nuffic)",
  "sourceUrls": [
    "https://www.studyinnl.org/finances/nl-scholarship"
  ],
  "page": "https://universo-edu.com/scholarship/holland-scholarship",
  "checked": "7 Dec 2026",
  "verdict": "HALF TRUE",
  "verdictSub": "€5,000 once, not full funding",
  "catch": [
    "Paid once, first year only",
    "Tuition not covered",
    "Each uni: own deadline"
  ],
  "markPaths": [
    "M21.5 38.8 L28.6 42.7 L29.7 44.9 L65 70 L70.1 72.2 L80.6 80.6 L83.8 86.3 L85.3 86.8 L85.3 127.3 L86.1 127.8 L85.3 129.5 L85.7 146.7 L84.9 148 L86.1 148.9 L88.5 158.6 L94.7 164.8 L94.3 167 L92.4 165.2 L93.5 164.8 L92.8 163.9 L88.5 163.4 L80.6 158.6 L77.5 155.1 L29.4 120.3 L21.9 111 L19.2 101.3 L20 99.1 L19.2 88.5 L20.4 81.9 L19.6 67 L18.8 67.8 L20.4 60.8 L19.6 47.1 L20.4 39.6 Z",
    "M178.5 38.8 L171.4 42.7 L170.3 44.9 L135 70 L129.9 72.2 L119.4 80.6 L116.2 86.3 L114.7 86.8 L114.7 127.3 L113.9 127.8 L114.7 129.5 L114.3 146.7 L115.1 148 L113.9 148.9 L111.5 158.6 L105.3 164.8 L105.7 167 L107.6 165.2 L106.5 164.8 L107.2 163.9 L111.5 163.4 L119.4 158.6 L122.5 155.1 L170.6 120.3 L178.1 111 L180.8 101.3 L180 99.1 L180.8 88.5 L179.6 81.9 L180.4 67 L181.2 67.8 L179.6 60.8 L180.4 47.1 L179.6 39.6 Z"
  ],
  "scenes": [
    {
      "kind": "claim",
      "say": "The Netherlands gives you 5,000 euros to study? Is it real?"
    },
    {
      "kind": "verdict",
      "say": "Half true: 5,000 euros once, not full funding."
    },
    {
      "kind": "title",
      "say": "We checked the official Study in NL page."
    },
    {
      "kind": "big",
      "say": "5,000 euros, paid once, in your first year."
    },
    {
      "kind": "roll",
      "say": "33 Dutch universities take part for 2027-28."
    },
    {
      "kind": "zoom",
      "say": "Only students from outside the EEA, without a Dutch degree."
    },
    {
      "kind": "catch",
      "say": "Paid once, tuition not covered, and each university has its own deadline."
    },
    {
      "kind": "dates",
      "say": "Applications for 2027-28 are open now. Deadlines are on each university's site."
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
    "clip": "b_40319833.mp4",
    "l1": "DUTCH UNIS GIVE",
    "l2": "YOU €5,000",
    "follow": "to study there?"
  },
  "slamSize": 140,
  "verdictClip": "b_34704498.mp4",
  "verdictFrom": 60,
  "titleClip": "b_7969484.mp4",
  "big": {
    "clip": "b_40319680.mp4",
    "value": "€5,000",
    "size": 250,
    "label": "paid once",
    "sub": "in your first year · bachelor's or master's · not full tuition"
  },
  "roll": {
    "clip": "b_34704498.mp4",
    "top": "AT",
    "prefix": "",
    "digits": "33",
    "suffix": "",
    "size": 300,
    "label": "universities",
    "sub": "in the Netherlands · 10 research + 23 applied sciences · 2027-28"
  },
  "zoom": {
    "clip": "b_7683445.mp4",
    "rect": "nationality",
    "head": "NON-EEA ONLY",
    "sub": "and no degree from a Dutch institution yet"
  },
  "catchClip": "b_7969427.mp4",
  "dates": {
    "a": {
      "label": "Applications for 2027-28",
      "big": "OPEN NOW",
      "size": 150,
      "sub": "at each participating university",
      "src": "studyinnl.org, checked 7 Dec 2026"
    },
    "b": {
      "label": "Deadline",
      "big": "per university",
      "size": 130,
      "sub": "check the page of the university you apply to"
    }
  },
  "ctaClip": "b_40319833.mp4",
  "ctaFrom": 90,
  "ctaLine": "universities · rules · steps"
};
