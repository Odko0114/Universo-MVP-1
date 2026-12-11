"use strict";

/**
 * Seed data: 40 real mid-sized European universities.
 *
 * ACCURACY NOTE (read before any public launch):
 *  - name / country / city / application_link are real, best-effort official values.
 *  - tuition_range, estimated_living_cost, application_deadline and
 *    acceptance_requirements are REALISTIC ESTIMATES, not verified facts. Fees and
 *    deadlines change yearly and differ for EU/EEA vs. non-EU students.
 *  => Every record carries `data_verified: false`. Verify against each university's
 *     official page before showing these numbers to real students.
 *  => ENFORCED since 2026-12-08 (lib/dataset.js): tuition, application_deadline and
 *     acceptance_requirements are shown to students ONLY when `sources.<tuition|
 *     deadline|requirements>` names the official page they were checked on. Add the
 *     URL + a `// Checked YYYY-MM-DD` comment when you verify a field.
 *
 * Field shapes:
 *  tuition_range:        { min, max, currency, period, note }  // per international student
 *  estimated_living_cost:{ min, max, currency, period }
 *  language_of_instruction / degree_levels / programs_offered / fields_of_study: arrays
 */

const EUR = "EUR";

// Broad, filterable field-of-study categories (kept consistent across records).
const F = {
  ENG: "Engineering & Technology",
  CS: "Computer Science & IT",
  BIZ: "Business & Economics",
  SCI: "Natural Sciences",
  MED: "Medicine & Health",
  SOC: "Social Sciences",
  HUM: "Humanities & Arts",
  LAW: "Law",
};

