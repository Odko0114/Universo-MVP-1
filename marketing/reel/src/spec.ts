export const SPEC = {
  "series": "IS IT REAL?",
  "source": "Stipendium Hungaricum (Tempus Public Foundation)",
  "sourceUrls": [
    "https://stipendiumhungaricum.hu/about/",
    "https://stipendiumhungaricum.hu/partners/",
    "https://stipendiumhungaricum.hu/news/",
    "https://stipendiumhungaricum.hu/apply/"
  ],
  "page": "https://universo-edu.com/scholarship/stipendium-hungaricum",
  "checked": "8 Dec 2026",
  "verdict": "REAL",
  "verdictSub": "Free tuition + stipend, if nominated",
  "catch": [
    "Your country must nominate you",
    "~€110/month won’t cover living",
    "Travel not covered"
  ],
  "markPaths": [
    "M21.5 38.8 L28.6 42.7 L29.7 44.9 L65 70 L70.1 72.2 L80.6 80.6 L83.8 86.3 L85.3 86.8 L85.3 127.3 L86.1 127.8 L85.3 129.5 L85.7 146.7 L84.9 148 L86.1 148.9 L88.5 158.6 L94.7 164.8 L94.3 167 L92.4 165.2 L93.5 164.8 L92.8 163.9 L88.5 163.4 L80.6 158.6 L77.5 155.1 L29.4 120.3 L21.9 111 L19.2 101.3 L20 99.1 L19.2 88.5 L20.4 81.9 L19.6 67 L18.8 67.8 L20.4 60.8 L19.6 47.1 L20.4 39.6 Z",
    "M178.5 38.8 L171.4 42.7 L170.3 44.9 L135 70 L129.9 72.2 L119.4 80.6 L116.2 86.3 L114.7 86.8 L114.7 127.3 L113.9 127.8 L114.7 129.5 L114.3 146.7 L115.1 148 L113.9 148.9 L111.5 158.6 L105.3 164.8 L105.7 167 L107.6 165.2 L106.5 164.8 L107.2 163.9 L111.5 163.4 L119.4 158.6 L122.5 155.1 L170.6 120.3 L178.1 111 L180.8 101.3 L180 99.1 L180.8 88.5 L179.6 81.9 L180.4 67 L181.2 67.8 L179.6 60.8 L180.4 47.1 L179.6 39.6 Z"
  ],
  "scenes": [
    {
      "kind": "claim",
      "say": "Free university in Hungary, plus money every month? Is it real?"
    },
    {
      "kind": "verdict",
      "say": "Real: Stipendium Hungaricum is tuition-free, with a monthly stipend."
    },
    {
      "kind": "title",
      "say": "We checked the official Stipendium Hungaricum site."
    },
    {
      "kind": "big",
      "say": "Zero tuition, at every degree level."
    },
    {
      "kind": "roll",
      "say": "Plus about 110 euros a month — HUF 43,700 — and a free dorm place or a housing contribution."
    },
    {
      "kind": "zoom",
      "say": "Over 100 countries, including India, Pakistan, Bangladesh, Nigeria and Egypt. Not Nepal."
    },
    {
      "kind": "catch",
      "say": "But your country must nominate you, the stipend won’t cover all living costs, and travel isn’t paid."
    },
    {
      "kind": "dates",
      "say": "Applications for 2027/28 open soon. Last year closed 15 January 2026; the new date isn’t announced yet."
    },
    {
      "kind": "cta",
      "say": "Full checklist free on universo-edu.com."
    },
    {
      "kind": "end",
      "say": "Send this to a friend who’s applying."
    }
  ]
} as const;

// Per-video words + footage. Everything a new reel changes lives here (and in SPEC above).
export const V = {
  "claim": {
    "clip": "b_34783228.mp4",
    "l1": "FREE UNI IN",
    "l2": "HUNGARY",
    "follow": "plus money every month?"
  },
  "slamSize": 190,
  "verdictClip": "b_34649783.mp4",
  "verdictFrom": 30,
  "titleClip": "b_7969484.mp4",
  "big": {
    "clip": "b_8060931.mp4",
    "value": "€0",
    "size": 300,
    "label": "tuition",
    "sub": "bachelor’s, master’s and PhD · for nominated students"
  },
  "roll": {
    "clip": "b_34649783.mp4",
    "top": "PLUS",
    "prefix": "~€",
    "digits": "110",
    "suffix": "",
    "size": 300,
    "label": "a month",
    "sub": "HUF 43,700 · plus a free dorm place or HUF 40,000/month for housing"
  },
  "zoom": {
    "clip": "b_7683445.mp4",
    "rect": "nationality",
    "head": "100+ COUNTRIES",
    "sub": "incl. India, Pakistan, Bangladesh, Nigeria, Egypt"
  },
  "catchClip": "b_7969427.mp4",
  "dates": {
    "a": {
      "label": "Applications for 2027/28",
      "big": "OPENING SOON",
      "size": 130,
      "sub": "the official site said on 26 Nov 2026",
      "src": "stipendiumhungaricum.hu, checked 8 Dec 2026"
    },
    "b": {
      "label": "Last year’s deadline",
      "big": "15 Jan 2026",
      "size": 120,
      "sub": "new date not announced yet · your sending partner may close earlier"
    }
  },
  "ctaClip": "b_34783228.mp4",
  "ctaFrom": 90,
  "ctaLine": "countries · stipend · steps"
};
