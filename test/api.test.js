"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server");
const store = require("../lib/store");
const emailService = require("../lib/email"); // aliased — many tests below use `email` for the test address

let server, base;
const jar = {};

function cookieHeader() {
  return Object.entries(jar)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}
function stash(res) {
  const set = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  for (const c of set) {
    const [kv] = c.split(";");
    const i = kv.indexOf("=");
    jar[kv.slice(0, i)] = kv.slice(i + 1);
  }
}
async function req(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", Cookie: cookieHeader() },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  stash(res);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* not json */
  }
  return { status: res.status, json, text, headers: res.headers };
}

before(async () => {
  await new Promise((r) => {
    server = app.listen(0, r);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server && server.close());

test("GET /healthz reports ok", async () => {
  const r = await req("GET", "/healthz");
  assert.equal(r.status, 200);
  assert.equal(r.json.status, "ok");
  assert.ok(r.json.universities > 0);
});

test("GET /api/universities paginates", async () => {
  const r = await req("GET", "/api/universities?limit=5");
  assert.equal(r.status, 200);
  assert.equal(r.json.universities.length, 5);
  assert.ok(r.json.count > 5);
  assert.equal(r.json.has_more, true);
});

test("GET /api/universities is rate limited (previously had none at all)", async () => {
  // Distinct X-Forwarded-For so this test's bucket never overlaps with any
  // other test in the file hitting the same route from the default IP.
  const headers = { "X-Forwarded-For": "rl-test-list-1" };
  let last;
  for (let i = 0; i < 180; i++)
    last = await fetch(base + "/api/universities?limit=1", { headers });
  assert.equal(
    last.status,
    200,
    "the 180th request within the window still succeeds",
  );
  const blocked = await fetch(base + "/api/universities?limit=1", { headers });
  assert.equal(blocked.status, 429);
});

test("GET /api/universities/:id is rate limited (previously had none at all)", async () => {
  const id = (await req("GET", "/api/universities?limit=1")).json
    .universities[0].id;
  const headers = { "X-Forwarded-For": "rl-test-detail-1" };
  let last;
  for (let i = 0; i < 120; i++)
    last = await fetch(`${base}/api/universities/${id}`, { headers });
  assert.equal(
    last.status,
    200,
    "the 120th request within the window still succeeds",
  );
  const blocked = await fetch(`${base}/api/universities/${id}`, { headers });
  assert.equal(blocked.status, 429);
});

test("GET /api/universities/filters returns facets", async () => {
  const r = await req("GET", "/api/universities/filters");
  assert.ok(Array.isArray(r.json.countries));
  assert.ok(r.json.institution_types.length >= 1);
});

test("GET / serves the front-door landing page (orients + matches, no auth wall)", async () => {
  const res = await fetch(base + "/", { redirect: "manual" });
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /What fits you\?/, "the live matcher is on the landing");
  assert.match(
    html,
    /Same Start\. Equal Chance\./,
    "the mission statement is present",
  );
  assert.match(html, /\/css\/fonts\.css/, "shares the app's self-hosted fonts");
  assert.match(html, /See all your matches/, "flows into Discover");
  assert.match(
    html,
    /f-field/,
    "the matcher's inputs exist to be pre-filled on load",
  );
});

test("GET /discover is public and server-rendered — no auth wall, no redirect", async () => {
  const res = await fetch(base + "/discover", { redirect: "manual" }); // no cookies at all
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<title>Find universities in Europe/);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /Same Start\. Equal Chance\./); // slim signup banner in the SSR snapshot
});

test("GET /for-universities serves the B2B page (mission, claim, pricing, testimonials, demo link)", async () => {
  const r = await req("GET", "/for-universities");
  assert.equal(r.status, 200);
  assert.match(r.text, /<title>For universities/);
  assert.match(r.text, /id="mission"/);
  assert.match(r.text, /id="claim"/);
  assert.match(r.text, /id="uni-form"/);
  assert.match(r.text, /id="pricing"/);
  assert.match(r.text, /€990/); // D.2 pricing figure
  assert.match(r.text, /id="testimonials"/); // E.2 scaffold
  assert.match(r.text, /\/partners\/demo/); // D.1 demo link
});

test("GET /partners/demo is a public, clearly-labelled example dashboard", async () => {
  const r = await req("GET", "/partners/demo");
  assert.equal(r.status, 200);
  assert.match(r.text, /Example data/);
  assert.match(r.text, /noindex, nofollow/);
});

test("for-universities stat counters render the real number, never a bare 0, and match /discover", async () => {
  const filters = (await req("GET", "/api/universities/filters")).json;
  const total = filters.counts.total; // e.g. 4004
  const verified = filters.counts.verified; // e.g. 300
  const page = (await req("GET", "/for-universities")).text;
  // The visible fallback text is the real, comma-formatted number (not "0"),
  // injected from the same counts the API/discover use — no template tokens
  // leak, no stale hardcoded value.
  assert.ok(
    !page.includes("{{TOTAL}}") && !page.includes("{{VERIFIED}}"),
    "no unreplaced token",
  );
  assert.match(
    page,
    new RegExp(`data-count="${verified}"`),
    "verified count is injected live",
  );
  // The raw directory total is deliberately absent from the B2B page: shown
  // next to the verified count it advertises how much of the catalogue is thin.
  assert.ok(
    !page.includes(`>${total.toLocaleString("en-US")}</div>`),
    "directory total must not appear",
  );
});

test("/for-universities carries a data-handling section and no un-evidenced claims", async () => {
  const page = (await req("GET", "/for-universities")).text;
  assert.match(page, /id="data-handling"/);
  assert.match(page, /What we collect/);
  assert.match(page, /Legal basis/);
  assert.match(page, /href="\/privacy"/);
  // Residency must not claim the EU while the service runs in Render's default
  // US region — see the note in for-universities.html.
  assert.ok(
    !/EU-hosted|Frankfurt region/.test(page),
    "no unverified EU-residency claim",
  );
  // The unearned "conversations we've had" stat was dropped rather than
  // filled with an invented or bare-zero number — no placeholder should
  // remain, and the real founder quote has replaced the earlier overstated one.
  assert.ok(
    !page.includes("EXACT_NUMBER_OF_COMPLETED_CONVERSATIONS"),
    "stale stat placeholder removed",
  );
  assert.ok(
    !page.includes("FOUNDER_QUOTE_REWRITE"),
    "stale quote placeholder removed",
  );
  assert.match(page, /where you're born shouldn't determine how you begin/);
  assert.match(page, /Odgerel Batdelger, founder and CEO, Universo/);
  assert.ok(!/first 10 universities/.test(page), "countdown wording removed");
  assert.match(page, /Free for founding pilot partners/);
});

test("a logged-in student sees rule-based match reasons on a profile; logged-out does not", async () => {
  const anon = await fetch(base + "/api/universities/tum"); // no cookies
  const anonJson = await anon.json();
  assert.equal(anonJson.university.match_reasons, undefined);

  const email = `fit_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Fit Test",
    email,
    password: "password123",
    consent: true,
    fields_of_interest: ["Computer Science"],
    degree_level: "Master",
  });
  const withUser = await req("GET", "/api/universities/tum");
  assert.ok(Array.isArray(withUser.json.university.match_reasons));
  assert.ok(withUser.json.university.match_reasons.length >= 1);
  assert.equal(typeof withUser.json.university.match_explanation, "string");
  await req("DELETE", "/api/me");
});

test("a signed-in visit is logged as an active day (so past returning visits stay answerable)", async () => {
  const email = `days_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Days T",
    email,
    password: "password123",
    consent: true,
  });
  assert.equal((await req("GET", "/api/me/journey")).status, 200);
  const me = store.read("students").find((s) => s.email === email);
  const today = require("../lib/audience").dayKey(Date.now());
  assert.ok(me.active_days.includes(today), JSON.stringify(me.active_days));
  assert.equal(
    new Set(me.active_days).size,
    me.active_days.length,
    "one entry per day",
  );
  await req("DELETE", "/api/me");
});

