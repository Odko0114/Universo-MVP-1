export const SPEC = {
  "series": "IS IT REAL?",
  "source": "Campus France",
  "sourceUrls": [
    "https://www.campusfrance.org/en/france-excellence-eiffel-scholarship-program",
    "https://www.campusfrance.org/en/the-france-excellence-eiffel-scholarship-program"
  ],
  "page": "https://universo-edu.com/scholarship/eiffel-excellence-scholarship",
  "checked": "9 Dec 2026",
  "verdict": "REAL",
  "verdictSub": "But your university must apply for you",
  "catch": [
    "You can’t apply yourself",
    "Tuition is not covered",
    "Max age 29 (PhD: 35)"
  ],
  "markPaths": [
    "M21.5 38.8 L28.6 42.7 L29.7 44.9 L65 70 L70.1 72.2 L80.6 80.6 L83.8 86.3 L85.3 86.8 L85.3 127.3 L86.1 127.8 L85.3 129.5 L85.7 146.7 L84.9 148 L86.1 148.9 L88.5 158.6 L94.7 164.8 L94.3 167 L92.4 165.2 L93.5 164.8 L92.8 163.9 L88.5 163.4 L80.6 158.6 L77.5 155.1 L29.4 120.3 L21.9 111 L19.2 101.3 L20 99.1 L19.2 88.5 L20.4 81.9 L19.6 67 L18.8 67.8 L20.4 60.8 L19.6 47.1 L20.4 39.6 Z",
    "M178.5 38.8 L171.4 42.7 L170.3 44.9 L135 70 L129.9 72.2 L119.4 80.6 L116.2 86.3 L114.7 86.8 L114.7 127.3 L113.9 127.8 L114.7 129.5 L114.3 146.7 L115.1 148 L113.9 148.9 L111.5 158.6 L105.3 164.8 L105.7 167 L107.6 165.2 L106.5 164.8 L107.2 163.9 L111.5 163.4 L119.4 158.6 L122.5 155.1 L170.6 120.3 L178.1 111 L180.8 101.3 L180 99.1 L180.8 88.5 L179.6 81.9 L180.4 67 L181.2 67.8 L179.6 60.8 L180.4 47.1 L179.6 39.6 Z"
  ],
  "scenes": [
    { "kind": "claim", "say": "1,200 euros a month to study in France? Is it real?" },
    { "kind": "verdict", "say": "Real: the France Excellence Eiffel scholarship from the French foreign ministry." },
    { "kind": "title", "say": "We checked Campus France's official pages." },
    { "kind": "big", "say": "1,200 euros a month for master's students, from January 2026." },
    { "kind": "roll", "say": "And 2,000 euros a month at PhD level, plus travel, insurance and help finding housing." },
    { "kind": "zoom", "say": "Age limit: up to 29 for master's, up to 35 for PhD." },
    { "kind": "catch", "say": "But you can't apply yourself — a French institution applies for you. Tuition isn't covered." },
    { "kind": "dates", "say": "Campus France must receive institutions' applications by 6 January 2027. Your university's own deadline is earlier. Results from 12 April 2027." },
    { "kind": "cta", "say": "Full checklist free on universo-edu.com." },
    { "kind": "end", "say": "Send this to a friend who's applying." }
  ]
} as const;

// Per-video words + footage. Everything a new reel changes lives here (and in SPEC above).
export const V = {
  "claim": { "clip": "b_29509593.mp4", "l1": "€1,200 A MONTH", "l2": "IN FRANCE", "follow": "from the French government?" },
  "slamSize": 190,
  "verdictClip": "b_35640368.mp4",
  "verdictFrom": 30,
  "titleClip": "b_7969484.mp4",
  "big": { "clip": "b_31402662.mp4", "value": "€1,200", "size": 250, "label": "a month", "sub": "master’s students · from January 2026 · tuition not included" },
  "roll": { "clip": "b_32382194.mp4", "top": "AT PHD LEVEL", "prefix": "€", "digits": "2,000", "suffix": "", "size": 260, "label": "a month", "sub": "plus travel, insurance and help finding housing" },
  "zoom": { "clip": "b_8060931.mp4", "rect": "age", "head": "AGE LIMIT", "sub": "up to 29 for master’s · up to 35 for PhD" },
  "catchClip": "b_7969427.mp4",
  "dates": {
    "a": { "label": "Campus France deadline", "big": "6 JAN 2027", "size": 130, "sub": "for institutions · your university closes earlier", "src": "campusfrance.org, checked 9 Dec 2026" },
    "b": { "label": "Results", "big": "from 12 Apr 2027", "size": 110, "sub": "ask the university’s international office now" }
  },
  "ctaClip": "b_29509593.mp4",
  "ctaFrom": 90,
  "ctaLine": "who qualifies · stipend · steps"
};
