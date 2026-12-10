export const SPEC = {
  "series": "IS IT REAL?",
  "source": "Study in Finland",
  "sourceUrls": [
    "https://www.studyinfinland.fi/news-events/scholarship-facts",
    "https://www.studyinfinland.fi/funding-your-studies/fees-and-cost-living",
    "https://www.studyinfinland.fi/news-events/January-2027-joint-application"
  ],
  "page": "https://universo-edu.com/scholarship/finland-scholarship",
  "checked": "10 Dec 2026",
  "verdict": "FAKE",
  "verdictSub": "No such scholarship exists",
  "catch": [
    "Waivers cover tuition only",
    "Living: €900–1,200 a month",
    "€100 fee to apply (non-EU)"
  ],
  "markPaths": [
    "M21.5 38.8 L28.6 42.7 L29.7 44.9 L65 70 L70.1 72.2 L80.6 80.6 L83.8 86.3 L85.3 86.8 L85.3 127.3 L86.1 127.8 L85.3 129.5 L85.7 146.7 L84.9 148 L86.1 148.9 L88.5 158.6 L94.7 164.8 L94.3 167 L92.4 165.2 L93.5 164.8 L92.8 163.9 L88.5 163.4 L80.6 158.6 L77.5 155.1 L29.4 120.3 L21.9 111 L19.2 101.3 L20 99.1 L19.2 88.5 L20.4 81.9 L19.6 67 L18.8 67.8 L20.4 60.8 L19.6 47.1 L20.4 39.6 Z",
    "M178.5 38.8 L171.4 42.7 L170.3 44.9 L135 70 L129.9 72.2 L119.4 80.6 L116.2 86.3 L114.7 86.8 L114.7 127.3 L113.9 127.8 L114.7 129.5 L114.3 146.7 L115.1 148 L113.9 148.9 L111.5 158.6 L105.3 164.8 L105.7 167 L107.6 165.2 L106.5 164.8 L107.2 163.9 L111.5 163.4 L119.4 158.6 L122.5 155.1 L170.6 120.3 L178.1 111 L180.8 101.3 L180 99.1 L180.8 88.5 L179.6 81.9 L180.4 67 L181.2 67.8 L179.6 60.8 L180.4 47.1 L179.6 39.6 Z"
  ],
  "scenes": [
    { "kind": "claim", "say": "Fully funded Finland government scholarship? Is it real?" },
    { "kind": "verdict", "say": "Fake. The official Study in Finland site says these ads are misleading." },
    { "kind": "title", "say": "There is no Finnish government scholarship for bachelor's or master's students." },
    { "kind": "big", "say": "Zero. None." },
    { "kind": "roll", "say": "Non-EU students usually pay 9,000 to 20,000 euros a year for English-taught degrees." },
    { "kind": "zoom", "say": "What is real: some universities waive tuition. It's competitive." },
    { "kind": "catch", "say": "But waivers cover tuition only, living costs are yours, and applying costs 100 euros." },
    { "kind": "dates", "say": "The joint application is open 7 to 21 January 2027 on Studyinfo.fi." },
    { "kind": "cta", "say": "Full checklist free on universo-edu.com." },
    { "kind": "end", "say": "Send this to a friend who's applying." }
  ]
} as const;

// Per-video words + footage. Everything a new reel changes lives here (and in SPEC above).
export const V = {
  "claim": { "clip": "b_29237204.mp4", "l1": "FULLY FUNDED", "l2": "IN FINLAND", "follow": "by the Finnish government?" },
  "slamSize": 220,
  "verdictClip": "b_38948119.mp4",
  "verdictFrom": 30,
  "titleClip": "b_7969484.mp4",
  "big": { "clip": "b_36810171.mp4", "value": "0", "size": 340, "label": "scholarships", "sub": "from the Finnish government for bachelor’s or master’s students" },
  "roll": { "clip": "b_36232872.mp4", "top": "THE REAL PRICE", "prefix": "€9,000–", "digits": "20,000", "suffix": "", "size": 146, "label": "tuition a year", "sub": "typical for non-EU students, English-taught degrees" },
  "zoom": { "clip": "b_8060931.mp4", "rect": "tuition", "head": "WHAT IS REAL", "sub": "some universities waive tuition · very competitive" },
  "catchClip": "b_36713916.mp4",
  "dates": {
    "a": { "label": "Main application round", "big": "7–21 JAN 2027", "size": 122, "sub": "on Studyinfo.fi, for autumn 2027 · up to 6 programmes", "src": "studyinfinland.fi, checked 10 Dec 2026" },
    "b": { "label": "Tuition waivers", "big": "each university decides", "size": 92, "sub": "ask your university when you apply" }
  },
  "ctaClip": "b_37149041.mp4",
  "ctaFrom": 90,
  "ctaLine": "waivers · costs · steps"
};