test("a visitor is counted only with a kept cookie, a browser user agent and not as the founder", async () => {
  const events = require("../lib/events");
  const ua = "Mozilla/5.0 (iPhone) Safari/604.1";
  const count = async () => {
    await events.flush();
    return events.readAll().filter((e) => e.type === "human").length;
  };
  const send = (headers) =>
    fetch(`${base}/api/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: '{"type":"human"}',
    });
  const start = await count();
  assert.equal((await send({ "User-Agent": ua })).status, 204); // no cookie
  await send({ Cookie: "uv_anon_x=1", "User-Agent": ua }); // not our cookie
  const page = await fetch(`${base}/`, { headers: { "User-Agent": ua } });
  const cookie = page.headers.get("set-cookie").split(";")[0];
  await send({ Cookie: cookie, "User-Agent": "Googlebot/2.1" });
  assert.equal(await count(), start, "none of those is a person");
  await send({ Cookie: cookie, "User-Agent": ua });
  assert.equal(await count(), start + 1);
  for (const path of [
    "/",
    "/discover",
    "/for-universities",
    "/study-in-europe",
  ])
    assert.match(
      await (await fetch(base + path)).text(),
      /\/js\/human\.js/,
      path,
    );
});

test("a country with no full profile shows basic listings, not 'no matches'", async () => {
  const r = await req(
    "GET",
    "/api/universities?verified=1&country=Switzerland",
  );
  assert.equal(r.json.widened, true);
  assert.ok(r.json.count > 0);
  const f = await req("GET", "/api/universities?verified=1&country=Finland");
  assert.equal(f.json.widened, undefined);
  assert.ok(f.json.universities.every((u) => u.verified));
});

test("PATCH /api/me/profile stores matching fields and flips profile_completed", async () => {
  const email = `prof_${Date.now()}@example.com`;
  const reg = await req("POST", "/api/auth/register", {
    full_name: "Prof T",
    email,
    password: "password123",
    consent: true,
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.json.student.profile_completed, false);

  const upd = await req("PATCH", "/api/me/profile", {
    fields_of_interest: ["Computer Science", "Engineering", "Law", "Business"], // 4 → capped to 3
    budget_max_eur_year: 8000,
    preferred_languages: ["English"],
    degree_level: "Master",
    city_preference: "large",
    country_preference: ["Germany"],
    home_country: "Mongolia",
  });
  assert.equal(upd.status, 200);
  assert.equal(upd.json.student.profile_completed, true);
  assert.equal(upd.json.student.fields_of_interest.length, 3, "capped to 3");
  assert.equal(upd.json.student.budget_max_eur_year, 8000);

  // sort=match now yields a compressed per-card reason for this student.
  const disc = await req("GET", "/api/universities?limit=5");
  assert.equal(
    disc.json.sort,
    "match",
    "profiled student defaults to fit ranking",
  );
  assert.ok(
    disc.json.universities.some(
      (u) => Array.isArray(u.match_reasons) && u.match_reasons.length,
    ),
  );

  await req("DELETE", "/api/me");
});

test("signed-out /admin HTML leaks nothing: no setup command, no hint copy, no export URL", async () => {
  const r = await req("GET", "/admin");
  assert.ok(
    !/create-admin/.test(r.text),
    "setup command must not be in public HTML",
  );
  assert.ok(!/Contact the founder/.test(r.text), "no provisioning hint copy");
  assert.ok(
    !/subscribers\.csv/.test(r.text),
    "export URL is injected only after auth",
  );
  // The gate itself still renders: title + both fields + the button.
  assert.match(r.text, /Admin sign in/);
  assert.match(r.text, /id="admin-email"/);
  assert.match(r.text, /id="admin-password"/);
});

test("every /api/admin/* and partner route rejects unauthenticated access with JSON 401", async () => {
  const adminRoutes = [
    "/api/admin/me",
    "/api/admin/health",
    "/api/admin/records",
    "/api/admin/overall",
    "/api/admin/record/university/eter-fr7045",
    "/api/admin/usage",
    "/api/admin/leads",
    "/api/admin/subscribers.csv",
  ];
  for (const path of adminRoutes) {
    const res = await fetch(base + path); // no cookies
    assert.equal(res.status, 401, `${path} must be 401 when signed out`);
    const body = await res.text();
    assert.ok(
      !/university|email|@/i.test(body) ||
        /authentication required/i.test(body),
      `${path} leaked data`,
    );
  }
  for (const path of ["/api/uni/me", "/api/uni/stats"]) {
    const res = await fetch(base + path);
    assert.equal(res.status, 401, `${path} must be 401 when signed out`);
  }
  // Admin-only mutation route too.
  const post = await fetch(base + "/api/admin/uni-accounts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "x@y.edu",
      password: "whatever12345",
      university_id: "tum",
    }),
  });
  assert.equal(post.status, 401);
});

test("university profile pages stay public for anonymous visitors (SEO surface)", async () => {
  const anyId = (await req("GET", "/api/universities?limit=1")).json
    .universities[0].id;
  const res = await fetch(`${base}/university/${anyId}`); // no cookies
  assert.equal(res.status, 200);
  assert.match(await res.text(), /rel="canonical"/);
});

test("Goethe University Frankfurt resolves to its real ETER record", async () => {
  // The thin global-source duplicate (g-uni-frankfurt-de) is gone now that the
  // global list is no longer loaded; the canonical ETER record stands alone
  // under its real name.
  const survivor = (await req("GET", "/api/universities/eter-de0048")).json
    .university;
  assert.equal(survivor.name, "Goethe University Frankfurt");
});

test("no name+country duplicates survive the build", async () => {
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const all = [];
  let offset = 0;
  for (;;) {
    const r = await req("GET", `/api/universities?limit=200&offset=${offset}`);
    all.push(...r.json.universities);
    if (!r.json.has_more) break;
    offset += 200;
  }
  const seen = new Set();
  for (const u of all) {
    const key = `${norm(u.name)}|${u.country}`;
    assert.ok(!seen.has(key), `duplicate: ${key}`);
    seen.add(key);
  }
});

test("unresearched tuition is omitted entirely and replaced by an honest register notice", async () => {
  const curated = (await req("GET", "/api/universities/tum")).json.university;
  assert.equal(curated.tuition_source, "curated_research");

  const eter = (await req("GET", "/api/universities?source=eter&limit=1")).json
    .universities[0];
  const full = (await req("GET", `/api/universities/${eter.id}`)).json
    .university;
  assert.equal(full.tuition_source, "country_estimate");

  const ssrPage = await req("GET", `/university/${eter.id}`);
  assert.ok(
    !/Tuition \(intl\)<\/dt><dd>~?€/.test(ssrPage.text),
    "no fabricated € figure in SSR facts",
  );
  assert.ok(
    !/Check official site/.test(ssrPage.text),
    "no pseudo-answer in the tuition slot",
  );
  assert.match(
    ssrPage.text,
    /have not verified tuition, programs or entry requirements/,
  );
});

test("thin register profiles are noindex,follow; verified profiles stay indexable", async () => {
  const eter = (await req("GET", "/api/universities?source=eter&limit=1")).json
    .universities[0];
  const thin = await req("GET", `/university/${eter.id}`);
  assert.match(
    thin.text,
    /content="noindex, follow"/,
    "thin page must be noindex but still followed",
  );

  const verified = await req("GET", "/university/tum"); // curated + verified
  assert.ok(
    !/name="robots"/.test(verified.text),
    "verified profile must stay indexable",
  );
});

test("sitemap lists only verified profiles, not the full register", async () => {
  const r = await req("GET", "/sitemap.xml");
  const count = (r.text.match(/\/university\//g) || []).length;
  const filters = (await req("GET", "/api/universities/filters")).json;
  assert.equal(
    count,
    filters.counts.verified,
    "one sitemap entry per verified profile",
  );
  assert.ok(count < filters.counts.total, "thin records are excluded");
});

test("outbound university links are https and truncated register names are corrected", async () => {
  const rwth = (await req("GET", "/api/universities/eter-de0069")).json
    .university;
  assert.equal(rwth.name, "RWTH Aachen University");
  assert.equal(
    rwth.name_register,
    "Aachen University",
    "original register name kept for provenance",
  );
  assert.ok(rwth.website.startsWith("https://"));
});

test("/saved and /account ship real fallback content, page meta and noindex", async () => {
  const saved = await req("GET", "/saved");
  assert.match(saved.text, /<title>Your saved universities/);
  assert.match(saved.text, /noindex, nofollow/);
  assert.match(saved.text, /Sign in to see your shortlist/);

  const account = await req("GET", "/account");
  assert.match(account.text, /<title>Sign in or create your free account/);
  assert.match(account.text, /noindex, nofollow/);
  assert.match(account.text, /<fieldset disabled>/);
});

test("robots.txt disallows operational surfaces and references the sitemap", async () => {
  const r = await req("GET", "/robots.txt");
  for (const p of ["/admin", "/partners", "/saved", "/account"])
    assert.match(r.text, new RegExp(`Disallow: ${p}`));
  assert.match(r.text, /Sitemap:/);
});

test("robots.txt explicitly welcomes AI crawlers on public pages (with the same private-surface guards)", async () => {
  const r = await req("GET", "/robots.txt");
  assert.match(r.text, /User-agent: GPTBot/);
  assert.match(r.text, /User-agent: ChatGPT-User/);
  assert.match(r.text, /User-agent: OAI-SearchBot/);
  // The named AI group must still guard the private surfaces (a named group
  // does not inherit the * rules) — so /account etc. appear at least twice.
  assert.ok(
    (r.text.match(/Disallow: \/account/g) || []).length >= 2,
    "private surfaces guarded in every group",
  );
  // Public root stays allowed.
  assert.match(r.text, /Allow: \//);
});

test("the dataset is Europe-only and every record carries region:europe", async () => {
  const r = await req("GET", "/api/universities?limit=200");
  assert.ok(r.json.universities.every((u) => u.region === "europe"));
  const filters = await req("GET", "/api/universities/filters");
  assert.ok(!filters.json.countries.includes("United States"));
  assert.ok(!filters.json.countries.includes("Japan"));
  assert.ok(filters.json.countries.includes("Germany"));
});

test("GET /robots.txt references the sitemap", async () => {
  const r = await req("GET", "/robots.txt");
  assert.match(r.text, /Sitemap:/);
});

test("unknown API route 404s as JSON", async () => {
  const r = await req("GET", "/api/nope");
  assert.equal(r.status, 404);
  assert.equal(r.json.error, "Not found.");
});

test("an unhandled async rejection (e.g. bcrypt failing) returns a clean 500, not a hang", async () => {
  // Express 4 doesn't forward a rejected promise from an async handler to the
  // error middleware on its own — server.js's asyncRoute wrapper closes that
  // gap. Prove it end-to-end by making a real dependency throw mid-request.
  const bcrypt = require("bcryptjs");
  const original = bcrypt.compare;
  bcrypt.compare = () => Promise.reject(new Error("simulated bcrypt failure"));
  try {
    const r = await req("POST", "/api/auth/login", {
      email: "nobody@example.com",
      password: "whatever123",
    });
    assert.equal(r.status, 500);
    assert.equal(r.json.error, "Something went wrong.");
  } finally {
    bcrypt.compare = original;
  }
});

test("GET /me/journey requires auth", async () => {
  const clean = await fetch(base + "/api/me/journey"); // no cookies
  assert.equal(clean.status, 401);
});

test("GET /me/journey assembles the dashboard and gains match picks once a profile is set", async () => {
  const testAddr = `journey_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Journey Flow",
    email: testAddr,
    password: "password123",
    consent: true,
    country_of_origin: "Mongolia",
  });

  // No matching profile yet: completeness low, no picks, but next actions guide.
  const before = await req("GET", "/api/me/journey");
  assert.equal(before.status, 200);
  assert.equal(before.json.has_profile, false);
  assert.equal(before.json.completeness.total, 6);
  assert.equal(
    before.json.picks.length,
    0,
    "no ranked picks without a profile",
  );
  assert.ok(
    Array.isArray(before.json.next_actions) &&
      before.json.next_actions.length >= 1,
  );
  assert.equal(before.json.next_actions[0].key, "complete_profile");
  // Scholarships are now destination-driven: with nothing saved and no
  // preferred countries, there are no groups yet (home country is not a source).
  assert.ok(
    before.json.scholarships && Array.isArray(before.json.scholarships.groups),
    "scholarships payload is the grouped shape",
  );
  assert.equal(
    before.json.scholarships.source,
    "none",
    "no destinations → no scholarship source yet",
  );
  assert.equal(before.json.scholarships.groups.length, 0);

  // Set a matching profile → picks appear, each with a "why" reason.
  await req("PATCH", "/api/me/profile", {
    fields_of_interest: ["Computer Science & IT"],
    degree_level: "Master",
    budget_max_eur_year: 8000,
  });
  const after = await req("GET", "/api/me/journey");
  assert.equal(after.json.has_profile, true);
  assert.ok(
    after.json.completeness.percent > before.json.completeness.percent,
    "completeness rose",
  );
  assert.ok(after.json.picks.length >= 1, "ranked picks now returned");
  assert.ok(
    after.json.picks[0].match_reasons &&
      after.json.picks[0].match_reasons.length,
    "picks carry a why reason",
  );

  // Dream Plan payload present and honest.
  assert.ok(
    Array.isArray(after.json.readiness) && after.json.readiness.length >= 3,
    "readiness dimensions present",
  );
  assert.ok(
    after.json.next_best_action && after.json.next_best_action.title,
    "a next best action is surfaced",
  );
  assert.ok(
    Array.isArray(after.json.documents) && after.json.documents.length === 6,
    "document checklist present",
  );
  assert.ok(
    after.json.documents.every((d) => d.done === false),
    "no documents marked yet",
  );
  assert.ok(
    after.json.dream && "target_intake" in after.json.dream,
    "dream fields present",
  );

  await req("DELETE", "/api/me");
});