const universities = [
  {
    id: "tum",
    name: "Technical University of Munich",
    country: "Germany",
    city: "Munich",
    short_description:
      "A leading European research university with strengths across engineering, natural sciences, medicine and management.",
    programs_offered: [
      "Computer Science",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Physics",
      "Management & Technology",
      "Data Engineering & Analytics",
    ],
    fields_of_study: [F.ENG, F.CS, F.SCI, F.BIZ, F.MED],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "German"],
    // Checked 2026-12-06 on tum.de/en/studies/fees/tuition. Year = 2 semesters.
    tuition_range: {
      min: 4000,
      max: 13600,
      currency: EUR,
      period: "year",
      note: "Non-EU/EEA students who start from winter 2024/25 pay tuition: bachelor's usually €2,000 or €3,000 per semester, master's usually €4,000 or €6,000 per semester (exact figure on each programme page). New students from winter 2027/28: €2,300/€3,400 (bachelor's) and €4,600/€6,800 (master's). EU/EEA citizens pay no tuition. A semester fee is charged on top.",
    },
    sources: { tuition: "https://www.tum.de/en/studies/fees/tuition" },
    last_verified_at: "2026-12-06",
    estimated_living_cost: {
      min: 1100,
      max: 1600,
      currency: EUR,
      period: "month",
    },
    application_deadline: "May 31 (winter intake) / Nov 30 (summer intake)",
    acceptance_requirements:
      "Recognised secondary/bachelor degree, proof of English (IELTS 6.5 / TOEFL 88) and/or German (DSH/TestDaF) depending on program.",
    application_link: "https://www.tum.de/en/studies/application",
    data_verified: false,
  },
  {
    id: "uni-freiburg",
    name: "University of Freiburg",
    country: "Germany",
    city: "Freiburg",
    short_description:
      "One of Germany’s oldest research universities, strong in the humanities, life sciences and sustainability.",
    programs_offered: [
      "Environmental Sciences",
      "Biology",
      "Liberal Arts and Sciences",
      "Computer Science",
      "Economics",
      "Medicine",
    ],
    fields_of_study: [F.SCI, F.HUM, F.CS, F.BIZ, F.MED],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "German"],
    tuition_range: {
      min: 3000,
      max: 3000,
      currency: EUR,
      period: "year",
      note: "Non-EU/EEA students pay €1,500 per semester (Baden-Württemberg state law). EU/EEA citizens pay no tuition. Everyone pays the €190 semester fee.",
    },
    sources: {
      tuition:
        "https://uni-freiburg.de/en/studies/during-your-studies/semester-fees-and-tuition/",
    },
    last_verified_at: "2026-12-06",
    estimated_living_cost: {
      min: 950,
      max: 1400,
      currency: EUR,
      period: "month",
    },
    application_deadline: "July 15 (winter) / Jan 15 (summer)",
    acceptance_requirements:
      "Recognised secondary/bachelor qualification, language proof (English or German depending on program).",
    application_link: "https://www.uni-freiburg.de/en/studies/application",
    data_verified: false,
  },
  {
    id: "uni-mannheim",
    name: "University of Mannheim",
    country: "Germany",
    city: "Mannheim",
    short_description:
      "Germany’s top-ranked business and economics school, with strong social sciences and a compact baroque-palace campus.",
    programs_offered: [
      "Business Administration",
      "Economics",
      "Political Science",
      "Sociology",
      "Business Informatics",
      "Data Science",
    ],
    fields_of_study: [F.BIZ, F.SOC, F.CS],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "German"],
    tuition_range: {
      min: 3000,
      max: 3000,
      currency: EUR,
      period: "year",
      note: "Non-EU/EEA students pay €1,500 per semester on top of the semester fee (Baden-Württemberg state law). EU/EEA citizens are exempt.",
    },
    sources: {
      tuition:
        "https://www.uni-mannheim.de/en/academics/coming-to-mannheim/international-students/prior-to-your-arrival/tuition-fees-for-international-students/",
    },
    last_verified_at: "2026-12-06",
    estimated_living_cost: {
      min: 950,
      max: 1400,
      currency: EUR,
      period: "month",
    },
    application_deadline: "May 31 (winter) / Nov 30 (summer)",
    acceptance_requirements:
      "Recognised prior degree, English proof (IELTS 6.5 typical) for English-taught tracks.",
    application_link: "https://www.uni-mannheim.de/en/academics/application/",
    data_verified: false,
  },
  {
    id: "uni-konstanz",
    name: "University of Konstanz",
    country: "Germany",
    city: "Konstanz",
    short_description:
      "A research-intensive university on Lake Constance, known for a strong graduate school culture and international outlook.",
    programs_offered: [
      "Life Sciences",
      "Psychology",
      "Computer & Information Science",
      "Economics",
      "Chemistry",
      "Political Science",
    ],
    fields_of_study: [F.SCI, F.SOC, F.CS, F.BIZ],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "German"],
    tuition_range: {
      min: 3000,
      max: 3000,
      currency: EUR,
      period: "year",
      note: "Non-EU/EEA students pay €1,500 per semester for bachelor's and consecutive master's programmes (Baden-Württemberg state law). EU/EEA citizens and doctoral students are exempt. Other semester fees apply on top.",
    },
    sources: {
      tuition:
        "https://uni-konstanz.de/fr/study/study-essentials/finances/tuition-fees/fees-for-international-students-and-for-second-degree-studies",
    },
    last_verified_at: "2026-12-06",
    estimated_living_cost: {
      min: 950,
      max: 1400,
      currency: EUR,
      period: "month",
    },
    application_deadline: "July 15 (winter) / Jan 15 (summer)",
    acceptance_requirements:
      "Recognised qualification, English and/or German proof depending on program.",
    application_link: "https://www.uni-konstanz.de/en/study/",
    data_verified: false,
  },
  {
    id: "tu-dortmund",
    name: "TU Dortmund University",
    country: "Germany",
    city: "Dortmund",
    short_description:
      "A technical university in the Ruhr region combining engineering and natural sciences with strong statistics and data programs.",
    programs_offered: [
      "Data Science",
      "Mechanical Engineering",
      "Statistics",
      "Computer Science",
      "Logistics",
      "Physics",
    ],
    fields_of_study: [F.ENG, F.CS, F.SCI],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "German"],
    tuition_range: {
      min: 0,
      max: 0,
      currency: EUR,
      period: "year",
      note: "No tuition fee. Every student pays a semester contribution: €321 in summer 2026, most of it the public-transport ticket.",
    },
    sources: {
      tuition:
        "https://www.tu-dortmund.de/storages/tu_website/Dezernat_4/Dez._4.2/Vordrucke/Im_Studium/SoSe26Merkblatt.englisch.pdf",
    },
    last_verified_at: "2026-12-06",
    estimated_living_cost: {
      min: 900,
      max: 1300,
      currency: EUR,
      period: "month",
    },
    application_deadline: "July 15 (winter) / Jan 15 (summer)",
    acceptance_requirements:
      "Recognised qualification; German proof for German-taught tracks, English proof for English tracks.",
    application_link: "https://www.tu-dortmund.de/en/studies/application/",
    data_verified: false,
  },
  {
    id: "maastricht",
    name: "Maastricht University",
    country: "Netherlands",
    city: "Maastricht",
    short_description:
      "The Netherlands’ most international university, famous for Problem-Based Learning and a huge share of English-taught programs.",
    programs_offered: [
      "International Business",
      "European Studies",
      "Data Science & AI",
      "Psychology",
      "Economics",
      "International Law",
    ],
    fields_of_study: [F.BIZ, F.SOC, F.CS, F.LAW],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English"],
    tuition_range: {
      min: 2500,
      max: 16000,
      currency: EUR,
      period: "year",
      note: "EU/EEA ~€2,500 statutory; non-EU/EEA ~€9,000–16,000 depending on program.",
    },
    estimated_living_cost: {
      min: 900,
      max: 1300,
      currency: EUR,
      period: "month",
    },
    application_deadline: "May 1 (most Bachelors) — varies by program",
    acceptance_requirements:
      "Secondary/bachelor diploma, English proof (IELTS 6.5 / TOEFL 90). Some programs require a selection procedure.",
    application_link: "https://www.maastrichtuniversity.nl/education/how-apply",
    data_verified: false,
  },
  {
    id: "tilburg",
    name: "Tilburg University",
    country: "Netherlands",
    city: "Tilburg",
    short_description:
      "A specialist in economics, business, law and social sciences with a strong reputation for research quality.",
    programs_offered: [
      "Economics",
      "Business Administration",
      "Data Science",
      "Law",
      "Psychology",
      "Cognitive Science & AI",
    ],
    fields_of_study: [F.BIZ, F.LAW, F.SOC, F.CS],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English"],
    tuition_range: {
      min: 2500,
      max: 13500,
      currency: EUR,
      period: "year",
      note: "EU/EEA ~€2,500 statutory; non-EU/EEA ~€9,000–13,500.",
    },
    estimated_living_cost: {
      min: 850,
      max: 1250,
      currency: EUR,
      period: "month",
    },
    application_deadline: "May 1 (EU) / Apr 1 (non-EU) — varies by program",
    acceptance_requirements:
      "Relevant prior diploma, English proof (IELTS 6.5). Bachelors may require specific subjects.",
    application_link: "https://www.tilburguniversity.edu/education/apply",
    data_verified: false,
  },
  {
    id: "radboud",
    name: "Radboud University",
    country: "Netherlands",
    city: "Nijmegen",
    short_description:
      "A comprehensive research university with a green campus, strong in cognitive neuroscience, science and the humanities.",
    programs_offered: [
      "Artificial Intelligence",
      "Biology",
      "Psychology",
      "Business Administration",
      "Molecular Life Sciences",
      "International Relations",
    ],
    fields_of_study: [F.CS, F.SCI, F.SOC, F.BIZ],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Dutch"],
    tuition_range: {
      min: 2500,
      max: 15000,
      currency: EUR,
      period: "year",
      note: "EU/EEA ~€2,500 statutory; non-EU/EEA ~€10,000–15,000.",
    },
    estimated_living_cost: {
      min: 850,
      max: 1250,
      currency: EUR,
      period: "month",
    },
    application_deadline: "May 1 (EU) / Apr 1 (non-EU) — varies by program",
    acceptance_requirements:
      "Recognised diploma, English proof (IELTS 6.5 / TOEFL 90).",
    application_link: "https://www.ru.nl/en/education/apply-and-enrol",
    data_verified: false,
  },
  {
    id: "twente",
    name: "University of Twente",
    country: "Netherlands",
    city: "Enschede",
    short_description:
      "A technology-focused campus university blending engineering with social sciences and a strong entrepreneurial culture.",
    programs_offered: [
      "Computer Science",
      "Electrical Engineering",
      "Industrial Engineering & Management",
      "Applied Physics",
      "Biomedical Engineering",
      "Communication Science",
    ],
    fields_of_study: [F.ENG, F.CS, F.SCI, F.BIZ],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English"],
    tuition_range: {
      min: 2500,
      max: 16000,
      currency: EUR,
      period: "year",
      note: "EU/EEA ~€2,500 statutory; non-EU/EEA ~€11,000–16,000.",
    },
    estimated_living_cost: {
      min: 850,
      max: 1200,
      currency: EUR,
      period: "month",
    },
    application_deadline: "May 1 (EU) / May 1 non-EU — varies by program",
    acceptance_requirements:
      "Recognised diploma with strong maths for tech programs, English proof (IELTS 6.5).",
    application_link: "https://www.utwente.nl/en/education/apply/",
    data_verified: false,
  },
  {
    id: "tue",
    name: "Eindhoven University of Technology",
    country: "Netherlands",
    city: "Eindhoven",
    short_description:
      "A top European tech university at the heart of the Brainport innovation hub, close to industry (ASML, Philips).",
    programs_offered: [
      "Computer Science & Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Data Science",
      "Industrial Design",
      "Applied Physics",
    ],
    fields_of_study: [F.ENG, F.CS, F.SCI],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English"],
    tuition_range: {
      min: 2500,
      max: 17000,
      currency: EUR,
      period: "year",
      note: "EU/EEA ~€2,500 statutory; non-EU/EEA ~€11,500–17,000.",
    },
    estimated_living_cost: {
      min: 900,
      max: 1300,
      currency: EUR,
      period: "month",
    },
    application_deadline: "May 1 (EU) / Apr 1 (non-EU)",
    acceptance_requirements:
      "Recognised diploma with maths/physics, English proof (IELTS 6.5 / TOEFL 90).",
    application_link:
      "https://www.tue.nl/en/education/studying-at-tue/admission-and-enrollment",
    data_verified: false,
  },
  {
    id: "unistra",
    name: "University of Strasbourg",
    country: "France",
    city: "Strasbourg",
    short_description:
      "A large, historic French research university with Nobel-winning science and a strong European/cross-border focus.",
    programs_offered: [
      "Chemistry",
      "Physics",
      "European Studies",
      "Business",
      "Computer Science",
      "Biotechnology",
    ],
    fields_of_study: [F.SCI, F.SOC, F.BIZ, F.CS],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["French", "English"],
    tuition_range: {
      min: 2770,
      max: 3770,
      currency: EUR,
      period: "year",
      note: "Non-EU differentiated fees ~€2,770 (Licence) / €3,770 (Master); EU/EEA far lower.",
    },
    estimated_living_cost: {
      min: 900,
      max: 1300,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Varies — via Campus France / Études en France for non-EU (typically Dec–Mar)",
    acceptance_requirements:
      "Recognised qualification; French proof (DELF/DALF B2) for French tracks, English proof for English Masters.",
    application_link: "https://www.unistra.fr/en/study/applying-and-enrolling",
    data_verified: false,
  },
  {
    id: "uga-grenoble",
    name: "Grenoble Alpes University",
    country: "France",
    city: "Grenoble",
    short_description:
      "A major science and technology university in the Alps, strong in physics, computer science and engineering.",
    programs_offered: [
      "Computer Science",
      "Physics",
      "Applied Mathematics",
      "Engineering",
      "Environmental Science",
      "Economics",
    ],
    fields_of_study: [F.CS, F.SCI, F.ENG, F.BIZ],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["French", "English"],
    tuition_range: {
      min: 2770,
      max: 3770,
      currency: EUR,
      period: "year",
      note: "Non-EU differentiated fees; EU/EEA far lower. Many English Masters at standard rate.",
    },
    estimated_living_cost: {
      min: 850,
      max: 1250,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Varies — Campus France for non-EU (typically Dec–Mar)",
    acceptance_requirements:
      "Recognised qualification, language proof (French or English depending on program).",
    application_link:
      "https://www.univ-grenoble-alpes.fr/education/how-to-apply/",
    data_verified: false,
  },
  {
    id: "umontpellier",
    name: "University of Montpellier",
    country: "France",
    city: "Montpellier",
    short_description:
      "One of the world’s oldest universities, particularly strong in ecology, biology, medicine and chemistry.",
    programs_offered: [
      "Biology & Ecology",
      "Medicine",
      "Chemistry",
      "Computer Science",
      "Law",
      "Pharmacy",
    ],
    fields_of_study: [F.SCI, F.MED, F.CS, F.LAW],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["French", "English"],
    tuition_range: {
      min: 2770,
      max: 3770,
      currency: EUR,
      period: "year",
      note: "Non-EU differentiated fees; EU/EEA far lower.",
    },
    estimated_living_cost: {
      min: 850,
      max: 1250,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Varies — Campus France for non-EU (typically Dec–Mar)",
    acceptance_requirements:
      "Recognised qualification; French proof for most tracks, English proof for English Masters.",
    application_link: "https://www.umontpellier.fr/en/formation",
    data_verified: false,
  },
  {
    id: "insa-lyon",
    name: "INSA Lyon",
    country: "France",
    city: "Lyon",
    short_description:
      "A top French public engineering “grande école” with a 5-year integrated engineering degree and strong industry ties.",
    programs_offered: [
      "Mechanical Engineering",
      "Computer Science",
      "Biosciences",
      "Civil Engineering",
      "Electrical Engineering",
      "Energy & Environment",
    ],
    fields_of_study: [F.ENG, F.CS, F.SCI],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["French", "English"],
    // Checked 2026-12-11 on insa-lyon.fr (droits d'inscription, 2026-2027, engineering degree).
    tuition_range: {
      min: 2895,
      max: 3941,
      currency: EUR,
      period: "year",
      note: "2026-27, 5-year engineering degree: non-EU students pay €2,895 a year in years 1–2 and €3,941 in years 3–5, plus the €105 student-life contribution (CVEC). French/EU students pay €630. Apprenticeship tracks cost €0 in fees, and French-government or CROUS scholarship holders pay nothing. International master's programmes set their own terms. Amounts can change each year.",
    },
    sources: {
      tuition:
        "https://www.insa-lyon.fr/fr/le-cursus-ingenieur/droits-dinscription-et-contribution-vie-etudiante-et-de-campus",
    },
    last_verified_at: "2026-12-11",
    estimated_living_cost: {
      min: 850,
      max: 1250,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Jan–Mar for international admissions (varies by track)",
    acceptance_requirements:
      "Strong maths/science background; French (B2) for French track or English proof for English track.",
    application_link: "https://www.insa-lyon.fr/en/admissions",
    data_verified: false,
  },
  {
    id: "sciences-po",
    name: "Sciences Po",
    country: "France",
    city: "Paris",
    short_description:
      "A world-renowned specialist in the social sciences — politics, international affairs, law, economics and journalism.",
    programs_offered: [
      "Political Science",
      "International Affairs",
      "Economics",
      "Law",
      "Public Policy",
      "Journalism",
    ],
    fields_of_study: [F.SOC, F.LAW, F.BIZ, F.HUM],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "French"],
    tuition_range: {
      min: 0,
      max: 19000,
      currency: EUR,
      period: "year",
      note: "Income-based sliding scale; €0 for lower incomes up to ~€14,000–19,000 for non-EU top bracket.",
    },
    estimated_living_cost: {
      min: 1200,
      max: 1800,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Varies — typically Dec–Feb for main intake",
    acceptance_requirements:
      "Competitive selection: academic record, essays/interview, English (and sometimes French) proof.",
    application_link: "https://www.sciencespo.fr/admissions/en",
    data_verified: false,
  },
  {
    id: "upf",
    name: "Pompeu Fabra University",
    country: "Spain",
    city: "Barcelona",
    short_description:
      "A young, highly-ranked public university in Barcelona, strong in economics, communication and biomedicine.",
    programs_offered: [
      "Economics",
      "Business Administration",
      "Political Science",
      "Biomedical Sciences",
      "Computer Engineering",
      "Communication",
    ],
    fields_of_study: [F.BIZ, F.SOC, F.SCI, F.CS],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["Spanish", "Catalan", "English"],
    tuition_range: {
      min: 2500,
      max: 6000,
      currency: EUR,
      period: "year",
      note: "Public per-credit fees; non-EU pay more. English Masters vary.",
    },
    estimated_living_cost: {
      min: 1000,
      max: 1500,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Varies — pre-registration typically Jun–Jul for Bachelors",
    acceptance_requirements:
      "University entrance qualification; language proof (Spanish/Catalan or English depending on program).",
    application_link: "https://www.upf.edu/web/graus/admissions",
    data_verified: false,
  },
  {
    id: "uam-madrid",
    name: "Autonomous University of Madrid",
    country: "Spain",
    city: "Madrid",
    short_description:
      "A leading Spanish public research university with a strong science campus and highly rated law and economics faculties.",
    programs_offered: [
      "Law",
      "Economics",
      "Biology",
      "Physics",
      "Medicine",
      "Computer Engineering",
    ],
    fields_of_study: [F.LAW, F.BIZ, F.SCI, F.MED, F.CS],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["Spanish", "English"],
    tuition_range: {
      min: 1500,
      max: 6000,
      currency: EUR,
      period: "year",
      note: "Public per-credit fees; non-EU rates higher in some Masters.",
    },
    estimated_living_cost: {
      min: 1000,
      max: 1500,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Varies — typically Jun–Jul pre-registration",
    acceptance_requirements:
      "Entrance qualification (UNEDasiss for internationals); Spanish proof (B2+) for Spanish tracks.",
    application_link: "https://www.uam.es/uam/en/admision",
    data_verified: false,
  },
  {
    id: "unav",
    name: "University of Navarra",
    country: "Spain",
    city: "Pamplona",
    short_description:
      "A private research university known for medicine, communication and business, with strong graduate employability.",
    programs_offered: [
      "Medicine",
      "Business Administration",
      "Communication",
      "Architecture",
      "Pharmacy",
      "Data Science",
    ],
    fields_of_study: [F.MED, F.BIZ, F.HUM, F.CS],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["Spanish", "English"],
    tuition_range: {
      min: 9000,
      max: 15000,
      currency: EUR,
      period: "year",
      note: "Private university — fees notably higher than public options.",
    },
    estimated_living_cost: {
      min: 900,
      max: 1300,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Rolling — early application encouraged (autumn–spring)",
    acceptance_requirements:
      "Entrance exams/interviews for competitive programs; language proof as required.",
    application_link: "https://www.unav.edu/en/admission",
    data_verified: false,
  },
  {
    id: "deusto",
    name: "University of Deusto",
    country: "Spain",
    city: "Bilbao",
    short_description:
      "A private Jesuit university in the Basque Country, strong in business, law and international relations.",
    programs_offered: [
      "International Business",
      "Law",
      "International Relations",
      "Psychology",
      "Engineering",
      "Communication",
    ],
    fields_of_study: [F.BIZ, F.LAW, F.SOC, F.ENG],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["Spanish", "English"],
    tuition_range: {
      min: 8000,
      max: 13000,
      currency: EUR,
      period: "year",
      note: "Private university fees.",
    },
    estimated_living_cost: {
      min: 850,
      max: 1250,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Rolling — autumn–spring for following academic year",
    acceptance_requirements:
      "Entrance qualification; language proof (Spanish or English depending on program).",
    application_link: "https://www.deusto.es/en/home/study/admission",
    data_verified: false,
  },
  {
    id: "unitn",
    name: "University of Trento",
    country: "Italy",
    city: "Trento",
    short_description:
      "A consistently top-ranked Italian public university in the Alps, strong in physics, CS and cognitive science.",
    programs_offered: [
      "Computer Science",
      "Physics",
      "Cognitive Science",
      "International Management",
      "Mathematics",
      "Data Science",
    ],
    fields_of_study: [F.CS, F.SCI, F.BIZ, F.SOC],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["Italian", "English"],
    tuition_range: {
      min: 200,
      max: 4000,
      currency: EUR,
      period: "year",
      note: "Income-based (ISEE) fees; strong scholarship/fee-waiver options for internationals.",
    },
    estimated_living_cost: {
      min: 750,
      max: 1150,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Varies — international Master calls typically close Feb–Apr",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.0–6.5) for English tracks.",
    application_link: "https://www.unitn.it/en/apply",
    data_verified: false,
  },
  {
    id: "unipv",
    name: "University of Pavia",
    country: "Italy",
    city: "Pavia",
    short_description:
      "A historic university near Milan with a lively international community and residential college tradition.",
    programs_offered: [
      "Medicine",
      "Electrical Engineering",
      "Economics",
      "Biotechnology",
      "Computer Engineering",
      "Political Science",
    ],
    fields_of_study: [F.MED, F.ENG, F.BIZ, F.SCI, F.CS],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["Italian", "English"],
    tuition_range: {
      min: 200,
      max: 4000,
      currency: EUR,
      period: "year",
      note: "Income-based (ISEE) fees; scholarships and fee waivers available.",
    },
    estimated_living_cost: {
      min: 750,
      max: 1150,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Varies — international admissions typically Jan–Apr",
    acceptance_requirements:
      "Recognised qualification; English proof for English-taught programs.",
    application_link: "https://web.unipv.it/en/apply/",
    data_verified: false,
  },
  {
    id: "polimi",
    name: "Politecnico di Milano",
    country: "Italy",
    city: "Milan",
    short_description:
      "Italy’s premier technical university and a top-ranked European school for engineering, design and architecture.",
    programs_offered: [
      "Mechanical Engineering",
      "Computer Science & Engineering",
      "Architecture",
      "Design",
      "Management Engineering",
      "Electronics",
    ],
    fields_of_study: [F.ENG, F.CS, F.HUM, F.BIZ],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["Italian", "English"],
    tuition_range: {
      min: 900,
      max: 4000,
      currency: EUR,
      period: "year",
      note: "Income-based fees (~€900 min, ~€3,900 max); non-EU flat brackets apply.",
    },
    estimated_living_cost: {
      min: 1000,
      max: 1500,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Varies — non-EU rounds typically close Nov–Apr",
    acceptance_requirements:
      "Strong maths background, portfolio for design/architecture, English proof (IELTS 6.0+).",
    application_link:
      "https://www.polimi.it/en/prospective-students/admissions",
    data_verified: false,
  },
  {
    id: "unive",
    name: "Ca' Foscari University of Venice",
    country: "Italy",
    city: "Venice",
    short_description:
      "A distinctive university in Venice, strong in economics, languages, humanities and sustainability.",
    programs_offered: [
      "Economics",
      "Language Sciences",
      "Global Development",
      "Computer Science",
      "Environmental Sciences",
      "Cultural Heritage",
    ],
    fields_of_study: [F.BIZ, F.HUM, F.SOC, F.CS, F.SCI],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["Italian", "English"],
    tuition_range: {
      min: 200,
      max: 3600,
      currency: EUR,
      period: "year",
      note: "Income-based (ISEE) fees; scholarships available.",
    },
    estimated_living_cost: {
      min: 900,
      max: 1350,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Varies — international calls typically Jan–Apr",
    acceptance_requirements:
      "Recognised qualification; English proof for English tracks, Italian for Italian tracks.",
    application_link: "https://www.unive.it/pag/9284/",
    data_verified: false,
  },
  {
    id: "unibz",
    name: "Free University of Bozen-Bolzano",
    country: "Italy",
    city: "Bolzano",
    short_description:
      "A trilingual (Italian/German/English) university in the Dolomites with strong ties to regional industry.",
    programs_offered: [
      "Economics & Management",
      "Computer Science",
      "Design & Art",
      "Agricultural Sciences",
      "Engineering",
      "Tourism Management",
    ],
    fields_of_study: [F.BIZ, F.CS, F.HUM, F.SCI, F.ENG],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "German", "Italian"],
    tuition_range: {
      min: 1350,
      max: 1900,
      currency: EUR,
      period: "year",
      note: "Roughly €1,350–1,900/yr including regional tax; scholarships available.",
    },
    estimated_living_cost: {
      min: 850,
      max: 1250,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Varies — admissions typically Feb–Jul (trilingual entry exam for some)",
    acceptance_requirements:
      "Recognised qualification and proof of the relevant languages (often two of EN/DE/IT).",
    application_link: "https://www.unibz.it/en/applicants/",
    data_verified: false,
  },
  {
    id: "uantwerpen",
    name: "University of Antwerp",
    country: "Belgium",
    city: "Antwerp",
    short_description:
      "A comprehensive Flemish research university strong in biomedical sciences, business and social sciences.",
    programs_offered: [
      "Biomedical Sciences",
      "Business Economics",
      "Computer Science",
      "Development Studies",
      "Bioengineering",
      "Law",
    ],
    fields_of_study: [F.MED, F.BIZ, F.CS, F.SOC, F.LAW],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Dutch"],
    tuition_range: {
      min: 1000,
      max: 6000,
      currency: EUR,
      period: "year",
      note: "EU ~€1,000; non-EU ~€3,500–6,000 depending on program.",
    },
    estimated_living_cost: {
      min: 900,
      max: 1300,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Mar 1 (non-EU) / Jun 1 (EU) — varies by program",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.5) for English Masters.",
    application_link:
      "https://www.uantwerpen.be/en/study/application-and-enrolment/",
    data_verified: false,
  },
  {
    id: "ugent",
    name: "Ghent University",
    country: "Belgium",
    city: "Ghent",
    short_description:
      "A large top-200 research university in a vibrant student city, strong across science, bioscience and engineering.",
    programs_offered: [
      "Bioscience Engineering",
      "Computer Science",
      "Economics",
      "Biology",
      "Veterinary Medicine",
      "Political Science",
    ],
    fields_of_study: [F.ENG, F.CS, F.BIZ, F.SCI, F.MED],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Dutch"],
    tuition_range: {
      min: 1000,
      max: 6000,
      currency: EUR,
      period: "year",
      note: "EU ~€1,000; non-EU ~€3,000–6,000.",
    },
    estimated_living_cost: {
      min: 850,
      max: 1250,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Mar 1 (non-EU) / Jun 1 (EU) — varies by program",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.5) for English tracks.",
    application_link: "https://www.ugent.be/en/apply",
    data_verified: false,
  },
  {
    id: "uhasselt",
    name: "Hasselt University",
    country: "Belgium",
    city: "Hasselt",
    short_description:
      "A young, fast-rising university with a strong focus on life sciences, mobility and transportation research.",
    programs_offered: [
      "Biomedical Sciences",
      "Transportation Sciences",
      "Business Economics",
      "Computer Science",
      "Statistics",
      "Architecture",
    ],
    fields_of_study: [F.MED, F.BIZ, F.CS, F.ENG],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Dutch"],
    tuition_range: {
      min: 1000,
      max: 5500,
      currency: EUR,
      period: "year",
      note: "EU ~€1,000; non-EU ~€3,000–5,500.",
    },
    estimated_living_cost: {
      min: 800,
      max: 1200,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Mar 1 (non-EU) / Jun 1 (EU) — varies by program",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.5) for English Masters.",
    application_link: "https://www.uhasselt.be/en/apply",
    data_verified: false,
  },
  {
    id: "vub",
    name: "Vrije Universiteit Brussel",
    country: "Belgium",
    city: "Brussels",
    short_description:
      "An international, English-friendly university in the EU capital, strong in engineering, sciences and social sciences.",
    programs_offered: [
      "Engineering",
      "Computer Science",
      "Business",
      "Photonics",
      "International Relations",
      "Biology",
    ],
    fields_of_study: [F.ENG, F.CS, F.BIZ, F.SOC, F.SCI],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Dutch"],
    tuition_range: {
      min: 1000,
      max: 6000,
      currency: EUR,
      period: "year",
      note: "EU ~€1,000; non-EU ~€3,500–6,000.",
    },
    estimated_living_cost: {
      min: 950,
      max: 1400,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Apr 1 (non-EU) / Jun 1 (EU) — varies by program",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.5) for English programs.",
    application_link: "https://www.vub.be/en/apply",
    data_verified: false,
  },
  {
    id: "liu",
    name: "Linköping University",
    country: "Sweden",
    city: "Linköping",
    short_description:
      "An innovative Swedish university known for interdisciplinary engineering, IT and a strong problem-based approach.",
    programs_offered: [
      "Computer Science",
      "Industrial Engineering & Management",
      "Applied Ethics",
      "Electronics",
      "Cognitive Science",
      "Design",
    ],
    fields_of_study: [F.CS, F.ENG, F.SOC, F.HUM],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Swedish"],
    tuition_range: {
      min: 0,
      max: 13500,
      currency: EUR,
      period: "year",
      note: "Free for EU/EEA; non-EU ~SEK 120,000–150,000/yr (~€10,000–13,500).",
    },
    estimated_living_cost: {
      min: 900,
      max: 1300,
      currency: EUR,
      period: "month",
    },
    // Checked 2026-12-08 on liu.se (master's application page).
    application_deadline:
      "Master's: apply 16 October 2026 – 15 January 2027 via universityadmissions.se; documents and fee by 1 February 2027",
    sources: {
      deadline: "https://liu.se/en/education/application-and-admission/how-to-apply",
    },
    last_verified_at: "2026-12-08",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.5 / TOEFL 90).",
    application_link: "https://liu.se/en/apply",
    data_verified: false,
  },
  {
    id: "umu",
    name: "Umeå University",
    country: "Sweden",
    city: "Umeå",
    short_description:
      "A comprehensive research university in northern Sweden with strengths in life sciences, design and computing.",
    programs_offered: [
      "Computing Science",
      "Cognitive Science",
      "Interaction Design",
      "Molecular Biology",
      "Economics",
      "Public Health",
    ],
    fields_of_study: [F.CS, F.SCI, F.HUM, F.BIZ, F.MED],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Swedish"],
    tuition_range: {
      min: 0,
      max: 13500,
      currency: EUR,
      period: "year",
      note: "Free for EU/EEA; non-EU ~SEK 120,000–150,000/yr (~€10,000–13,500).",
    },
    estimated_living_cost: {
      min: 850,
      max: 1250,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Jan 15 (autumn intake, via universityadmissions.se)",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.5 / TOEFL 90).",
    application_link: "https://www.umu.se/en/education/apply/",
    data_verified: false,
  },
  {
    id: "ju-jonkoping",
    name: "Jönköping University",
    country: "Sweden",
    city: "Jönköping",
    short_description:
      "A private-foundation university with a strong international business school and an entrepreneurial profile.",
    programs_offered: [
      "International Business",
      "Engineering",
      "Computer Science",
      "Marketing",
      "Sustainable Development",
      "Product Development",
    ],
    fields_of_study: [F.BIZ, F.ENG, F.CS, F.SOC],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Swedish"],
    tuition_range: {
      min: 0,
      max: 14000,
      currency: EUR,
      period: "year",
      note: "Free for EU/EEA; non-EU ~SEK 130,000–160,000/yr (~€11,000–14,000).",
    },
    estimated_living_cost: {
      min: 850,
      max: 1200,
      currency: EUR,
      period: "month",
    },
    // Checked 2026-12-08 on ju.se. Admission is rolling — NOT the national 15 January round.
    application_deadline:
      "Autumn 2027 bachelor's and master's: applications open 16 October to 2 May, documents by 15 May; admission is rolling, so apply early",
    sources: {
      deadline: "https://ju.se/en/study-at-ju/application-and-admission.html",
    },
    last_verified_at: "2026-12-08",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.5 / TOEFL 90).",
    application_link: "https://ju.se/en/study-at-ju/apply.html",
    data_verified: false,
  },
  {
    id: "chalmers",
    name: "Chalmers University of Technology",
    country: "Sweden",
    city: "Gothenburg",
    short_description:
      "A leading Nordic technical university renowned for engineering, architecture and sustainability research.",
    programs_offered: [
      "Computer Science & Engineering",
      "Mechanical Engineering",
      "Architecture",
      "Data Science & AI",
      "Electrical Engineering",
      "Nanotechnology",
    ],
    fields_of_study: [F.ENG, F.CS, F.SCI, F.HUM],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Swedish"],
    tuition_range: {
      min: 0,
      max: 16500,
      currency: EUR,
      period: "year",
      note: "Free for EU/EEA; non-EU ~SEK 140,000–180,000/yr (~€12,000–16,500).",
    },
    estimated_living_cost: {
      min: 950,
      max: 1400,
      currency: EUR,
      period: "month",
    },
    // Checked 2026-12-08 on chalmers.se (key dates for master's studies).
    application_deadline:
      "Master's starting autumn 2027: apply 16 October 2026 – 15 January 2027 (midnight CET); fee and documents by 1 February 2027; results 1 April 2027",
    sources: {
      deadline:
        "https://www.chalmers.se/en/education/application-and-admission/apply-for-masters-programmes/key-dates-for-masters-studies/",
    },
    last_verified_at: "2026-12-08",
    acceptance_requirements:
      "Strong maths background; English proof (IELTS 6.5 / TOEFL 90).",
    application_link: "https://www.chalmers.se/en/education/apply/",
    data_verified: false,
  },
  {
    id: "univie",
    name: "University of Vienna",
    country: "Austria",
    city: "Vienna",
    short_description:
      "One of the largest and oldest universities in the German-speaking world, comprehensive across all disciplines.",
    programs_offered: [
      "Computer Science",
      "Business Administration",
      "Political Science",
      "Psychology",
      "Physics",
      "Law",
    ],
    fields_of_study: [F.CS, F.BIZ, F.SOC, F.SCI, F.LAW],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["German", "English"],
    tuition_range: {
      min: 0,
      max: 1500,
      currency: EUR,
      period: "year",
      note: "EU/EEA ~€0 + €20 union fee/semester; non-EU ~€726/semester (~€1,452/yr).",
    },
    estimated_living_cost: {
      min: 1000,
      max: 1450,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Sep 5 (winter) / Feb 5 (summer) — non-EU apply earlier",
    acceptance_requirements:
      "Recognised qualification; German proof (B2/C1) for German programs, English for English Masters.",
    application_link:
      "https://www.univie.ac.at/en/studies/application-and-admissions/",
    data_verified: false,
  },
  {
    id: "aarhus",
    name: "Aarhus University",
    country: "Denmark",
    city: "Aarhus",
    short_description:
      "A top-100 Danish university with a striking campus and broad strengths from business to natural sciences.",
    programs_offered: [
      "Business Administration",
      "Computer Science",
      "Molecular Biology",
      "Economics",
      "Engineering",
      "Cognitive Science",
    ],
    fields_of_study: [F.BIZ, F.CS, F.SCI, F.ENG, F.SOC],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Danish"],
    tuition_range: {
      min: 0,
      max: 16000,
      currency: EUR,
      period: "year",
      note: "Free for EU/EEA; non-EU ~€8,000–16,000/yr depending on program.",
    },
    estimated_living_cost: {
      min: 1000,
      max: 1450,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Jan 15 (non-EU) / Mar 15 (EU) for Bachelors",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.5 / TOEFL 88).",
    application_link: "https://international.au.dk/education/admission",
    data_verified: false,
  },
  {
    id: "ut-tartu",
    name: "University of Tartu",
    country: "Estonia",
    city: "Tartu",
    short_description:
      "Estonia’s national university and a digital-society pioneer, strong in IT, genomics and social sciences.",
    programs_offered: [
      "Computer Science",
      "Software Engineering",
      "Data Science",
      "Semiotics",
      "Economics",
      "Biology",
    ],
    fields_of_study: [F.CS, F.SCI, F.SOC, F.BIZ],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Estonian"],
    tuition_range: {
      min: 1000,
      max: 7500,
      currency: EUR,
      period: "year",
      note: "English-taught programs ~€1,000–7,500/yr; scholarships and fee waivers available.",
    },
    estimated_living_cost: {
      min: 600,
      max: 1000,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Varies — typically Mar–Apr for international programs",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 5.5–6.0 depending on program).",
    application_link: "https://www.ut.ee/en/admissions",
    data_verified: false,
  },
  {
    id: "tcd",
    name: "Trinity College Dublin",
    country: "Ireland",
    city: "Dublin",
    short_description:
      "Ireland’s oldest and highest-ranked university, comprehensive and highly international, taught fully in English.",
    programs_offered: [
      "Computer Science",
      "Business",
      "Law",
      "Engineering",
      "Medicine",
      "English Literature",
    ],
    fields_of_study: [F.CS, F.BIZ, F.LAW, F.ENG, F.MED, F.HUM],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English"],
    tuition_range: {
      min: 3000,
      max: 45000,
      currency: EUR,
      period: "year",
      note: "EU ~€3,000 contribution; non-EU ~€20,000–45,000 depending on program (Medicine highest).",
    },
    estimated_living_cost: {
      min: 1300,
      max: 1900,
      currency: EUR,
      period: "month",
    },
    application_deadline:
      "Feb 1 (EU, via CAO) / rolling for non-EU (earlier is better)",
    acceptance_requirements:
      "Strong secondary results; English proof (IELTS 6.5 / TOEFL 88). Competitive for some courses.",
    application_link: "https://www.tcd.ie/study/apply/",
    data_verified: false,
  },
  {
    id: "uni-lj",
    name: "University of Ljubljana",
    country: "Slovenia",
    city: "Ljubljana",
    short_description:
      "Slovenia’s largest and oldest university, comprehensive and affordable, in a compact green capital.",
    programs_offered: [
      "Computer & Information Science",
      "Economics",
      "Mechanical Engineering",
      "Architecture",
      "Biotechnology",
      "Law",
    ],
    fields_of_study: [F.CS, F.BIZ, F.ENG, F.HUM, F.SCI, F.LAW],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["Slovenian", "English"],
    tuition_range: {
      min: 0,
      max: 12000,
      currency: EUR,
      period: "year",
      note: "Free/low for EU in Slovenian programs; non-EU and English programs ~€2,000–12,000.",
    },
    estimated_living_cost: {
      min: 700,
      max: 1100,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Varies — non-EU typically Feb–Apr; EU later rounds",
    acceptance_requirements:
      "Recognised qualification; Slovenian proof for Slovenian tracks, English for English programs.",
    application_link: "https://www.uni-lj.si/study/admission/",
    data_verified: false,
  },
  {
    id: "nova-lisbon",
    name: "NOVA University Lisbon",
    country: "Portugal",
    city: "Lisbon",
    short_description:
      "A modern Lisbon university strong in economics, science & technology and public health, with many English programs.",
    programs_offered: [
      "Economics",
      "Computer Science & Engineering",
      "Management",
      "Public Health",
      "Chemical Engineering",
      "Data Science",
    ],
    fields_of_study: [F.BIZ, F.CS, F.ENG, F.MED, F.SCI],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Portuguese"],
    tuition_range: {
      min: 1000,
      max: 7000,
      currency: EUR,
      period: "year",
      note: "EU lower; non-EU (“international student”) ~€3,000–7,000 depending on program/school.",
    },
    estimated_living_cost: {
      min: 850,
      max: 1300,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Varies — international rounds typically Feb–Jun",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.0–6.5) for English programs.",
    application_link: "https://www.unl.pt/en/education/apply",
    data_verified: false,
  },
  {
    id: "uj-krakow",
    name: "Jagiellonian University",
    country: "Poland",
    city: "Kraków",
    short_description:
      "One of Europe’s oldest universities (est. 1364), comprehensive and affordable in a historic student city.",
    programs_offered: [
      "Medicine",
      "International Relations",
      "Computer Science",
      "Business & Management",
      "Biology",
      "Law",
    ],
    fields_of_study: [F.MED, F.SOC, F.CS, F.BIZ, F.SCI, F.LAW],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Polish"],
    tuition_range: {
      min: 2000,
      max: 8000,
      currency: EUR,
      period: "year",
      note: "English-taught programs ~€2,000–8,000/yr (Medicine higher). EU may study free in Polish tracks.",
    },
    estimated_living_cost: {
      min: 600,
      max: 1000,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Varies — international admissions typically Apr–Jul",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.0+) for English programs.",
    application_link: "https://en.uj.edu.pl/en_GB/admissions",
    data_verified: false,
  },
  {
    id: "helsinki",
    name: "University of Helsinki",
    country: "Finland",
    city: "Helsinki",
    short_description:
      "Finland’s leading research university, top-100 globally, comprehensive with many English-taught Master programs.",
    programs_offered: [
      "Computer Science",
      "Data Science",
      "Economics",
      "Molecular Biosciences",
      "Environmental Sciences",
      "Law",
    ],
    fields_of_study: [F.CS, F.SCI, F.BIZ, F.SOC, F.LAW],
    degree_levels: ["Bachelor", "Master", "PhD"],
    language_of_instruction: ["English", "Finnish"],
    tuition_range: {
      min: 0,
      max: 18000,
      currency: EUR,
      period: "year",
      note: "Free for EU/EEA; non-EU ~€13,000–18,000/yr, with scholarships commonly available.",
    },
    estimated_living_cost: {
      min: 1000,
      max: 1450,
      currency: EUR,
      period: "month",
    },
    application_deadline: "Jan (Master programs, main round via Studyinfo.fi)",
    acceptance_requirements:
      "Recognised qualification; English proof (IELTS 6.5 / TOEFL 92).",
    application_link:
      "https://www.helsinki.fi/en/admissions-and-education/apply-bachelors-and-masters-programmes",
    data_verified: false,
  },
];

// Every record starts with a zeroed anonymous Apply-Now counter.
for (const u of universities) {
  if (typeof u.click_count !== "number") u.click_count = 0;
  u.logo_url = u.logo_url || ""; // placeholder — frontend renders initials
  u.cover_photo_url = u.cover_photo_url || ""; // placeholder — frontend renders a gradient
}

module.exports = universities;