test("scholarships follow saved destinations and can be tracked; funding surfaces", async () => {
  const testAddr = `sch_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Sch Flow",
    email: testAddr,
    password: "password123",
    consent: true,
    country_of_origin: "Mongolia",
  });
  await req("PATCH", "/api/me/dream", { scholarship_required: true });

  // Nothing saved → no scholarship groups.
  let j = (await req("GET", "/api/me/journey")).json;
  assert.equal(j.scholarships.source, "none");

  // Save a German university → DAAD (+ Erasmus) surface, grouped under Germany.
  // Started (preparing) so it's a committed application the Dream Plan works.
  await req("POST", "/api/me/saved/tum");
  await req("POST", "/api/me/application/tum", { status: "preparing" });
  j = (await req("GET", "/api/me/journey")).json;
  assert.equal(j.scholarships.source, "applications");
  const germany = j.scholarships.groups.find((g) => g.country === "Germany");
  assert.ok(germany, "Germany group present from the saved German uni");
  const daad = germany.scholarships.find((s) => s.key === "daad-scholarships");
  assert.ok(daad, "DAAD surfaced for a Germany destination");
  assert.equal(daad.status, "", "not tracked yet");
  // tum has hand-researched tuition + living → a funding estimate appears.
  assert.ok(j.funding && j.funding.count >= 1, "funding estimate present");

  // Track DAAD as applied → persists and lifts the Scholarship readiness to 100.
  const set = await req("POST", "/api/me/scholarship", {
    key: "daad-scholarships",
    status: "applied",
  });
  assert.equal(set.status, 200);
  j = (await req("GET", "/api/me/journey")).json;
  const daad2 = j.scholarships.groups
    .find((g) => g.country === "Germany")
    .scholarships.find((s) => s.key === "daad-scholarships");
  assert.equal(daad2.status, "applied");
  assert.equal(
    j.readiness.find((r) => r.key === "scholarship").score,
    100,
    "an applied scholarship maxes the scholarship readiness",
  );

  // Unknown status rejected.
  const bad = await req("POST", "/api/me/scholarship", {
    key: "daad-scholarships",
    status: "enrolled",
  });
  assert.equal(bad.status, 400);

  await req("DELETE", "/api/me");
});

test("application notes/decision, doc expiry, scholarship deadline, and the agenda", async () => {
  const testAddr = `enrich_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Enrich Flow",
    email: testAddr,
    password: "password123",
    consent: true,
    country_of_origin: "China",
  });
  await req("POST", "/api/me/saved/tum");

  const patched = await req("POST", "/api/me/application/tum", {
    status: "submitted",
    notes: "Emailed the admissions office",
    decision_date: "2027-04-01",
  });
  assert.equal(patched.status, 200);

  const exp = await req("POST", "/api/me/document/expiry", {
    key: "passport",
    expiry: "2020-01-01",
  });
  assert.equal(exp.status, 200);

  await req("POST", "/api/me/scholarship", {
    key: "daad-scholarships",
    status: "applying",
    deadline: "2027-02-15",
  });

  const j = (await req("GET", "/api/me/journey")).json;
  const tum = j.applications.find((a) => a.uni_id === "tum");
  assert.equal(tum.notes, "Emailed the admissions office");
  assert.equal(tum.decision_date, "2027-04-01");
  assert.ok(tum.cost.known, "tum has a known cost");
  const passport = j.documents.find((d) => d.key === "passport");
  assert.equal(passport.expiry, "2020-01-01");
  assert.equal(passport.expiry_status.level, "expired");
  assert.ok(j.scholarships.outbound.some((s) => s.name.includes("CSC")));
  assert.ok(Array.isArray(j.agenda) && j.agenda.length >= 2);
  assert.ok(j.agenda.some((i) => i.kind === "scholarship"));
  assert.ok(j.agenda.some((i) => i.kind === "decision"));
  assert.ok(Array.isArray(j.action_plan));

  const bad = await req("POST", "/api/me/application/tum", {
    decision_date: "nope",
  });
  assert.equal(bad.status, 400);

  await req("DELETE", "/api/me");
});

test("shortlist priority + reason persist and surface on /me/saved", async () => {
  const testAddr = `prio_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Prio Flow",
    email: testAddr,
    password: "password123",
    consent: true,
  });
  await req("POST", "/api/me/saved/tum");
  const r = await req("POST", "/api/me/application/tum", {
    priority: "target",
    reason: "Strong CS program, English-taught",
  });
  assert.equal(r.status, 200);

  const saved = (await req("GET", "/api/me/saved")).json;
  const tum = saved.universities.find((u) => u.id === "tum");
  assert.equal(tum.application_priority, "target");
  assert.equal(tum.application_reason, "Strong CS program, English-taught");
  assert.equal(
    tum.application_status,
    "planning",
    "priority doesn't start an application",
  );

  // Unknown priority rejected.
  const bad = await req("POST", "/api/me/application/tum", {
    priority: "dream",
  });
  assert.equal(bad.status, 400);

  await req("DELETE", "/api/me");
});

test("Dream Plan shows only committed applications (planning stays on the shortlist)", async () => {
  const testAddr = `scope_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Scope Flow",
    email: testAddr,
    password: "password123",
    consent: true,
  });
  await req("POST", "/api/me/saved/tum");
  await req("POST", "/api/me/saved/uni-freiburg");

  // Both saved (status planning) → neither is a Dream Plan application yet.
  let j = (await req("GET", "/api/me/journey")).json;
  assert.equal(
    j.applications.length,
    0,
    "planning universities aren't applications",
  );

  // Start one → it appears in the Dream Plan; the other stays out.
  await req("POST", "/api/me/application/tum", { status: "preparing" });
  j = (await req("GET", "/api/me/journey")).json;
  assert.deepEqual(
    j.applications.map((a) => a.uni_id),
    ["tum"],
    "only the started application is in the Dream Plan",
  );
  // The all-saved status counts still see both (for the shortlist / ribbon).
  assert.equal(j.saved.status_counts.planning, 1);
  assert.equal(j.saved.status_counts.preparing, 1);

  await req("DELETE", "/api/me");
});

test("application checklists are fully independent per application (incl. shared docs)", async () => {
  const testAddr = `indep_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Indep Flow",
    email: testAddr,
    password: "password123",
    consent: true,
  });
  const ids = ["tum", "uni-freiburg", "uni-mannheim"];
  for (const id of ids) await req("POST", `/api/me/saved/${id}`);
  // Start each so they're committed applications the Dream Plan works.
  for (const id of ids)
    await req("POST", `/api/me/application/${id}`, { status: "preparing" });

  // Shared docs are now trackable per application (previously rejected).
  const r = await req("POST", "/api/me/application/tum/document", {
    key: "passport",
    done: true,
  });
  assert.equal(r.status, 200);

  const readyOf = (j, uni, key) =>
    j.applications.find((a) => a.uni_id === uni).docs.find((d) => d.key === key)
      .ready;

  let j = (await req("GET", "/api/me/journey")).json;
  assert.equal(readyOf(j, "tum", "passport"), true, "A: passport ticked");
  assert.equal(readyOf(j, "uni-freiburg", "passport"), false, "B: untouched");
  assert.equal(readyOf(j, "uni-mannheim", "passport"), false, "C: untouched");

  // Tick a DIFFERENT doc on B — A must not change.
  await req("POST", "/api/me/application/uni-freiburg/document", {
    key: "personal_statement",
    done: true,
  });
  j = (await req("GET", "/api/me/journey")).json;
  assert.equal(readyOf(j, "tum", "passport"), true, "A unchanged");
  assert.equal(
    readyOf(j, "tum", "personal_statement"),
    false,
    "A's letter still not done",
  );
  assert.equal(
    readyOf(j, "uni-freiburg", "passport"),
    false,
    "B passport still off",
  );
  assert.equal(
    readyOf(j, "uni-freiburg", "personal_statement"),
    true,
    "B's letter done",
  );

  // Possessing a doc in My Documents is a hint (`have`), never completion.
  await req("POST", "/api/me/document", { key: "transcript", done: true });
  j = (await req("GET", "/api/me/journey")).json;
  const tumTranscript = j.applications
    .find((a) => a.uni_id === "tum")
    .docs.find((d) => d.key === "transcript");
  assert.equal(tumTranscript.have, true, "recognized as on file");
  assert.equal(
    tumTranscript.ready,
    false,
    "but not auto-completed for the application",
  );

  await req("DELETE", "/api/me");
});

test("since_away surfaces real deadline deltas for a returning student", async () => {
  const testAddr = `away_${Date.now()}@example.com`;
  const reg = await req("POST", "/api/auth/register", {
    full_name: "Away Flow",
    email: testAddr,
    password: "password123",
    consent: true,
  });
  const id = reg.json.student.student_id;
  await req("POST", "/api/me/saved/tum");
  const soon = new Date();
  soon.setDate(soon.getDate() + 3);
  await req("POST", "/api/me/application/tum", {
    status: "preparing",
    deadline: soon.toISOString().slice(0, 10),
  });

  // Backdate the previous-visit marker to 10 days ago (in-process store access).
  const students = store.read("students");
  const s = students.find((x) => x.student_id === id);
  const tenDaysAgo = new Date();
  tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
  s.last_journey_view = tenDaysAgo.toISOString();
  store.write("students", students);

  const j = (await req("GET", "/api/me/journey")).json;
  assert.ok(
    j.since_away,
    "a returning student with a newly-urgent deadline gets a summary",
  );
  assert.equal(j.since_away.items[0].uni_id, "tum");
  assert.equal(j.since_away.items[0].kind, "urgent");

  // The marker advanced, so an immediate second load shows nothing.
  const j2 = (await req("GET", "/api/me/journey")).json;
  assert.equal(
    j2.since_away,
    null,
    "no phantom 'while away' on a fresh reload",
  );

  await req("DELETE", "/api/me");
});

test("notification prefs resolve to defaults, PATCH persists, one-click unsubscribe works", async () => {
  const authLib = require("../lib/auth");
  const testAddr = `notif_${Date.now()}@example.com`;
  const reg = await req("POST", "/api/auth/register", {
    full_name: "Notif Flow",
    email: testAddr,
    password: "password123",
    consent: true,
  });
  const id = reg.json.student.student_id;
  // Defaults resolved on the public student object.
  assert.equal(reg.json.student.notifications.weekly_digest, true);
  assert.equal(reg.json.student.notifications.deadline_reminders, true);

  // PATCH turns one category off; response echoes the resolved set.
  const patched = await req("PATCH", "/api/me/notifications", {
    weekly_digest: false,
  });
  assert.equal(patched.status, 200);
  assert.equal(patched.json.notifications.weekly_digest, false);
  assert.equal(
    patched.json.notifications.deadline_reminders,
    true,
    "others unchanged",
  );

  // Requires auth.
  const unauth = await fetch(base + "/api/me/notifications", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ weekly_digest: true }),
  });
  assert.equal(unauth.status, 401);

  // One-click unsubscribe (no login) via the stateless HMAC token.
  const token = authLib.unsubscribeToken(id);
  const un = await fetch(
    `${base}/unsubscribe?token=${encodeURIComponent(token)}`,
  );
  assert.equal(un.status, 200);
  assert.match(await un.text(), /unsubscribed/i);
  // All categories now off in the store.
  const stored = store.read("students").find((s) => s.student_id === id);
  assert.equal(stored.notifications.deadline_reminders, false);
  assert.equal(stored.notifications.weekly_digest, false);

  // A bogus token is rejected gracefully (no 500, no change).
  const bad = await fetch(`${base}/unsubscribe?token=nope.deadbeef`);
  assert.equal(bad.status, 200);
  assert.match(await bad.text(), /isn't valid|expired/i);

  await req("DELETE", "/api/me");
});

test("application status: requires the uni saved, validates status, persists, rolls up, clears on unsave", async () => {
  const testAddr = `appstatus_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "App Status",
    email: testAddr,
    password: "password123",
    consent: true,
  });
  const id = (await req("GET", "/api/universities?limit=1")).json
    .universities[0].id;

  // Can't set a status on a uni that isn't saved.
  const notSaved = await req("POST", `/api/me/saved/${id}/status`, {
    status: "submitted",
  });
  assert.equal(notSaved.status, 400);

  await req("POST", `/api/me/saved/${id}`); // save it

  // Unknown status rejected.
  const bad = await req("POST", `/api/me/saved/${id}/status`, {
    status: "enrolled",
  });
  assert.equal(bad.status, 400);

  // Valid status persists and shows on /me/saved.
  const set = await req("POST", `/api/me/saved/${id}/status`, {
    status: "submitted",
  });
  assert.equal(set.status, 200);
  const saved = await req("GET", "/api/me/saved");
  assert.equal(
    saved.json.universities.find((u) => u.id === id).application_status,
    "submitted",
  );

  // Journey rolls it up.
  const journeyData = await req("GET", "/api/me/journey");
  assert.equal(journeyData.json.saved.status_counts.submitted, 1);
  assert.equal(
    journeyData.json.saved.universities.find((u) => u.id === id)
      .application_status,
    "submitted",
  );

  // Unsaving clears the status (so it can't resurrect on re-save).
  await req("DELETE", `/api/me/saved/${id}`);
  await req("POST", `/api/me/saved/${id}`);
  const reSaved = await req("GET", "/api/me/saved");
  assert.equal(
    reSaved.json.universities.find((u) => u.id === id).application_status,
    "planning",
    "status reset after unsave/re-save",
  );

  await req("DELETE", "/api/me");
});

test("application status endpoint requires authentication", async () => {
  const clean = await fetch(base + "/api/me/saved/tum/status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "submitted" }),
  });
  assert.equal(clean.status, 401);
});

test("POST /me/milestone: auth-gated, validates the key, persists, and reflects in the timeline", async () => {
  const unauth = await fetch(base + "/api/me/milestone", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key: "arrived", done: true }),
  });
  assert.equal(unauth.status, 401);

  const testAddr = `milestone_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Milestone Flow",
    email: testAddr,
    password: "password123",
    consent: true,
  });

  // Auto stages are never client-settable.
  const auto = await req("POST", "/api/me/milestone", {
    key: "profile_set",
    done: true,
  });
  assert.equal(auto.status, 400, "auto stages cannot be toggled by the client");
  const bogus = await req("POST", "/api/me/milestone", {
    key: "not_a_stage",
    done: true,
  });
  assert.equal(bogus.status, 400);

  // Fresh timeline: account done, profile_set is next.
  const t0 = (await req("GET", "/api/me/journey")).json.timeline;
  assert.equal(t0.stages.length, 9);
  assert.equal(t0.next_key, "profile_set");

  // The application stages are now DERIVED from application status, not
  // client-settable — trying to toggle one is rejected.
  const derived = await req("POST", "/api/me/milestone", {
    key: "application_submitted",
    done: true,
  });
  assert.equal(derived.status, 400, "derived stages are not settable");

  // Mark a genuine self stage → persists and shows done in the timeline.
  const set = await req("POST", "/api/me/milestone", {
    key: "visa_started",
    done: true,
  });
  assert.equal(set.status, 200);
  assert.ok(set.json.milestones.includes("visa_started"));
  const t1 = (await req("GET", "/api/me/journey")).json.timeline;
  assert.equal(t1.stages.find((s) => s.key === "visa_started").done, true);

  // Unmark → removed.
  const unset = await req("POST", "/api/me/milestone", {
    key: "visa_started",
    done: false,
  });
  assert.ok(!unset.json.milestones.includes("visa_started"));

  await req("DELETE", "/api/me");
});

test("Dream Plan: dream fields and document checklist persist, drive readiness, and are auth-gated", async () => {
  const clean = await fetch(base + "/api/me/dream", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(clean.status, 401);
  const cleanDoc = await fetch(base + "/api/me/document", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key: "transcript", done: true }),
  });
  assert.equal(cleanDoc.status, 401);

  const testAddr = `dream_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Dream Flow",
    email: testAddr,
    password: "password123",
    consent: true,
  });

  // Dream fields: valid intake accepted, garbage intake dropped to empty.
  const dream = await req("PATCH", "/api/me/dream", {
    target_intake: "Fall 2027",
    career_goal: "Become a doctor",
    scholarship_required: true,
  });
  assert.equal(dream.status, 200);
  assert.equal(dream.json.student.target_intake, "Fall 2027");
  assert.equal(dream.json.student.scholarship_required, true);
  const badIntake = await req("PATCH", "/api/me/dream", {
    target_intake: "whenever",
    career_goal: "",
    scholarship_required: false,
  });
  assert.equal(
    badIntake.json.student.target_intake,
    "",
    "invalid intake is rejected, not stored",
  );

  // scholarship_required=true now adds a scholarship readiness dimension.
  let j = await req("GET", "/api/me/journey");
  // (badIntake set scholarship_required false again) set it true for the check
  await req("PATCH", "/api/me/dream", {
    target_intake: "Fall 2027",
    scholarship_required: true,
  });
  j = await req("GET", "/api/me/journey");
  assert.ok(
    j.json.readiness.some((r) => r.key === "scholarship"),
    "scholarship readiness appears when required",
  );

  // Documents: unknown rejected, valid persists and lifts document readiness.
  const bad = await req("POST", "/api/me/document", {
    key: "not_a_doc",
    done: true,
  });
  assert.equal(bad.status, 400);
  const before = (await req("GET", "/api/me/journey")).json.readiness.find(
    (r) => r.key === "documents",
  ).score;
  await req("POST", "/api/me/document", { key: "transcript", done: true });
  await req("POST", "/api/me/document", { key: "passport", done: true });
  const jj = await req("GET", "/api/me/journey");
  assert.equal(jj.json.documents.filter((d) => d.done).length, 2);
  const after = jj.json.readiness.find((r) => r.key === "documents").score;
  assert.ok(after > before, "document readiness rose after marking documents");

  // Unmark clears it.
  const un = await req("POST", "/api/me/document", {
    key: "transcript",
    done: false,
  });
  assert.ok(!un.json.documents.transcript);

  await req("DELETE", "/api/me");
});

test("GET /journey SSR fallback is noindex and prompts sign-in", async () => {
  const r = await req("GET", "/journey");
  assert.equal(r.status, 200);
  assert.match(r.text, /content="noindex/);
  assert.match(r.text, /Dream Plan/);
});

test("auth round-trip: register → me → save → export → delete", async () => {
  const email = `test_${Date.now()}@example.com`;

  const reg = await req("POST", "/api/auth/register", {
    full_name: "Test User",
    email,
    password: "password123",
    consent: true,
  });
  assert.equal(reg.status, 201);
  assert.ok(jar.uv_token, "auth cookie set");
  assert.equal(
    "password_hash" in reg.json.student,
    false,
    "no password hash leaked",
  );

  const me = await req("GET", "/api/auth/me");
  assert.equal(me.status, 200);
  assert.equal(me.json.student.email, email);

  const anyId = (await req("GET", "/api/universities?limit=1")).json
    .universities[0].id;
  const save = await req("POST", `/api/me/saved/${anyId}`);
  assert.deepEqual(save.json.saved_universities, [anyId]);

  const exp = await req("GET", "/api/me/export");
  assert.equal(exp.json.account.email, email);

  const del = await req("DELETE", "/api/me");
  assert.equal(del.status, 200);
  const meGone = await req("GET", "/api/auth/me");
  assert.equal(meGone.status, 401); // session cleared + account gone
});

test("POST /me/logout-everywhere revokes this session AND every previously issued token", async () => {
  const email = `logout_${Date.now()}@example.com`;
  const reg = await req("POST", "/api/auth/register", {
    full_name: "Logout Test",
    email,
    password: "password123",
    consent: true,
  });
  assert.equal(reg.status, 201);
  const staleToken = jar.uv_token;
  assert.ok(staleToken, "auth cookie set");

  const out = await req("POST", "/api/me/logout-everywhere");
  assert.equal(out.status, 200);
  assert.equal(out.json.ok, true);

  const meAfter = await req("GET", "/api/auth/me");
  assert.equal(meAfter.status, 401, "this session is logged out too");

  // The real security property: a JWT signed before the call is rejected
  // everywhere, not just the cookie the test jar happens to hold now.
  const stale = await fetch(base + "/api/auth/me", {
    headers: { Cookie: `uv_token=${staleToken}` },
  });
  assert.equal(stale.status, 401);

  await req("POST", "/api/auth/login", { email, password: "password123" });
  await req("DELETE", "/api/me"); // cleanup
});

test("POST /me/logout-everywhere requires authentication", async () => {
  const clean = await fetch(base + "/api/me/logout-everywhere", {
    method: "POST",
  }); // no cookies
  assert.equal(clean.status, 401);
});

test("POST /auth/verify-email is rate limited (found missing during security review)", async () => {
  const headers = {
    "Content-Type": "application/json",
    "X-Forwarded-For": "rl-test-verify-email",
  };
  const body = JSON.stringify({ token: "a".repeat(64) });
  let last;
  for (let i = 0; i < 20; i++)
    last = await fetch(base + "/api/auth/verify-email", {
      method: "POST",
      headers,
      body,
    });
  assert.equal(
    last.status,
    400,
    "the 20th attempt is still processed (just rejected as an unknown token)",
  );
  const blocked = await fetch(base + "/api/auth/verify-email", {
    method: "POST",
    headers,
    body,
  });
  assert.equal(blocked.status, 429);
});

test("email verification: full flow, plus invalid/expired tokens rejected", async () => {
  const testAddr = `verify_${Date.now()}@example.com`;
  let capturedLink;
  const original = emailService.sendVerificationEmail;
  emailService.sendVerificationEmail = (student, link) => {
    capturedLink = link;
    return Promise.resolve({ sent: false });
  };
  try {
    const reg = await req("POST", "/api/auth/register", {
      full_name: "Verify Flow",
      email: testAddr,
      password: "password123",
      consent: true,
    });
    assert.equal(reg.status, 201);
    assert.equal(
      reg.json.student.email_verified,
      false,
      "unverified at registration",
    );
    assert.ok(
      capturedLink,
      "verification link was generated and handed to the email service",
    );

    const token = new URL(capturedLink).searchParams.get("token");
    assert.match(
      token,
      /^[0-9a-f]{64}$/,
      "raw token is 32 random bytes as hex",
    );

    const bad = await req("POST", "/api/auth/verify-email", {
      token: "f".repeat(64),
    });
    assert.equal(
      bad.status,
      400,
      "a well-formed but unknown token is rejected",
    );

    const malformed = await req("POST", "/api/auth/verify-email", {
      token: "not-a-token",
    });
    assert.equal(malformed.status, 400);

    const ok = await req("POST", "/api/auth/verify-email", { token });
    assert.equal(ok.status, 200);

    const me = await req("GET", "/api/auth/me");
    assert.equal(me.json.student.email_verified, true);

    // A token is single-use — the hash is cleared on success.
    const reused = await req("POST", "/api/auth/verify-email", { token });
    assert.equal(reused.status, 400);
  } finally {
    emailService.sendVerificationEmail = original;
    await req("DELETE", "/api/me").catch(() => {});
  }
});

test("POST /me/resend-verification requires auth, is disabled while email is dormant", async () => {
  const clean = await fetch(base + "/api/me/resend-verification", {
    method: "POST",
  }); // no cookies
  assert.equal(clean.status, 401);

  const testAddr = `resend_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "Resend Test",
    email: testAddr,
    password: "password123",
    consent: true,
  });
  // email.ENABLED is false in this test run (no RESEND_API_KEY) — the route
  // must say so rather than pretend to send.
  const r = await req("POST", "/api/me/resend-verification");
  assert.equal(r.status, 400);
  await req("DELETE", "/api/me");
});

test("PATCH /me/profile succeeds for an unverified student while email is dormant (zero behavior change)", async () => {
  const testAddr = `dormant_gate_${Date.now()}@example.com`;
  const reg = await req("POST", "/api/auth/register", {
    full_name: "Dormant Gate",
    email: testAddr,
    password: "password123",
    consent: true,
  });
  assert.equal(reg.json.student.email_verified, false);
  const patch = await req("PATCH", "/api/me/profile", {
    degree_level: "Master",
  });
  assert.equal(
    patch.status,
    200,
    "requireVerifiedEmail must be a no-op while email.ENABLED is false",
  );
  await req("DELETE", "/api/me");
});

test("forgot-password always responds 200, whether or not the account exists (no enumeration)", async () => {
  const testAddr = `forgot_${Date.now()}@example.com`;
  let capturedLink;
  const original = emailService.sendPasswordResetEmail;
  const origEnabled = emailService.ENABLED;
  emailService.ENABLED = true; // exercise the deliverable path; send is stubbed
  emailService.sendPasswordResetEmail = (student, link) => {
    capturedLink = link;
    return Promise.resolve({ sent: false });
  };
  try {
    await req("POST", "/api/auth/register", {
      full_name: "Forgot Flow",
      email: testAddr,
      password: "password123",
      consent: true,
    });

    const real = await req("POST", "/api/auth/forgot-password", {
      email: testAddr,
    });
    assert.equal(real.status, 200);
    assert.ok(capturedLink, "a reset link was generated for a real account");

    capturedLink = undefined;
    const fake = await req("POST", "/api/auth/forgot-password", {
      email: `nobody_${Date.now()}@example.com`,
    });
    assert.equal(
      fake.status,
      200,
      "identical response for a non-existent account",
    );
    assert.equal(
      capturedLink,
      undefined,
      "no email/token generated for an account that does not exist",
    );
  } finally {
    emailService.sendPasswordResetEmail = original;
    emailService.ENABLED = origEnabled;
    await req("DELETE", "/api/me").catch(() => {});
  }
});

test("password reset: valid token changes the password and invalidates every existing session", async () => {
  const testAddr = `reset_${Date.now()}@example.com`;
  let capturedLink;
  const original = emailService.sendPasswordResetEmail;
  const origEnabled = emailService.ENABLED;
  emailService.ENABLED = true; // exercise the deliverable path; send is stubbed
  emailService.sendPasswordResetEmail = (student, link) => {
    capturedLink = link;
    return Promise.resolve({ sent: false });
  };
  try {
    await req("POST", "/api/auth/register", {
      full_name: "Reset Flow",
      email: testAddr,
      password: "password123",
      consent: true,
    });
    const staleToken = jar.uv_token; // the session created at registration

    await req("POST", "/api/auth/forgot-password", { email: testAddr });
    const resetToken = new URL(capturedLink).searchParams.get("token");

    const badPw = await req("POST", "/api/auth/reset-password", {
      token: resetToken,
      password: "short",
    });
    assert.equal(
      badPw.status,
      400,
      "new password still goes through the min-length rule",
    );

    const ok = await req("POST", "/api/auth/reset-password", {
      token: resetToken,
      password: "newpassword456",
    });
    assert.equal(ok.status, 200);

    // The pre-reset session is dead — same revocation path as logout-everywhere.
    const staleCheck = await fetch(base + "/api/auth/me", {
      headers: { Cookie: `uv_token=${staleToken}` },
    });
    assert.equal(staleCheck.status, 401);

    // Reused reset token is rejected (cleared on success).
    const reused = await req("POST", "/api/auth/reset-password", {
      token: resetToken,
      password: "anotherpassword789",
    });
    assert.equal(reused.status, 400);

    // The new password actually works.
    const login = await req("POST", "/api/auth/login", {
      email: testAddr,
      password: "newpassword456",
    });
    assert.equal(login.status, 200);
  } finally {
    emailService.sendPasswordResetEmail = original;
    emailService.ENABLED = origEnabled;
    await req("DELETE", "/api/me").catch(() => {});
  }
});

test("change-email: full flow — requires correct password, resets verification, notifies the old address, invalidates other sessions", async () => {
  const oldAddr = `changeold_${Date.now()}@example.com`;
  const newAddr = `changenew_${Date.now()}@example.com`;
  let verifyLink, noticeTo, noticeOld, noticeNew;
  const originalVerify = emailService.sendVerificationEmail;
  const originalNotice = emailService.sendEmailChangedNotice;
  emailService.sendVerificationEmail = (student, link) => {
    verifyLink = link;
    return Promise.resolve({ sent: false });
  };
  emailService.sendEmailChangedNotice = (name, o, n) => {
    noticeTo = o;
    noticeOld = o;
    noticeNew = n;
    return Promise.resolve({ sent: false });
  };
  try {
    await req("POST", "/api/auth/register", {
      full_name: "Change Email Flow",
      email: oldAddr,
      password: "password123",
      consent: true,
    });
    const preChangeToken = jar.uv_token;

    const wrongPw = await req("POST", "/api/me/change-email", {
      new_email: newAddr,
      password: "wrongpassword",
    });
    assert.equal(wrongPw.status, 401);

    const ok = await req("POST", "/api/me/change-email", {
      new_email: newAddr,
      password: "password123",
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.json.student.email, newAddr);
    assert.equal(
      ok.json.student.email_verified,
      false,
      "the new address is unverified until proven",
    );

    // Notice went to the OLD address, verification link is for the NEW one.
    assert.equal(noticeTo, oldAddr);
    assert.equal(noticeNew, newAddr);
    assert.ok(
      verifyLink,
      "a fresh verification email was sent to the new address",
    );

    // This request's own session survives (cookie was reissued)...
    const meNow = await req("GET", "/api/auth/me");
    assert.equal(meNow.status, 200);
    assert.equal(meNow.json.student.email, newAddr);

    // ...but a session token issued BEFORE the change is dead.
    const staleCheck = await fetch(base + "/api/auth/me", {
      headers: { Cookie: `uv_token=${preChangeToken}` },
    });
    assert.equal(staleCheck.status, 401);

    // The re-verification token actually works.
    const token = new URL(verifyLink).searchParams.get("token");
    const verify = await req("POST", "/api/auth/verify-email", { token });
    assert.equal(verify.status, 200);
    const meVerified = await req("GET", "/api/auth/me");
    assert.equal(meVerified.json.student.email_verified, true);

    // The old email now works for a fresh login attempt only via 404-equivalent (account no longer under that address).
    const loginOld = await req("POST", "/api/auth/login", {
      email: oldAddr,
      password: "password123",
    });
    assert.equal(loginOld.status, 401);
    const loginNew = await req("POST", "/api/auth/login", {
      email: newAddr,
      password: "password123",
    });
    assert.equal(loginNew.status, 200);
  } finally {
    emailService.sendVerificationEmail = originalVerify;
    emailService.sendEmailChangedNotice = originalNotice;
    await req("DELETE", "/api/me").catch(() => {});
  }
});

test("change-email requires authentication and rejects an email already in use", async () => {
  const clean = await fetch(base + "/api/me/change-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ new_email: "x@example.com", password: "x" }),
  });
  assert.equal(clean.status, 401);

  const addrA = `dupA_${Date.now()}@example.com`;
  const addrB = `dupB_${Date.now()}@example.com`;
  await req("POST", "/api/auth/register", {
    full_name: "A",
    email: addrA,
    password: "password123",
    consent: true,
  });
  await req("POST", "/api/auth/logout");
  await req("POST", "/api/auth/register", {
    full_name: "B",
    email: addrB,
    password: "password123",
    consent: true,
  });
  // Logged in as B — try to change to A's email.
  const clash = await req("POST", "/api/me/change-email", {
    new_email: addrA,
    password: "password123",
  });
  assert.equal(clash.status, 409);
  await req("DELETE", "/api/me"); // deletes B
  await req("POST", "/api/auth/login", {
    email: addrA,
    password: "password123",
  });
  await req("DELETE", "/api/me"); // deletes A
});

test("register requires consent", async () => {
  const r = await req("POST", "/api/auth/register", {
    full_name: "X Y",
    email: `n_${Date.now()}@e.com`,
    password: "password123",
    consent: false,
  });
  assert.equal(r.status, 400);
});

test("register stores the product-updates opt-in when given", async () => {
  const email = `optin_${Date.now()}@example.com`;
  const reg = await req("POST", "/api/auth/register", {
    full_name: "Opt In",
    email,
    password: "password123",
    consent: true,
    updates_optin: true,
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.json.student.updates_optin, true);
  await req("DELETE", "/api/me"); // clean up
});

test("POST /api/pilot-leads requires name, work email and university name", async () => {
  const missing = await req("POST", "/api/pilot-leads", {
    contact_name: "A B",
  });
  assert.equal(missing.status, 400);

  const ok = await req("POST", "/api/pilot-leads", {
    contact_name: "Admissions Lead",
    work_email: `pilot_${Date.now()}@example.edu`,
    university_name: "Test University",
    country: "Finland",
  });
  assert.equal(ok.status, 201);
});

test("a filled honeypot field is accepted (looks like success) but not persisted", async () => {
  const before = store.read("pilot_leads").length;
  const r = await req("POST", "/api/pilot-leads", {
    contact_name: "Totally Real Person",
    work_email: `bot_${Date.now()}@example.edu`,
    university_name: "Spam University",
    company_website: "http://spam.example", // a real bot fills every field it finds
  });
  assert.equal(r.status, 201); // never reveal the trap was tripped
  assert.equal(store.read("pilot_leads").length, before); // ...but nothing was actually stored
});

test("GET /join permanently redirects to the B2B page (waitlist long retired)", async () => {
  const res = await fetch(base + "/join", { redirect: "manual" });
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "/for-universities");
});

test("the verified filter narrows results to the complete-profile tier", async () => {
  const all = await req("GET", "/api/universities?limit=1");
  const ver = await req("GET", "/api/universities?verified=1&limit=200");
  assert.ok(ver.json.count > 0, "verified tier is non-empty");
  assert.ok(
    ver.json.count < all.json.count,
    "verified tier is a strict subset",
  );
  assert.ok(ver.json.universities.every((u) => u.verified === true));
});

test("GET /api/universities/filters exposes verified/total counts", async () => {
  const r = await req("GET", "/api/universities/filters");
  assert.ok(r.json.counts.verified > 0);
  assert.ok(r.json.counts.total > r.json.counts.verified);
});

// --- Canonical host / cutover prep -----------------------------------------
// These cover the custom-domain switch: every public URL must advertise ONE
// origin, whichever hostname the request arrived on. Getting this wrong means
// the old and new domains each serve a complete, self-canonicalising copy of
// the site and split their ranking signals.

// The configured origin shares the test server's host but uses https, while the
// request itself is http. That keeps the canonical-host redirect quiet (hosts
// match) while still telling appOrigin and baseUrl apart: only appOrigin yields
// https here.
const configuredOrigin = () => "https://" + base.replace(/^https?:\/\//, "");

test("sitemap uses the configured origin, not the request scheme/host", async () => {
  process.env.UNIVERSO_APP_URL = configuredOrigin();
  try {
    const xml = await (await fetch(base + "/sitemap.xml")).text();
    assert.match(
      xml,
      new RegExp("<loc>" + configuredOrigin() + "/discover</loc>"),
    );
    assert.ok(
      !xml.includes("http://" + base.replace(/^https?:\/\//, "") + "/discover"),
      "must not fall back to the request-derived origin",
    );
  } finally {
    delete process.env.UNIVERSO_APP_URL;
  }
});

test("sitemap is not poisoned by whichever host asked first", async () => {
  // The old cache baked the origin in, so the first request decided the URLs
  // for every later one — one crawler on the wrong host and the sitemap lied
  // until the next restart.
  const hostPort = base.replace(/^https?:\/\//, "");
  process.env.UNIVERSO_APP_URL = "https://" + hostPort;
  let first;
  try {
    first = await (await fetch(base + "/sitemap.xml")).text();
  } finally {
    delete process.env.UNIVERSO_APP_URL;
  }

  process.env.UNIVERSO_APP_URL = "http://" + hostPort;
  try {
    const second = await (await fetch(base + "/sitemap.xml")).text();
    assert.match(
      first,
      new RegExp("<loc>https://" + hostPort + "/discover</loc>"),
    );
    assert.match(
      second,
      new RegExp("<loc>http://" + hostPort + "/discover</loc>"),
      "second request must rebuild, not reuse the first origin",
    );
  } finally {
    delete process.env.UNIVERSO_APP_URL;
  }
});

test("robots.txt points its Sitemap line at the configured origin", async () => {
  process.env.UNIVERSO_APP_URL = configuredOrigin();
  try {
    const txt = await (await fetch(base + "/robots.txt")).text();
    assert.ok(txt.includes("Sitemap: " + configuredOrigin() + "/sitemap.xml"));
  } finally {
    delete process.env.UNIVERSO_APP_URL;
  }
});

test("profile canonical points at the configured origin", async () => {
  process.env.UNIVERSO_APP_URL = configuredOrigin();
  try {
    const html = await (await fetch(base + "/university/aarhus")).text();
    assert.ok(
      html.includes(
        '<link rel="canonical" href="' +
          configuredOrigin() +
          '/university/aarhus"',
      ),
      "canonical must use the configured origin, not the request scheme",
    );
  } finally {
    delete process.env.UNIVERSO_APP_URL;
  }
});

test("canonical-host redirect stays dormant until UNIVERSO_APP_URL is set", async () => {
  delete process.env.UNIVERSO_APP_URL;
  const res = await fetch(base + "/discover", { redirect: "manual" });
  assert.equal(res.status, 200, "no configured origin → serve normally");
});

test("canonical-host redirect sends a GET on the wrong host to the real domain", async () => {
  process.env.UNIVERSO_APP_URL = "https://universo.example";
  try {
    const res = await fetch(base + "/university/aarhus?x=1", {
      redirect: "manual",
    });
    assert.equal(res.status, 301);
    assert.equal(
      res.headers.get("location"),
      "https://universo.example/university/aarhus?x=1",
      "path and query must survive the redirect",
    );
  } finally {
    delete process.env.UNIVERSO_APP_URL;
  }
});

test("canonical-host redirect leaves POSTs and /healthz alone", async () => {
  process.env.UNIVERSO_APP_URL = "https://universo.example";
  try {
    // A 301 on a POST drops the body — serve it rather than silently break it.
    const post = await fetch(base + "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "nobody@example.com",
        password: "wrong-password",
      }),
      redirect: "manual",
    });
    assert.ok(
      post.status !== 301,
      `POST must not redirect (got ${post.status})`,
    );

    // Render's health check can use an internal hostname; a 3xx reads as unhealthy.
    const health = await fetch(base + "/healthz", { redirect: "manual" });
    assert.equal(health.status, 200);
  } finally {
    delete process.env.UNIVERSO_APP_URL;
  }
});

test("appOrigin normalizes UNIVERSO_APP_URL to a bare origin", async () => {
  // Regression: the value in production was set to an address-bar copy that
  // carried a path (".../discover"), which got prepended to every route —
  // /discover/discover in the sitemap, /discover/verify-email in email links.
  const hostPort = base.replace(/^https?:\/\//, "");
  for (const value of [
    "http://" + hostPort + "/discover",
    "http://" + hostPort + "/discover/",
    "http://" + hostPort + "//",
  ]) {
    process.env.UNIVERSO_APP_URL = value;
    try {
      const xml = await (await fetch(base + "/sitemap.xml")).text();
      assert.ok(
        xml.includes("<loc>http://" + hostPort + "/discover</loc>"),
        `expected a bare origin for ${value}`,
      );
      assert.ok(
        !xml.includes("/discover/discover"),
        `path leaked through for ${value}`,
      );
    } finally {
      delete process.env.UNIVERSO_APP_URL;
    }
  }
});

test("appOrigin ignores an unparseable UNIVERSO_APP_URL instead of emitting broken links", async () => {
  process.env.UNIVERSO_APP_URL = "not a url";
  try {
    const xml = await (await fetch(base + "/sitemap.xml")).text();
    assert.match(xml, /<loc>http:\/\/127\.0\.0\.1:\d+\/discover<\/loc>/);
    assert.ok(!xml.includes("not a url"));
  } finally {
    delete process.env.UNIVERSO_APP_URL;
  }
});

// --- Compare (Task 3a) ------------------------------------------------------

test("GET /compare serves a noindex shell with a sign-in prompt for anonymous visitors", async () => {
  const r = await req("GET", "/compare");
  assert.equal(r.status, 200);
  assert.match(
    r.text,
    /noindex/,
    "a private shortlist view must not be indexed",
  );
  assert.match(r.text, /Compare your universities/);
  assert.match(r.text, /Sign in/);
});

test("track accepts a compare event and records only a bounded count", async () => {
  const r = await req("POST", "/api/track", { type: "compare", count: 4 });
  assert.equal(r.status, 204);

  // Out-of-range values are clamped rather than trusted — the client supplies this.
  const big = await req("POST", "/api/track", {
    type: "compare",
    count: 99999,
  });
  assert.equal(big.status, 204);
  const junk = await req("POST", "/api/track", {
    type: "compare",
    count: "not-a-number",
  });
  assert.equal(junk.status, 204);
});

test("track still rejects unknown event types", async () => {
  const r = await req("POST", "/api/track", { type: "compare_everything" });
  assert.equal(r.status, 400);
});

// --- SSR profile parity (Task 3b) -------------------------------------------
// The crawlable page is what Google and JS-disabled visitors get for all 300
// indexed profiles. It must carry the same facts as the client view, with the
// same honesty markers.

test("SSR profile carries living cost, deadline and fields of study", async () => {
  // Chalmers' deadline was checked on its official key-dates page (sources.deadline).
  const r = await req("GET", "/university/chalmers");
  assert.equal(r.status, 200);
  assert.match(
    r.text,
    /Living cost/,
    "living cost was missing from the crawlable page",
  );
  assert.match(r.text, /Application deadline/, "deadline was missing");
  assert.match(
    r.text,
    /Fields of study/,
    "fields of study section was missing",
  );
});

test("hand-entered deadline/requirements/tuition without an official source are not shown", async () => {
  // aarhus is one of the 40 hand-entered records whose file calls its deadline,
  // requirements and tuition "realistic estimates"; none has a source yet.
  const r = await req("GET", "/university/aarhus");
  assert.equal(r.status, 200);
  assert.doesNotMatch(r.text, /Application deadline/, "an unchecked deadline was shown as a fact");
  assert.doesNotMatch(r.text, /Jan 15 \(non-EU\)/);
  assert.doesNotMatch(r.text, /IELTS 6\.5/, "unchecked requirement text was shown");
  const api = await req("GET", "/api/universities/aarhus");
  assert.equal(api.status, 200);
  {
    const u = api.json.university || api.json;
    assert.notEqual(u.tuition_source, "curated_research");
    assert.equal(u.application_deadline || "", "");
  }
});

test("SSR profile marks estimates, so a crawler can't read them as verified", async () => {
  // Åbo Akademi has a country-level living-cost estimate and an estimated
  // teaching language — exactly the case the markers exist for.
  const r = await req("GET", "/university/eter-fi0003");
  assert.equal(r.status, 200);
  const hasEstMarker =
    /Living cost · est\./.test(r.text) || /Language · typical/.test(r.text);
  assert.ok(hasEstMarker, "an estimated figure rendered as a plain fact");
  if (/Living cost · est\./.test(r.text)) {
    assert.match(r.text, /~€/, "estimated money should keep its ~ prefix");
  }
});

test("SSR profile still omits tuition it hasn't researched", async () => {
  // The rule that must survive this change: no tuition row unless the figure
  // was hand-researched. A row that looks answered but isn't is the bug.
  const r = await req("GET", "/university/eter-fi0003");
  assert.ok(
    !/Tuition \(intl\)/.test(r.text),
    "unresearched tuition must stay omitted",
  );
});

// --- Navigation persistence (Task 4) ----------------------------------------

test("a shareable compare link is anonymous-readable: single-university lookup needs no auth", async () => {
  // /compare?ids=… fetches each university individually so a copied link opens
  // for whoever receives it. That only works while this endpoint stays public.
  const r = await req("GET", "/api/universities/aarhus");
  assert.equal(r.status, 200);
  assert.equal(r.json.university.id, "aarhus");
});

test("unknown university id returns 404 so one dead id can't break a shared comparison", async () => {
  // The compare view drops ids that fail rather than erroring the whole page —
  // that behaviour depends on this being a clean 404, not a 500.
  const r = await req("GET", "/api/universities/does-not-exist");
  assert.equal(r.status, 404);
  assert.match(r.json.error, /not found/i);
});

test("forgot-password reports delivery unavailable (and mints no token) when email is dormant", async () => {
  // The real production state today: no RESEND_API_KEY, so email can't be sent.
  // The endpoint must NOT pretend it did — the client relies on `delivery` to
  // avoid telling a user to check an inbox that will stay empty. And there's no
  // point storing a reset token nobody can receive.
  const testAddr = `dormant_${Date.now()}@example.com`;
  const origEnabled = emailService.ENABLED;
  const origSend = emailService.sendPasswordResetEmail;
  let sendCalled = false;
  emailService.ENABLED = false;
  emailService.sendPasswordResetEmail = () => {
    sendCalled = true;
    return Promise.resolve({ sent: false });
  };
  try {
    await req("POST", "/api/auth/register", {
      full_name: "Dormant Flow",
      email: testAddr,
      password: "password123",
      consent: true,
    });

    const r = await req("POST", "/api/auth/forgot-password", {
      email: testAddr,
    });
    assert.equal(r.status, 200);
    assert.equal(
      r.json.delivery,
      "unavailable",
      "must not claim an email was sent",
    );
    assert.equal(sendCalled, false, "no send attempted when email is dormant");

    // No token was persisted, so a later reset attempt has nothing to match.
    const stored = store.read("students").find((s) => s.email === testAddr);
    assert.ok(
      !stored.password_reset_token_hash,
      "no reset token minted while dormant",
    );
  } finally {
    emailService.ENABLED = origEnabled;
    emailService.sendPasswordResetEmail = origSend;
    await req("DELETE", "/api/me").catch(() => {});
  }
});

test("forgot-password reports delivery email when sending is available", async () => {
  const testAddr = `deliver_${Date.now()}@example.com`;
  const origEnabled = emailService.ENABLED;
  const origSend = emailService.sendPasswordResetEmail;
  emailService.ENABLED = true;
  emailService.sendPasswordResetEmail = () => Promise.resolve({ sent: true });
  try {
    await req("POST", "/api/auth/register", {
      full_name: "Deliver Flow",
      email: testAddr,
      password: "password123",
      consent: true,
    });
    const r = await req("POST", "/api/auth/forgot-password", {
      email: testAddr,
    });
    assert.equal(r.json.delivery, "email");
  } finally {
    emailService.ENABLED = origEnabled;
    emailService.sendPasswordResetEmail = origSend;
    await req("DELETE", "/api/me").catch(() => {});
  }
});

// --- Anonymous "What fits you?" quick-match (creative lead) ------------------

test("anonymous fit* params rank by match and attach honest per-card reasons", async () => {
  const r = await req(
    "GET",
    "/api/universities?verified=1&limit=5&fitFields=Computer%20Science&fitBudget=6000&fitCountry=Germany",
  );
  assert.equal(r.status, 200);
  assert.equal(
    r.json.sort,
    "match",
    "fit params should switch ranking to match",
  );
  const withReason = r.json.universities.filter(
    (u) => (u.match_reasons || []).length,
  );
  assert.ok(withReason.length > 0, "matched cards should carry a reason");
  assert.ok(
    withReason.some((u) => /Computer Science/.test(u.match_reasons[0])),
    "the field the visitor picked should appear in a reason",
  );
});

test("anonymous quick-match sanitizes junk and does not rank on it", async () => {
  const r = await req(
    "GET",
    "/api/universities?verified=1&limit=3&fitFields=NONSENSE&fitCountry=Atlantis",
  );
  assert.equal(r.status, 200);
  assert.notEqual(
    r.json.sort,
    "match",
    "unrecognized input must not trigger ranking",
  );
  assert.ok(
    !r.json.universities.some((u) => (u.match_reasons || []).length),
    "no reasons when nothing valid was supplied",
  );
});

test("the fit score is exposed but the internal component breakdown is not", async () => {
  const r = await req(
    "GET",
    "/api/universities?verified=1&limit=3&fitFields=Computer%20Science&fitBudget=6000",
  );
  for (const u of r.json.universities) {
    // The 0–100 fit score IS user-facing now (it drives the card's fit badge).
    assert.ok("match_score" in u, "fit score should be exposed");
    assert.ok(
      Number.isInteger(u.match_score) &&
        u.match_score >= 0 &&
        u.match_score <= 100,
      "fit score is a rounded 0–100 integer",
    );
    // The per-component breakdown stays server-side — the card shows a score
    // and one compressed reason, never the raw scoring internals.
    assert.ok(
      !("match_components" in u),
      "component breakdown must stay server-side",
    );
  }
});
