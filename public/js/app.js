/* Universo SPA — History-API router + views. Vanilla JS, no build step.
   Uses real paths (not hash) so the server can render each page for crawlers. */
(function () {
  ("use strict");

  const view = document.getElementById("view");

  // What the server sent for THIS url. Google indexes the page after scripts run,
  // so the app must not swap a specific server title for a generic one.
  const SSR_PATH = location.pathname;
  const SSR_TITLE = document.title;
  const SSR_HTML = view.innerHTML;
  // Pages that are complete as served (lib/seo-pages.js) — the app shows them
  // as they are instead of rendering its own version.
  const SERVER_PAGES = ["study-in-europe", "study-in", "study", "universities-in", "scholarship-deadlines", "scholarships-for"];
  const isServerPage = (pathname) =>
    SERVER_PAGES.includes(String(pathname).split(/[/?#]/)[1]);
  const setTitle = (t) => {
    document.title = location.pathname === SSR_PATH ? SSR_TITLE : t;
  };
  const PAGE_SIZE = 48;

  // Matching-profile option lists — the field list MUST mirror lib/fields.js
  // (both sides of the match draw from the same closed set).
  const MATCH = {
    FIELDS: [
      "Computer Science",
      "Engineering",
      "Business",
      "Law",
      "Medicine",
      "Natural Sciences",
      "Social Sciences",
      "Arts & Design",
      "Education",
      "Agriculture & Veterinary",
      "Hospitality & Services",
    ],
    LANGUAGES: [
      "English",
      "German",
      "French",
      "Spanish",
      "Italian",
      "Dutch",
      "Polish",
      "Portuguese",
      "Danish",
      "Swedish",
      "Finnish",
      "Czech",
      "Hungarian",
      "Romanian",
      "Greek",
    ],
    DEGREES: ["Bachelor", "Master", "PhD"],
    CITY: [
      ["large", "Large city"],
      ["mid", "Mid-size city"],
      ["small", "Small town"],
    ],
  };
  // Per-university application lifecycle (mirrors lib/journey.js#APPLICATION_STATUSES).
  const APP_STATUSES = [
    ["planning", "Planning"],
    ["preparing", "Preparing"],
    ["ready", "Ready to submit"],
    ["submitted", "Submitted"],
    ["under_review", "Under review"],
    ["accepted", "Accepted"],
    ["rejected", "Not accepted"],
  ];
  // The Dream Plan status picker shows only the four stages a student thinks in.
  // The underlying enum keeps its finer states (ready, under_review) for anyone
  // who set them before; those map onto the nearest of these for display.
  const DREAM_STATUSES = [
    ["preparing", "Preparing"],
    ["submitted", "Submitted"],
    ["accepted", "Accepted"],
    ["rejected", "Not accepted"],
  ];
  const dreamStatusValue = (s) =>
    ({ ready: "preparing", under_review: "submitted", planning: "preparing" }[s] || s);
  // Per-application document requirement levels (mirrors lib/journey.js#LEVELS).
  const LEVELS = [
    ["required", "Required"],
    ["recommended", "Recommended"],
    ["conditional", "Conditional"],
    ["not_required", "Not required"],
  ];
  // Scholarship tracking (mirrors lib/journey.js#SCHOLARSHIP_STATUSES).
  const SCHOLARSHIP_STATUSES = [
    ["researching", "Researching"],
    ["applying", "Applying"],
    ["applied", "Applied"],
  ];
  // Shortlist priority buckets (mirrors lib/journey.js#PRIORITIES).
  const PRIORITIES = [
    ["reach", "Reach"],
    ["target", "Target"],
    ["safety", "Safety"],
  ];
  // Email notification categories (mirrors lib/notify.js#NOTIFICATION_CATEGORIES).
  const NOTIF_LABELS = [
    ["weekly_digest", "Weekly summary", "A once-a-week recap of your deadlines and next steps."],
    ["deadline_reminders", "Deadline reminders", "A nudge as an application deadline approaches."],
    ["application_updates", "Application updates", "When something about a saved university changes."],
    ["scholarship_updates", "Scholarship matches", "New funding that fits where you're applying."],
  ];
  // Working copy of the profile while an onboarding/edit form is open.
  let draft = null;
  const emptyDraft = () => ({
    fields_of_interest: [],
    budget_max_eur_year: "",
    preferred_languages: [],
    degree_level: "",
    city_preference: "",
    country_preference: [],
    home_country: "",
  });

  const state = {
    user: null,
    savedIds: new Set(),
    filterMeta: null,
    // scope 'verified' (default) shows the complete-profile tier; 'all' adds
    // the full register (thin records, clearly labeled).
    // sort '' means "let the server decide" — which is match-ranking for a
    // student with a profile. It used to default to 'name', which silently
    // suppressed match ranking in the UI because an explicit sort always wins.
    // page is 1-based and drives the offset sent to the API.
    discover: {
      q: "",
      scope: "verified",
      country: "",
      region: "",
      type: "",
      field: "",
      language: "",
      degree: "",
      maxTuition: "",
      sort: "",
      page: 1,
    },
    results: { items: [], total: 0, offset: 0, hasMore: false, loading: false },
  };

  // ---- helpers ------------------------------------------------------------
  const esc = (s) =>
    String(s == null ? "" : s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );

  const initials = (name) =>
    String(name || "")
      .replace(/\b(The|University|of|and|de|di|du|College)\b/gi, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] || "")
      .join("")
      .toUpperCase() || "U";

  // Card cover fallbacks: a fixed set of brand-adjacent gradients (navy/teal/
  // deep tones) picked deterministically per university. Replaces the old
  // random-hue generator, which produced muddy browns/purples that made the
  // directory look like a database dump rather than one designed product.
  const COVERS = [
    ["#0B1F3A", "#14528a"],
    ["#0d3b4f", "#14b8a6"],
    ["#12294d", "#0d9488"],
    ["#1b3a66", "#2a6f97"],
    ["#0B1F3A", "#3a5a8c"],
    ["#123f3a", "#0f766e"],
    ["#1e3a5f", "#468faf"],
    ["#0f2e4d", "#1a7f8c"],
  ];
  function gradient(seed) {
    let h = 0;
    for (let i = 0; i < String(seed).length; i++)
      h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    const [a, b] = COVERS[h % COVERS.length];
    return `linear-gradient(135deg, ${a}, ${b})`;
  }

  // Inline SVG icons (stroke follows currentColor) — replaces the raw emoji
  // that made empty states and section markers read as placeholders.
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
    alert:
      '<path d="M12 3 2 21h20L12 3z"/><path d="M12 10v5"/><circle cx="12" cy="18" r=".5"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="M8 12.5l2.5 2.5L16 9"/>',
    pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    award:
      '<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5 7 22l5-2.5L17 22l-1.5-8.5"/>',
    spark:
      '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.5 2.5M16.5 16.5 19 19M19 5l-2.5 2.5M7.5 16.5 5 19"/>',
    target:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    calendar:
      '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9h18M8 2.5v4M16 2.5v4"/>',
  };
  // The Universo mark for client-rendered views (auth card). Cloned from the
  // shell's nav logo, which the server fills from lib/brand.js — one source, so
  // this can never drift from the rest of the product.
  const brandMark = () => {
    const m = document.querySelector(".topbar .brand__mark svg");
    return m ? m.outerHTML : "";
  };

  const icon = (name, size = 44) =>
    `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  // Consistent, designed empty/locked/error states (previously a lone emoji
  // floating in whitespace).
  function emptyState({ iconName, title, sub, ctaHref, ctaLabel, secondary }) {
    return `
      <div class="empty-card">
        <div class="empty-card__icon">${icon(iconName)}</div>
        <h3>${esc(title)}</h3>
        ${sub ? `<p class="muted">${esc(sub)}</p>` : ""}
        <div class="empty-card__actions">
          ${ctaHref ? `<a class="btn btn--primary" href="${esc(ctaHref)}">${esc(ctaLabel)}</a>` : ""}
          ${secondary || ""}
        </div>
      </div>`;
  }

  function domainOf(u) {
    if (u.domain) return u.domain;
    const url = u.application_link || u.website || "";
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  }

  function logoHtml(u, cls) {
    const d = domainOf(u);
    const img = d
      ? `<img src="${esc(API.logoUrl(d))}" alt="" loading="lazy" onerror="this.remove()">`
      : "";
    return `<span class="logo ${cls || ""}">${esc(initials(u.name))}${img}</span>`;
  }

  const nfmt = (n) => Number(n).toLocaleString("en-US");

  const money = (r) => {
    if (!r) return null;
    if (r.min === 0 && r.max === 0) return "No tuition fee";
    const fmt = (n) => `€${nfmt(n)}`;
    return r.min === r.max
      ? `${fmt(r.min)}/${r.period}`
      : `${fmt(r.min)}–${fmt(r.max)}/${r.period}`;
  };

  // Neutral, non-personalized facts line shown to anonymous visitors on a
  // profile — no "fits you" claim (they have no profile). Tuition is only a
  // figure when hand-researched (honest-tuition rule); estimates are omitted.
  function quickFactsLine(u) {
    const bits = [];
    const langs = (u.language_of_instruction || []).slice(0, 2).join(", ");
    if (langs) bits.push(`Teaches in ${langs}`);
    if (u.legal_status)
      bits.push(
        `${u.legal_status} ${(u.institution_type || "university").toLowerCase()}`,
      );
    else if (u.institution_type) bits.push(u.institution_type);
    const t = money(u.tuition_range);
    if (t && u.tuition_source === "curated_research") bits.push(t);
    return bits.map(esc).join(" · ");
  }

  let toastTimer;
  function toast(msg, isError) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.className = "toast show" + (isError ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.className = "toast"), 2800);
  }

  function setActiveNav(name) {
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const active = a.dataset.nav === name;
      a.classList.toggle("is-active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  // ---- Last-viewed university ---------------------------------------------
  // Task 5 ("Continue where you left off") needs to know the last profile this
  // person opened, which the URL can't answer once they've navigated away.
  // localStorage rather than the student record: it works for the anonymous
  // visitors who make up most traffic, costs no request, and holds nothing
  // personal — a public university id and a timestamp.
  const LAST_VIEWED_KEY = "uv_last_viewed";

  function rememberLastViewed(u) {
    try {
      localStorage.setItem(
        LAST_VIEWED_KEY,
        JSON.stringify({ id: u.id, name: u.name, at: Date.now() }),
      );
    } catch {
      // Private mode or a full quota — losing this is not worth an error.
    }
  }

  /** @returns {{id:string,name:string,at:number}|null} */
  function readLastViewed() {
    try {
      const v = JSON.parse(localStorage.getItem(LAST_VIEWED_KEY) || "null");
      return v && typeof v.id === "string" && v.id ? v : null;
    } catch {
      return null;
    }
  }

  // ---- Anonymous "What fits you?" quick-match ------------------------------
  // Lets a visitor feel the personalized matching — the one thing Universo does
  // that a plain directory doesn't — WITHOUT an account. Answers live in
  // localStorage and ride along as fit* params on the results request; the
  // server ranks with the same engine a logged-in profile uses. The account ask
  // then comes after the value has been felt, not before.
  const QUICK_MATCH_KEY = "uv_quickmatch";

  function readQuickMatch() {
    try {
      const v = JSON.parse(localStorage.getItem(QUICK_MATCH_KEY) || "null");
      if (!v || typeof v !== "object") return null;
      // Only meaningful once field or budget is set — mirrors the server's
      // hasProfile check, so the UI never claims matches the ranking won't honour.
      return v.field || v.budget ? v : null;
    } catch {
      return null;
    }
  }

  function writeQuickMatch(v) {
    try {
      localStorage.setItem(QUICK_MATCH_KEY, JSON.stringify(v));
    } catch {
      /* private mode / quota — losing this only means no anonymous ranking */
    }
  }

  function clearQuickMatch() {
    try {
      localStorage.removeItem(QUICK_MATCH_KEY);
    } catch {
      /* best-effort */
    }
  }

  // Usage beacons carry only what the admin uses: a visit, or which university
  // was opened. Filters are recorded server-side with each search (with the
  // result count), so there is no separate filter beacon.
  const trackPageview = () => API.track({ type: "pageview" });
  const trackProfileView = (uni) => API.track({ type: "profile_view", uni });
  const trackFilter = () => {};

  // ---- History-API router -------------------------------------------------
  // Set once we've pushed at least one in-app entry, so a "back" control knows
  // there's an entry behind us to return to (vs a deep-link first load).
  let inAppNav = false;
  function navigate(pathname, replace) {
    if (pathname !== location.pathname) {
      // Before the new entry exists — a replace overwrites this one, so there
      // is nothing about it worth keeping.
      if (!replace) {
        rememberScroll();
        inAppNav = true;
      }
      history[replace ? "replaceState" : "pushState"]({}, "", pathname);
    }
    render();
  }

  // Intercept same-origin link clicks so navigation stays a SPA transition.
  // Standalone pages (B2B pitch, partner dashboard, admin) are NOT SPA routes —
  // those need a real page load.
  const STANDALONE_PATHS = ["/for-universities", "/partners", "/admin"];
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    const href = a.getAttribute("href");
    if (
      !href ||
      !href.startsWith("/") ||
      a.target === "_blank" ||
      a.hasAttribute("download")
    )
      return;
    if (
      STANDALONE_PATHS.some(
        (p) =>
          href === p || href.startsWith(p + "#") || href.startsWith(p + "?"),
      )
    )
      return;
    if (isServerPage(href)) return; // a real page load
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    // A "back" control (e.g. the profile's "← Back to discover") returns to the
    // entry we came from — which carries the remembered scroll offset — instead
    // of pushing a fresh page that starts at the top. Falls back to a normal
    // navigation when the profile was a deep-link first load (nothing behind us).
    if (a.hasAttribute("data-back") && inAppNav) {
      history.back();
      return;
    }
    navigate(href);
  });
  window.addEventListener("popstate", render);

  const go = navigate;

  // ---- university card ----------------------------------------------------
  function metaChips(u) {
    const chips = [];
    if (u.ranking && u.ranking.world_rank) {
      chips.push(
        `<span class="chip chip--rank">${icon("award", 13)} #${esc(u.ranking.world_rank)} world</span>`,
      );
    }
    // Tuition chip only for hand-researched figures — estimate ranges are not
    // shown as numbers anywhere (see the profile view's "Check official site").
    const t = money(u.tuition_range);
    if (t && u.tuition_source === "curated_research") {
      chips.push(`<span class="chip chip--gold">${esc(t)}</span>`);
    }
    // A curated scholarship lists this university — a quiet funding signal.
    if (u.has_funding)
      chips.push(
        `<span class="chip chip--funding">${icon("award", 13)} Funding available</span>`,
      );
    // Deadline only exists for the ~40 curated unis — honest when shown, and
    // its absence on register entries is honest too (we don't invent one).
    if (u.application_deadline)
      chips.push(
        `<span class="chip chip--deadline">${icon("calendar", 13)} ${esc(u.application_deadline)}</span>`,
      );
    const langs = (u.language_of_instruction || []).slice(0, 2).join(", ");
    if (langs)
      chips.push(`<span class="chip chip--plain">${esc(langs)}</span>`);
    if ((u.degree_levels || []).length)
      chips.push(
        `<span class="chip">${esc(u.degree_levels.join(" · "))}</span>`,
      );
    else if (u.institution_type)
      chips.push(`<span class="chip">${esc(u.institution_type)}</span>`);
    return chips.join("");
  }

  // Real cached photo when the server has already resolved one (never
  // triggers a fresh lookup from the grid — see server.js `withPhoto`), a
  // subtle building glyph over the brand gradient otherwise, so a missing
  // photo reads as a deliberate placeholder rather than a broken image.
  function coverStyle(u) {
    return u.cover_photo_url
      ? `background:linear-gradient(rgba(11,31,58,.15),rgba(11,31,58,.55)),url('${esc(u.cover_photo_url)}') center/cover no-repeat`
      : `background:${gradient(u.id)}`;
  }
  const PLACEHOLDER_GLYPH =
    '<svg class="uni-card__glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M3 21h18M4 21V9l8-5 8 5v12M9 21v-6h6v6"/></svg>';

  // A FIT band (not admission odds) from the matcher's 0–100 score. The list is
  // already ordered by this, so the band just names what the ordering means.
  function fitBand(score) {
    if (score == null) return null;
    if (score >= 90) return { label: "Strong match", cls: "fit--strong" };
    if (score >= 65) return { label: "Good match", cls: "fit--good" };
    return { label: "Partial match", cls: "fit--partial" };
  }

  function uniCard(u) {
    const saved = state.savedIds.has(u.id);
    const band = fitBand(u.match_score);
    return `
      <article class="uni-card">
        <a class="uni-card__cover" href="/university/${esc(u.id)}" style="${coverStyle(u)}" aria-label="${esc(u.name)}">
          ${!u.cover_photo_url ? PLACEHOLDER_GLYPH : ""}
          ${
            u.source === "curated"
              ? '<span class="uni-card__tier">★ Curated</span>'
              : u.verified
                ? '<span class="uni-card__tier uni-card__tier--verified">✓ Verified profile</span>'
                : ""
          }
          <span class="uni-card__badge">${esc(u.country)}</span>
          <span class="uni-card__loc">${esc(u.city || u.country)}</span>
        </a>
        <div class="uni-card__body">
          ${band ? `<div class="uni-card__fit ${band.cls}"><span class="uni-card__fit-score">${u.match_score}</span><span class="uni-card__fit-label">${band.label}</span></div>` : ""}
          <div class="uni-card__title">
            ${logoHtml(u, "logo--card")}
            <div><a href="/university/${esc(u.id)}"><h3 class="uni-card__name">${esc(u.name)}</h3></a></div>
          </div>
          <p class="uni-card__desc">${esc(u.short_description || "")}</p>
          <div class="uni-card__meta">${metaChips(u)}</div>
          ${(u.match_reasons || []).length ? `<p class="match-why">${icon("target", 14)} ${esc(u.match_reasons.join(" · "))}</p>` : ""}
          <div class="card-actions">
            <button class="btn btn--sm ${saved ? "btn--saved" : "btn--primary"}" data-save="${esc(u.id)}" style="flex:1">
              ${saved ? `${icon("bookmark", 15)} Shortlisted` : "＋ Save to shortlist"}
            </button>
          </div>
        </div>
      </article>`;
  }

  // Reflect a save/unsave on every visible button for that university WITHOUT
  // re-rendering the page — a full render() here reset the scroll position, so
  // saving something mid-list yanked the user back to the top.
  function paintSaveButtons(id) {
    const saved = state.savedIds.has(id);
    document
      .querySelectorAll(`[data-save="${CSS.escape(id)}"]`)
      .forEach((b) => {
        b.classList.toggle("btn--saved", saved);
        b.classList.toggle(
          "btn--primary",
          !saved && b.classList.contains("btn--sm"),
        );
        b.classList.toggle(
          "btn--ghost",
          !saved && !b.classList.contains("btn--sm"),
        );
        b.innerHTML = saved ? `${icon("bookmark", 15)} Shortlisted` : "＋ Save to shortlist";
        b.disabled = false;
      });
  }

  async function handleSaveClick(id, btn) {
    if (!state.user) {
      // Lightweight inline prompt, not a hard redirect: the button itself
      // becomes the sign-up link so the visitor keeps their place in the list.
      const next = encodeURIComponent(location.pathname);
      btn.outerHTML = `<a class="btn btn--sm btn--gold" style="flex:1" href="/account?mode=register&src=save-prompt&next=${next}">Sign up to save →</a>`;
      toast("Saving needs a free account — it takes 30 seconds");
      return;
    }
    const wasSaved = state.savedIds.has(id);
    btn.disabled = true;
    try {
      if (wasSaved) {
        await API.unsave(id);
        state.savedIds.delete(id);
        toast("Removed from saved");
      } else {
        await API.save(id);
        state.savedIds.add(id);
        toast("Added to your shortlist ✓");
      }
      paintSaveButtons(id);
      // Only the Saved list actually changes shape when an item is removed.
      if (location.pathname.startsWith("/saved")) render();
    } catch (e) {
      toast(e.message, true);
      btn.disabled = false;
    }
  }

  document.addEventListener("click", (e) => {
    const saveBtn = e.target.closest("[data-save]");
    if (saveBtn) handleSaveClick(saveBtn.dataset.save, saveBtn);
    if (e.target.closest("[data-chip]")) onDraftClick(e);
  });

  // =========================================================================
  // Views
  // =========================================================================
  // ---- Discover state <-> URL --------------------------------------------
  // Filters, search, scope, sort and page live in the query string, so a
  // filtered view is shareable and survives a reload/refresh.
  function discoverFromUrl() {
    const p = new URLSearchParams(location.search);
    const d = state.discover;
    d.q = p.get("q") || "";
    d.scope = p.get("scope") === "all" ? "all" : "verified";
    d.country = p.get("country") || "";
    d.region = p.get("region") || "";
    d.type = p.get("type") || "";
    d.field = p.get("field") || "";
    d.language = p.get("language") || "";
    d.degree = p.get("degree") || "";
    d.maxTuition = p.get("maxTuition") || "";
    d.sort = p.get("sort") || "";
    d.via = p.get("via") || "";
    d.page = Math.max(1, parseInt(p.get("page"), 10) || 1);
  }

  function syncDiscoverUrl() {
    const d = state.discover;
    const p = new URLSearchParams();
    // Only non-default values are written, so a clean browse stays at /discover.
    if (d.q) p.set("q", d.q);
    if (d.scope === "all") p.set("scope", "all");
    [
      "country",
      "region",
      "type",
      "field",
      "language",
      "degree",
      "maxTuition",
      "sort",
      "via",
    ].forEach((k) => {
      if (d[k]) p.set(k, d[k]);
    });
    if (d.page > 1) p.set("page", String(d.page));
    const qs = p.toString();
    history.replaceState({}, "", "/discover" + (qs ? `?${qs}` : ""));
  }

  async function renderDiscover() {
    // Browsing is public — no account needed. Only actions (saving,
    // recommendations) gate on login, at the moment of the action.
    discoverFromUrl();
    setActiveNav("discover");
    setTitle("Discover universities in Europe — Universo");
    const d = state.discover;

    if (!state.filterMeta) {
      try {
        state.filterMeta = await API.filters();
      } catch {
        state.filterMeta = {
          countries: [],
          institution_types: [],
          fields_of_study: [],
          languages: [],
          degree_levels: [],
        };
      }
    }
    const m = state.filterMeta;
    const opts = (arr, sel) =>
      (arr || [])
        .map(
          (v) =>
            `<option value="${esc(v)}" ${v === sel ? "selected" : ""}>${esc(v)}</option>`,
        )
        .join("");
    const budgets = [
      ["", "Any budget"],
      ["1000", "Under €1,000/yr"],
      ["3000", "Under €3,000/yr"],
      ["6000", "Under €6,000/yr"],
      ["12000", "Under €12,000/yr"],
      ["20000", "Under €20,000/yr"],
    ];

    // One-tap discovery shortcuts. Each is just a combination of EXISTING
    // filters (region/language/budget) — honest, no new data — and active only
    // when the current filters match its triple exactly, so they're mutually
    // exclusive and also light up if the student sets the same filters by hand.
    const PRESETS = [
      { id: "eu-affordable", label: "🇪🇺 Affordable, English-taught, EU", region: "EU", language: "English", maxTuition: "6000" },
    ];
    const presetActive = (p) =>
      d.region === p.region && d.language === p.language && d.maxTuition === p.maxTuition;
    const counts = m.counts || {};
    const verifiedN = counts.verified ? nfmt(counts.verified) : "300";
    const totalN = counts.total ? nfmt(counts.total) : "2,899";
    const profiled = !!(state.user && state.user.profile_completed);

    // Anonymous "What fits you?" card — two states: a prompt to answer, or a
    // summary of the active match with the account-save CTA. Built here so it
    // can reuse the opts()/budgets/m helpers already in scope.
    const qm = state.user ? null : readQuickMatch();
    const budgetLabel = (v) =>
      (budgets.find(([val]) => val === String(v)) || [, ""])[1];
    const quickMatchHtml = qm
      ? `
      <section class="quickmatch quickmatch--active" aria-label="Your matches">
        <div class="quickmatch__body">
          <p class="quickmatch__eyebrow">${icon("target", 15)} Best matches for you</p>
          <p class="quickmatch__summary">${[
            qm.field,
            qm.country,
            qm.budget ? budgetLabel(qm.budget) : "",
          ]
            .filter(Boolean)
            .map(esc)
            .join(" · ")}</p>
        </div>
        <div class="quickmatch__actions">
          <a class="btn btn--primary btn--sm" href="/account?mode=register&src=quickmatch&next=%2Fonboarding">Save these — free account</a>
          <button class="link-btn" id="qm-edit" type="button">Edit</button>
        </div>
      </section>`
      : `
      <section class="quickmatch" aria-label="What fits you">
        <p class="quickmatch__eyebrow">Find what fits you</p>
        <p class="quickmatch__lead">Answer three quick questions — no account needed — and we'll rank these by how well they fit you, and tell you why.</p>
        <form id="qm-form" class="quickmatch__form">
          <label class="sr-only" for="qm-field">Field of study</label>
          <!-- MATCH.FIELDS, not m.fields_of_study: the matcher scores against
               the onboarding field taxonomy ("Computer Science"), while the
               filter list uses a different one ("Computer Science & IT"). A
               value from the wrong list is silently dropped and never matches. -->
          <select id="qm-field"><option value="">What do you want to study?</option>${opts(MATCH.FIELDS, "")}</select>
          <label class="sr-only" for="qm-country">Country</label>
          <select id="qm-country"><option value="">Any country</option>${opts(m.countries, "")}</select>
          <label class="sr-only" for="qm-budget">Tuition budget</label>
          <select id="qm-budget">${budgets.map(([v, l]) => `<option value="${v}">${v ? esc(l) : "Any budget"}</option>`).join("")}</select>
          <button class="btn btn--primary" type="submit">Show my matches</button>
        </form>
      </section>`;

    // When results will be fit-ranked (a logged-in profile, or an anonymous
    // quick-match), lead with "for you" instead of the catalogue's size — the
    // ranking IS the product. The result-count line below states the number.
    const fitActive = profiled || !!(qm && (qm.field || qm.budget));
    const fitSummary = qm
      ? [qm.field, qm.country, qm.budget ? budgetLabel(qm.budget) : ""]
          .filter(Boolean)
          .map(esc)
          .join(" · ")
      : "";
    const heroHtml = fitActive
      ? `
      <section class="hero hero--fit">
        <p class="hero__tagline">${icon("target", 15)} Ranked for you</p>
        <h1>Universities that fit <span class="accent">you</span></h1>
        <p>${
          fitSummary
            ? `Your best matches for <strong>${fitSummary}</strong> lead the list — each with a fit score and the reason it fits. Change an answer above to re-rank.`
            : `Your best matches lead the list — each with a fit score and the reason it fits. <a href="/onboarding">Refine your profile</a> to sharpen them.`
        }</p>
      </section>`
      : `
      <section class="hero">
        <p class="hero__tagline">Same Start. Equal Chance.</p>
        <h1>Find your university <span class="accent">in Europe</span></h1>
        <p><strong>${totalN}</strong> European universities — <strong>${verifiedN}</strong> with a full Universo profile (photo, official enrolment data, scholarships), the rest sourced straight from the official European register. Every profile shows where its information comes from.</p>
      </section>`;

    view.innerHTML = `
      ${
        !state.user
          ? `
      <div class="signup-banner">
        <span><strong>Same Start. Equal Chance.</strong> Save a shortlist and get matched — free, always.</span>
        <a class="btn btn--gold btn--sm" href="/account?mode=register&src=banner">Sign up free</a>
      </div>`
          : ""
      }
      ${heroHtml}

      ${
        state.user && !profiled
          ? `
      <div class="match-nudge">
        <div class="match-nudge__body">
          <p class="match-nudge__title">${icon("target", 16)} See your best matches</p>
          <p class="match-nudge__sub">Set up matching in 30 seconds — your field, budget and destination — and we'll rank every university by how well it fits you, and tell you why.</p>
        </div>
        <a class="btn btn--primary btn--sm" href="/onboarding">Set up matching →</a>
      </div>`
          : ""
      }

      ${state.user ? "" : quickMatchHtml}

      <div id="recommended-wrap"></div>

      <section class="intent" aria-label="Search and filter universities">
        <h2 class="intent__title">What are you looking for?</h2>

        <form class="searchbar" role="search" onsubmit="return false">
          <label for="q" class="sr-only">Search universities</label>
          <input id="q" type="search" placeholder="Search by name, city, program…" value="${esc(d.q)}" autocomplete="off" />
        </form>

        <div class="filters">
          <div class="field"><label for="f-country">Country</label><select id="f-country"><option value="">All countries</option>${opts(m.countries, d.country)}</select></div>
          <div class="field"><label for="f-field">Field of study</label><select id="f-field"><option value="">All fields</option>${opts(m.fields_of_study, d.field)}</select></div>
          <div class="field"><label for="f-budget">Tuition budget</label><select id="f-budget">${budgets.map(([v, l]) => `<option value="${v}" ${v === d.maxTuition ? "selected" : ""}>${l}</option>`).join("")}</select></div>
          <div class="field field--wide"><label for="f-sort">Sort by</label><select id="f-sort">
            <option value="" ${d.sort === "" ? "selected" : ""}>${fitActive ? "Best match (for you)" : "Verified first, then A–Z"}</option>
            <option value="name" ${d.sort === "name" ? "selected" : ""}>Name (A–Z)</option>
            <option value="size" ${d.sort === "size" ? "selected" : ""}>Largest (students)</option>
            <option value="tuition" ${d.sort === "tuition" ? "selected" : ""}>Lowest tuition</option>
            <option value="popular" ${d.sort === "popular" ? "selected" : ""}>Most popular</option>
          </select></div>
        </div>

        <details class="more-filters"${d.type || d.language || d.degree ? " open" : ""}>
          <summary>More filters${
            (d.type ? 1 : 0) + (d.language ? 1 : 0) + (d.degree ? 1 : 0)
              ? ` <span class="more-filters__n">${(d.type ? 1 : 0) + (d.language ? 1 : 0) + (d.degree ? 1 : 0)}</span>`
              : ""
          }</summary>
          <div class="filters">
            <div class="field"><label for="f-type">Institution type</label><select id="f-type"><option value="">All types</option>${opts(m.institution_types, d.type)}</select></div>
            <div class="field"><label for="f-language">Language</label><select id="f-language"><option value="">Any language</option>${opts(m.languages, d.language)}</select></div>
            <div class="field"><label for="f-degree">Degree level</label><select id="f-degree"><option value="">Any degree</option>${opts(m.degree_levels, d.degree)}</select></div>
          </div>
        </details>

        <!-- Quiet options: verified-only is the default, so these sit below the
             primary intent inputs rather than competing at the top. -->
        <div class="intent__opts">
          <span class="intent__opts-label">Show</span>
          <div class="scope-row" role="group" aria-label="Result scope">
            <button class="niche-btn ${d.scope === "verified" ? "is-active" : ""}" id="scope-verified" type="button" aria-pressed="${d.scope === "verified"}">Full profiles (${verifiedN})</button>
            <button class="niche-btn ${d.scope === "all" ? "is-active" : ""}" id="scope-all" type="button" aria-pressed="${d.scope === "all"}">All universities (${totalN})</button>
          </div>
          <span class="scope-info" tabindex="0" role="note" aria-label="What full profiles means" title="Full profiles have a photo, official enrolment data and tuition we've checked. The rest are real universities from the official European register — with fewer details on file, so confirm specifics on their official site.">ⓘ</span>
          <div class="preset-row">${PRESETS.map((p) => `<button class="niche-btn niche-btn--preset ${presetActive(p) ? "is-active" : ""}" data-preset="${p.id}" type="button">${presetActive(p) ? "✓ " : ""}${p.label}</button>`).join("")}</div>
        </div>

        <div class="filters-row">
          <span id="result-count" class="muted" aria-live="polite">Loading…</span>
          <button class="link-btn" id="clear-filters">Clear all</button>
        </div>
      </section>
      <p class="hint muted" id="filter-hint"></p>
      <!-- Shown only while results are actually fit-ranked (res.sort==="match"),
           so the visitor connects the order to the answers they gave. -->
      <div id="via-context" class="via-context" hidden></div>
      <div id="fit-rank-note" class="fit-rank-note" hidden></div>
      <!-- Names the results region so the heading outline doesn't jump h1 -> h3
           (the card titles) when logged out with no "Recommended" h2 above. -->
      <h2 class="sr-only">Search results</h2>
      <div id="results" class="grid">${'<div class="skeleton"></div>'.repeat(6)}</div>
      <div id="loadmore-wrap" class="loadmore-wrap"></div>`;

    // Any filter change resets to page 1 — staying on page 7 of a narrower
    // result set would land the visitor on an empty page.
    const applyChange = () => {
      d.page = 1;
      syncDiscoverUrl();
      loadResults(true);
    };

    const qEl = document.getElementById("q");
    let searchTimer;
    qEl.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        d.q = qEl.value.trim();
        applyChange();
      }, 300);
    });
    const bind = (id, key) => {
      const el = document.getElementById(id);
      if (el)
        el.addEventListener("change", (e) => {
          d[key] = e.target.value;
          if (e.target.value) trackFilter(key, e.target.value);
          applyChange();
        });
    };
    bind("f-country", "country");
    bind("f-type", "type");
    bind("f-field", "field");
    bind("f-language", "language");
    bind("f-degree", "degree");
    bind("f-budget", "maxTuition");
    bind("f-sort", "sort");
    document.getElementById("clear-filters").addEventListener("click", () => {
      history.replaceState({}, "", "/discover"); // drop every param, then re-read
      renderDiscover();
    });
    document.getElementById("scope-verified").addEventListener("click", () => {
      if (d.scope !== "verified") {
        d.scope = "verified";
        d.page = 1;
        trackFilter("scope", "verified");
        syncDiscoverUrl();
        renderDiscover();
      }
    });
    document.getElementById("scope-all").addEventListener("click", () => {
      if (d.scope !== "all") {
        d.scope = "all";
        d.page = 1;
        trackFilter("scope", "all");
        syncDiscoverUrl();
        renderDiscover();
      }
    });
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = PRESETS.find((x) => x.id === btn.dataset.preset);
        if (!p) return;
        if (presetActive(p)) {
          d.region = "";
          d.language = "";
          d.maxTuition = "";
        } else {
          d.region = p.region;
          d.language = p.language;
          d.maxTuition = p.maxTuition;
          trackFilter("preset", p.id);
        }
        d.page = 1;
        syncDiscoverUrl();
        renderDiscover();
      });
    });

    // Quick-match: submitting saves the answers and re-renders (which re-runs
    // loadResults, now with fit* params) into the active "best matches" state.
    const qmForm = document.getElementById("qm-form");
    if (qmForm) {
      qmForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const field = document.getElementById("qm-field").value;
        const country = document.getElementById("qm-country").value;
        const budget = document.getElementById("qm-budget").value;
        if (!field && !budget) {
          // Nothing that would actually rank — nudge instead of a dead submit.
          toast("Pick a field or a budget so we can match you.");
          return;
        }
        writeQuickMatch({ field, country, budget });
        d.page = 1;
        renderDiscover();
      });
    }
    const qmEdit = document.getElementById("qm-edit");
    if (qmEdit) {
      qmEdit.addEventListener("click", () => {
        clearQuickMatch();
        renderDiscover();
      });
    }

    // Awaited so renderDiscover's promise means "results are on screen", not
    // "skeletons are on screen". Scroll restoration hangs off that promise, and
    // restoring against a 6-skeleton page (~4000px) instead of the real list
    // (~26000px) is exactly how the offset was getting clamped to the top.
    // Recommendations stay unawaited — they render above the list and resolve
    // separately, so waiting on them would delay restoration for nothing.
    loadRecommendations();
    await loadResults(true);
  }

  async function loadRecommendations() {
    const wrap = document.getElementById("recommended-wrap");
    if (!wrap || !state.user) {
      if (wrap) wrap.innerHTML = "";
      return;
    }
    try {
      const { universities } = await API.recommendations(6);
      if (!universities.length) {
        wrap.innerHTML = "";
        return;
      }
      wrap.innerHTML = `
        <div class="section-head" style="margin-top:4px">
          <h2>Recommended for you</h2>
          <span class="muted" style="font-size:.8rem">Matched to your profile</span>
        </div>
        <div class="grid grid--rec">${universities.map(uniCard).join("")}</div>`;
    } catch {
      wrap.innerHTML = "";
    }
  }

  /**
   * Numbered pager: « Prev, a sliding window of page numbers around the
   * current one (with ellipses and always-visible first/last), Next ».
   */
  function pagerHtml(page, totalPages) {
    const btn = (p, label, opts = {}) =>
      `<button class="pager__btn ${opts.current ? "is-current" : ""}" ${opts.disabled ? "disabled" : `data-page="${p}"`} ${opts.current ? 'aria-current="page"' : ""}>${label}</button>`;
    const gap = '<span class="pager__gap">…</span>';

    const nums = [];
    const windowSize = 2; // pages either side of the current one
    const lo = Math.max(1, page - windowSize);
    const hi = Math.min(totalPages, page + windowSize);
    if (lo > 1) {
      nums.push(btn(1, "1"));
      if (lo > 2) nums.push(gap);
    }
    for (let p = lo; p <= hi; p++)
      nums.push(btn(p, String(p), { current: p === page }));
    if (hi < totalPages) {
      if (hi < totalPages - 1) nums.push(gap);
      nums.push(btn(totalPages, String(totalPages)));
    }

    return `<nav class="pager" aria-label="Pagination">
      ${btn(page - 1, "‹ Prev", { disabled: page === 1 })}
      ${nums.join("")}
      ${btn(page + 1, "Next ›", { disabled: page === totalPages })}
    </nav>`;
  }

  async function loadResults(reset) {
    const d = state.discover;
    const box = document.getElementById("results");
    const countEl = document.getElementById("result-count");
    const hintEl = document.getElementById("filter-hint");
    const moreWrap = document.getElementById("loadmore-wrap");
    if (!box) return;

    if (reset) {
      state.results = {
        items: [],
        total: 0,
        offset: 0,
        hasMore: false,
        loading: true,
      };
      box.innerHTML = '<div class="skeleton"></div>'.repeat(6);
    }
    const offset = (d.page - 1) * PAGE_SIZE;
    if (hintEl) {
      const narrowing = d.field || d.language || d.degree || d.maxTuition;
      hintEl.textContent = narrowing
        ? "Field, language, degree and tuition filters apply to in-depth curated profiles only."
        : "";
    }

    // Anonymous quick-match answers ride along as fit* params — the server
    // ranks with the same engine a logged-in profile uses. Ignored for logged-in
    // visitors (the server already has their real profile).
    const qm = state.user ? null : readQuickMatch();
    try {
      const res = await API.universities({
        q: d.q,
        verified: d.scope === "verified" ? "1" : "",
        country: d.country,
        region: d.region,
        type: d.type,
        field: d.field,
        language: d.language,
        degree: d.degree,
        maxTuition: d.maxTuition,
        sort: d.sort,
        offset,
        limit: PAGE_SIZE,
        via: d.via || "",
        fitFields: qm && qm.field ? qm.field : "",
        fitCountry: qm && qm.country ? qm.country : "",
        fitBudget: qm && qm.budget ? qm.budget : "",
      });
      state.results.total = res.count;
      state.results.items = res.universities; // one page at a time, not accumulated
      if (res.widened && hintEl)
        hintEl.textContent =
          "No full Universo profiles match yet, so these are basic listings from our wider university list. Check each university's own site for details.";

      const totalPages = Math.max(1, Math.ceil(res.count / PAGE_SIZE));
      // A stale deep link (e.g. ?page=40 after narrowing) lands past the end —
      // bounce back to the last real page instead of showing nothing.
      if (d.page > totalPages && res.count > 0) {
        d.page = totalPages;
        syncDiscoverUrl();
        return loadResults(true);
      }

      const from = res.count ? offset + 1 : 0;
      const to = Math.min(offset + PAGE_SIZE, res.count);
      countEl.textContent = res.count
        ? `${nfmt(res.count)} ${res.count === 1 ? "university" : "universities"} · showing ${nfmt(from)}–${nfmt(to)} (page ${d.page} of ${nfmt(totalPages)})`
        : "No universities";

      // Scholarship context ribbon — explains why this (possibly non-EU or
      // narrowed) set of universities is showing, and lets the student clear it.
      const viaEl = document.getElementById("via-context");
      if (viaEl) {
        if (res.via) {
          viaEl.innerHTML = `<span class="via-context__txt">${icon("award", 14)} Universities you can use with <a href="/scholarship/${esc(res.via.key)}" data-link>${esc(res.via.name)}</a></span><button class="link-btn" id="via-clear" type="button">Clear</button>`;
          viaEl.hidden = false;
          const clr = document.getElementById("via-clear");
          if (clr)
            clr.addEventListener("click", () => {
              d.via = "";
              d.page = 1;
              syncDiscoverUrl();
              loadResults(true);
            });
        } else {
          viaEl.hidden = true;
          viaEl.innerHTML = "";
        }
      }

      // The list is fit-ranked only when the server actually ranked by match
      // (a profile or quick-match, and no explicit sort/search override). Say so
      // AT the list, so the reorder reads as "these answered my questions".
      const noteEl = document.getElementById("fit-rank-note");
      if (noteEl) {
        if (res.sort === "match" && res.count) {
          const edit = state.user
            ? '<a href="/onboarding" data-link>Refine your profile</a>'
            : '<button class="link-btn" id="fit-edit" type="button">Change your answers</button>';
          noteEl.innerHTML = `<span class="fit-rank-note__txt">${icon("target", 14)} Ranked by how well each one fits you</span>${edit}`;
          noteEl.hidden = false;
          const fitEdit = document.getElementById("fit-edit");
          if (fitEdit)
            fitEdit.addEventListener("click", () => {
              const t =
                document.querySelector(".quickmatch") ||
                document.querySelector(".hero");
              if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
            });
        } else {
          noteEl.hidden = true;
          noteEl.innerHTML = "";
        }
      }

      box.innerHTML = state.results.items.length
        ? state.results.items.map(uniCard).join("")
        : `<div style="grid-column:1/-1">${emptyState({
            iconName: "search",
            title: "No universities match these filters",
            sub: "Nothing in the catalogue matches that combination. Try a broader search term, or clear the filters to start again.",
            secondary:
              '<button class="btn btn--primary" id="empty-clear">Clear all filters</button>',
          })}</div>`;
      // Stagger the entrance so the list reshapes visibly on a filter/page
      // change — capped so 48 cards don't crawl in (CSS gates it on
      // prefers-reduced-motion; the delay is inert when the animation is off).
      const cards = box.querySelectorAll(".uni-card");
      cards.forEach((el, i) => {
        el.style.animationDelay = Math.min(i, 7) * 40 + "ms";
      });
      const emptyClear = document.getElementById("empty-clear");
      if (emptyClear)
        emptyClear.addEventListener("click", () => {
          history.replaceState({}, "", "/discover");
          renderDiscover();
        });

      moreWrap.innerHTML = totalPages > 1 ? pagerHtml(d.page, totalPages) : "";
      moreWrap.querySelectorAll("[data-page]").forEach((b) =>
        b.addEventListener("click", () => {
          d.page = Number(b.dataset.page);
          syncDiscoverUrl();
          loadResults(true);
          document
            .querySelector(".searchbar")
            .scrollIntoView({ behavior: "smooth", block: "start" });
        }),
      );
    } catch (e) {
      countEl.textContent = "";
      box.innerHTML = `<div style="grid-column:1/-1">${emptyState({ iconName: "alert", title: "Something went wrong loading results", sub: e.message })}</div>`;
    }
  }

  // ---- My Journey ---------------------------------------------------------
  // A single-call personalized dashboard built from data we already have
  // (profile, saved list, matcher, scholarship pointers). No new API round
  // trips per section — the server assembles it in one GET /me/journey.
  async function renderJourney() {
    if (!state.user) {
      navigate("/account?src=gate&next=%2Fjourney", true);
      return;
    }
    setActiveNav("journey");
    setTitle("Dream Plan — Universo");
    const first = esc((state.user.full_name || "").split(" ")[0] || "there");
    view.innerHTML = `
      <div class="journey">
        <div class="section-head"><h2>Your Dream Plan, ${first}</h2></div>
        <div class="journey-skel">${'<div class="skeleton skeleton--block"></div>'.repeat(3)}</div>
      </div>`;
    let data;
    try {
      data = await API.journey();
    } catch (e) {
      view.innerHTML = emptyState({
        iconName: "alert",
        title: "Couldn’t load your journey",
        sub: e.message,
        ctaHref: "/discover",
        ctaLabel: "Back to discover",
      });
      return;
    }
    // NB: do NOT rebuild state.savedIds from data.saved.universities — that list
    // is capped at 6 for the preview card. state.savedIds is the authoritative
    // full set (loaded at boot); overwriting it here would drop saved-state for
    // anyone with more than 6 saved. The preview cards read the full set fine.

    // ---- build the view (rebuilt in place when a milestone toggles) --------
    function build() {
      const d = data.dream || {};
      const hasDream =
        (d.fields_of_interest || []).length ||
        d.degree_level ||
        (d.country_preference || []).length ||
        d.target_intake ||
        d.career_goal;
      const dreamCard = `
        <div class="card dream-card">
          <div class="section-head" style="margin:0 0 6px"><h3 style="margin:0">Your dream</h3><button class="link-btn" id="edit-dream">${hasDream ? "Edit" : "Define"}</button></div>
          ${
            hasDream
              ? `<p class="dream-statement">${dreamStatement(d)}</p>`
              : `<p class="muted" style="margin:0">Tell us your goal — what to study, at what level, where, and when — so your plan is built around it.</p>`
          }
          <form id="dream-form" hidden class="dream-form">
            <label class="onb-label">Target intake</label>
            <select name="target_intake" class="onb-input">${intakeOptions(d.target_intake)}</select>
            <label class="onb-label" style="margin-top:12px">Career goal <span class="muted">(optional)</span></label>
            <input name="career_goal" class="onb-input" maxlength="120" placeholder="e.g. Become a data scientist" value="${esc(d.career_goal || "")}" />
            <label class="consent" style="margin-top:12px"><input type="checkbox" name="scholarship_required"${d.scholarship_required ? " checked" : ""} /><span>I need a scholarship to make this possible</span></label>
            <div style="display:flex;gap:10px;margin-top:14px">
              <button class="btn btn--primary btn--sm" type="submit" style="flex:1">Save dream</button>
              <button class="btn btn--ghost btn--sm" type="button" id="dream-cancel" style="flex:1">Cancel</button>
            </div>
            <p class="muted" style="font-size:.82rem;margin:10px 0 0">Field, degree and countries come from your <a href="/onboarding">matching profile</a>.</p>
          </form>
        </div>`;

      const nba = data.next_best_action;
      const nextBestCard = nba
        ? `
        <div class="card next-best">
          <div class="next-best__eyebrow">Your next best step</div>
          <h3 class="next-best__title">${esc(nba.title)}</h3>
          <p class="muted" style="margin:6px 0 14px">${esc(nba.body)}</p>
          <a class="btn btn--primary" href="${esc(nba.href)}">${esc(nba.cta)}</a>
        </div>`
        : `
        <div class="card next-best">
          <div class="next-best__eyebrow">You're on track</div>
          <h3 class="next-best__title">Everything's ready 🎉</h3>
          <p class="muted" style="margin:6px 0 0">Profile, applications, documents and scholarships are all in good shape.</p>
        </div>`;

      // Application + Documents progress live in the overview + command center,
      // so only Profile (and Scholarship when needed) remain — folded compactly
      // into the overview strip below rather than a standalone card.
      const readinessDims = data.readiness.filter(
        (r) => r.key === "profile" || r.key === "scholarship",
      );

      // ---- Application command center: overview + applications + vault ----
      const usedIn = (key) =>
        (data.applications || []).filter((a) => {
          const d = a.docs.find((x) => x.key === key);
          return d && d.level !== "not_required";
        }).length;

      const ov = data.overview;
      const f = data.funding;
      const costStat = f
        ? `<div class="ov-stat"><span class="ov-stat__num">${eur(f.annual_min)}${f.annual_min === f.annual_max ? "" : "+"}</span><span class="ov-stat__label">Cost / year</span></div>`
        : "";
      // Compact readiness bars folded in (Profile, and Scholarship when needed).
      const miniReadiness = readinessDims.length
        ? `<div class="ov-readiness">${readinessDims
            .map(
              (r) =>
                `<div class="ov-ready"><div class="ov-ready__head"><span>${esc(r.label)}</span><span class="readiness__pct">${r.score}%</span></div><div class="progress"><div class="progress__bar" style="width:${r.score}%"></div></div></div>`,
            )
            .join("")}</div>`
        : "";
      const overviewCard =
        ov && ov.total
          ? `
        <div class="section-head" style="margin-top:26px"><h3 style="margin:0">Your application journey</h3></div>
        <div class="card">
          <div class="ov-stats">
            <div class="ov-stat"><span class="ov-stat__num">${ov.total}</span><span class="ov-stat__label">Applications</span></div>
            <div class="ov-stat"><span class="ov-stat__num">${ov.ready}</span><span class="ov-stat__label">Ready</span></div>
            <div class="ov-stat"><span class="ov-stat__num">${ov.missing}</span><span class="ov-stat__label">Missing docs</span></div>
            ${costStat}
          </div>
          ${
            ov.upcoming_deadlines.length
              ? `<div class="ov-deadlines">${ov.upcoming_deadlines
                  .map(
                    (d) =>
                      `<a class="ov-deadline ov-deadline--${d.tone} journey-jump" href="#app-${esc(d.uni_id)}"><span class="ov-deadline__dot" aria-hidden="true"></span><strong>${esc(d.name)}</strong><span class="muted">${esc(deadlineText(d.days_left))}</span></a>`,
                  )
                  .join("")}</div>`
              : ""
          }
          <p class="muted" style="font-size:.85rem;margin:12px 0 0">${ov.requirements_done} / ${ov.requirements_total} required documents completed across your applications.</p>
          ${miniReadiness}
        </div>`
          : "";

      // Map each application → the scholarship schemes that could fund it (from
      // the server-computed `covers` on each scheme).
      const allSchemes = [
        ...((data.scholarships && data.scholarships.groups) || []).flatMap(
          (g) => g.scholarships,
        ),
        ...((data.scholarships && data.scholarships.eu_wide) || []),
        ...((data.scholarships && data.scholarships.outbound) || []),
      ];
      const schByApp = {};
      for (const s of allSchemes)
        for (const nm of s.covers || [])
          (schByApp[nm] = schByApp[nm] || []).push(s.name);

      const applicationsCard =
        data.applications && data.applications.length
          ? `
        <div class="section-head" style="margin-top:26px" id="applications"><h3 style="margin:0">My applications</h3></div>
        <div class="app-list">${data.applications.map((a) => appCard(a, schByApp[a.name] || [])).join("")}</div>`
          : `
        <div class="section-head" style="margin-top:26px" id="applications"><h3 style="margin:0">My applications</h3></div>
        <div class="card"><p class="muted" style="margin:0">You haven't started any applications yet. Open your <a href="/saved" data-link>shortlist</a> and hit <strong>Start application</strong> on the universities you're ready to pursue — they'll appear here to plan and track.</p></div>`;

      const sharedDocs = (data.documents || []).filter((d) => d.shared);
      const documentsCard = `
        <div class="section-head" style="margin-top:26px" id="documents"><h3 style="margin:0">My documents</h3></div>
        <div class="card">
          <p class="muted" style="margin:0 0 12px">The documents you already have on file. Each application has its own checklist — the ones you have here are flagged there so you can tick them off quickly.</p>
          <ul class="doc-list">
            ${sharedDocs
              .map((doc) => {
                const used = usedIn(doc.key);
                const es = doc.expiry_status;
                const warn =
                  es && es.level !== "ok"
                    ? `<span class="doc-expiry-badge doc-expiry-badge--${es.level}">${esc(es.text)}</span>`
                    : "";
                return `
              <li class="doc-item${doc.done ? " is-done" : ""}">
                <button type="button" class="doc-check" data-document="${esc(doc.key)}" aria-pressed="${doc.done}" aria-label="${doc.done ? "Remove" : "I have"} ${esc(doc.label)} on file" title="${doc.done ? "Remove from your documents" : "I have this on file"}">${doc.done ? "✓" : ""}</button>
                <div class="doc-body">
                  <strong>${esc(doc.label)}</strong> ${warn}
                  <p class="muted">${esc(doc.hint)}</p>
                  ${used ? `<p class="muted" style="font-size:.8rem;margin:2px 0 0">Required by ${used} application${used === 1 ? "" : "s"}</p>` : ""}
                  <label class="doc-expiry muted">Valid until <input type="date" data-doc-expiry="${esc(doc.key)}" value="${esc(doc.expiry || "")}" /></label>
                </div>
              </li>`;
              })
              .join("")}
          </ul>
          <p class="muted" style="font-size:.8rem;margin:12px 0 0">You track these yourself — Universo never sees or stores your actual documents.</p>
        </div>`;

      const timelineCard = `
        <div class="section-head" style="margin-top:26px"><h3 style="margin:0">Your roadmap</h3></div>
        <div class="card">
          <ol class="timeline">
            ${data.timeline.stages
              .map(
                (s) => `
              <li class="timeline__stage${s.done ? " is-done" : ""}${s.next ? " is-next" : ""}">
                <span class="timeline__dot" aria-hidden="true">${s.done ? "✓" : ""}</span>
                <div class="timeline__body">
                  <div class="timeline__label">${esc(s.label)}${s.next ? ' <span class="chip chip--gold">next</span>' : ""}</div>
                  ${s.next && s.hint ? `<p class="muted timeline__hint">${esc(s.hint)}</p>` : ""}
                </div>
                ${
                  s.kind === "self"
                    ? `<button type="button" class="btn btn--sm ${s.done ? "btn--ghost" : "btn--primary"}" data-milestone="${esc(s.key)}">${s.done ? "Undo" : "Mark done"}</button>`
                    : ""
                }
              </li>`,
              )
              .join("")}
          </ol>
        </div>`;

      const picksCard =
        data.has_profile && data.picks.length
          ? `
        <div class="section-head" style="margin-top:26px"><h3 style="margin:0">Matched to your profile</h3><a class="link-btn" href="/discover">See all</a></div>
        <div class="grid">${data.picks.map(uniCard).join("")}</div>`
          : "";

      // ---- Scholarships & funding (destination-driven, trackable) ----
      const sch = data.scholarships || {
        groups: [],
        eu_wide: [],
        outbound: [],
        source: "none",
      };
      const hasSchemes =
        (sch.groups && sch.groups.length) || (sch.eu_wide && sch.eu_wide.length);
      const needsScholarship = !!(data.dream && data.dream.scholarship_required);
      const schGroup = (title, list) =>
        `<div class="sch-group"><h4 class="sch-group__title">${esc(title)}</h4><ul class="journey-scholarships">${list.map(schItem).join("")}</ul></div>`;
      const scholarshipsCard =
        hasSchemes || data.funding || needsScholarship
          ? `
        <div class="section-head" style="margin-top:26px" id="scholarships"><h3 style="margin:0">Scholarships</h3></div>
        <div class="card">
          ${
            hasSchemes
              ? `<p class="muted" style="margin:0 0 14px">Real, named schemes for where you’re applying${sch.source === "preferences" ? " (your preferred countries)" : ""}. Confirm current eligibility, amounts and deadlines on each official page.</p>
                 ${sch.groups.map((g) => schGroup(g.country, g.scholarships)).join("")}
                 ${sch.eu_wide.length ? schGroup("EU-wide", sch.eu_wide) : ""}`
              : `<p class="muted" style="margin:0 0 14px">Save universities — or set your preferred countries — to see funding schemes for your destinations.</p>`
          }
          ${sch.outbound && sch.outbound.length ? schGroup("From your home country", sch.outbound) : ""}
        </div>`
          : "";

      // ---- Your action plan (full prioritized to-do across applications) ----
      const ap = data.action_plan || [];
      const actionPlanCard = ap.length
        ? `
        <div class="section-head" style="margin-top:26px"><h3 style="margin:0">Your action plan</h3></div>
        <div class="card">
          <ul class="action-list">
            ${ap
              .map(
                (t) =>
                  `<li class="action-item action-item--${esc(t.priority)}"><a class="journey-jump action-item__link" href="${esc(t.href)}"><span class="action-item__label">${esc(t.label)}</span>${t.detail ? `<span class="muted action-item__detail">${esc(t.detail)}</span>` : ""}</a></li>`,
              )
              .join("")}
          </ul>
        </div>`
        : "";

      // ---- What's coming up (one date-sorted agenda, grouped by month) ----
      const ag = data.agenda || [];
      const agendaCard = ag.length
        ? `
        <div class="section-head" style="margin-top:26px"><h3 style="margin:0">What’s coming up</h3></div>
        <div class="card">
          ${agendaGroups(ag)
            .map(
              (g) =>
                `<div class="agenda-month"><h4 class="agenda-month__title">${esc(g.label)}</h4><ul class="agenda-list">${g.items
                  .map(
                    (it) =>
                      `<li class="agenda-item agenda-item--${esc(it.kind)}"><a class="journey-jump" href="${esc(it.href)}"><span class="agenda-item__date">${esc(fmtDate(it.date))}</span><span class="agenda-item__label">${esc(it.label)}</span><span class="agenda-item__left ${it.days_left < 0 ? "is-overdue" : it.days_left <= 7 ? "is-soon" : ""}">${esc(deadlineText(it.days_left))}</span></a></li>`,
                  )
                  .join("")}</ul></div>`,
            )
            .join("")}
        </div>`
        : "";

      // ---- Costs & budget (honest yearly estimate, per application) ----
      const costApps = (data.applications || []).filter((a) => a.cost.known);
      const costsCard =
        data.funding && costApps.length
          ? `
        <div class="section-head" style="margin-top:26px" id="costs"><h3 style="margin:0">Costs &amp; budget</h3></div>
        <div class="card">
          ${fundingLine(data.funding)}
          ${data.budget == null ? `<p class="muted" style="margin:0 0 12px">Set your yearly budget in your <a href="/onboarding">profile</a> to see the funding gap.</p>` : ""}
          <ul class="cost-list">
            ${costApps
              .map(
                (a) =>
                  `<li class="cost-item"><a class="journey-jump cost-item__name" href="#app-${esc(a.uni_id)}">${esc(a.name)}</a><span class="cost-item__range">~${eur(a.cost.min)}–${eur(a.cost.max)}/yr</span>${a.over_budget != null ? (a.over_budget > 0 ? `<span class="cost-item__gap is-over">${eur(a.over_budget)} over</span>` : `<span class="cost-item__gap is-ok">within budget</span>`) : ""}</li>`,
              )
              .join("")}
          </ul>
          <p class="muted" style="font-size:.8rem;margin:12px 0 0">Tuition is shown only where we’ve researched it; living cost is an estimate. Confirm on the university’s page.</p>
        </div>`
          : "";

      // (Compare lives in the Shortlist now — it's a narrowing tool, not part of
      // application planning. Removed from Dream Plan to end the duplication.)

      // "Since you were away" — only real deadline deltas, only after a real
      // absence (server returns null otherwise).
      const sa = data.since_away;
      const sinceAwayCard = sa
        ? `
        <div class="card since-away">
          <div class="since-away__eyebrow">While you were away (${sa.away_days} day${sa.away_days === 1 ? "" : "s"})</div>
          <ul class="since-away__list">
            ${sa.items
              .map(
                (it) =>
                  `<li><a class="journey-jump" href="#app-${esc(it.uni_id)}"><strong>${esc(it.name)}</strong> — ${it.kind === "overdue" ? "deadline has passed" : "deadline is " + esc(deadlineText(it.days_left).toLowerCase())}</a></li>`,
              )
              .join("")}
          </ul>
        </div>`
        : "";

      return `
        <div class="journey">
          <div class="section-head"><h2>Your Dream Plan, ${first}</h2></div>
          ${sinceAwayCard}
          ${dreamCard}
          ${nextBestCard}
          ${actionPlanCard}
          ${overviewCard}
          ${agendaCard}
          ${applicationsCard}
          ${documentsCard}
          ${costsCard}
          ${scholarshipsCard}
          ${picksCard}
          ${timelineCard}
        </div>`;
    }

    function recomputeNext() {
      data.timeline.stages.forEach((s) => {
        s.next = false;
      });
      const n = data.timeline.stages.find((s) => !s.done);
      if (n) {
        n.next = true;
        data.timeline.next_key = n.key;
      } else {
        data.timeline.next_key = null;
      }
    }

    // Keys with an in-flight toggle. Guards against rapid clicks racing: a
    // fast done→undo→done could otherwise resolve out of order and leave the
    // server in the wrong state. Persists across paint() (renderJourney scope).
    const milestoneBusy = new Set();

    async function onMilestone(key) {
      const stage = data.timeline.stages.find((s) => s.key === key);
      if (!stage || stage.kind !== "self" || milestoneBusy.has(key)) return;
      const target = !stage.done;
      milestoneBusy.add(key);
      stage.done = target;
      recomputeNext();
      paint(); // optimistic
      try {
        await API.toggleMilestone(key, target);
      } catch (e) {
        stage.done = !target;
        recomputeNext();
        paint();
        toast(e.message, true);
      } finally {
        milestoneBusy.delete(key);
      }
    }

    // Documents change the Documents-readiness bar and possibly the next-best
    // action, so after a successful toggle we refresh the journey payload (one
    // GET) and repaint — keeping readiness + next-best consistent rather than
    // recomputing that logic on the client.
    const docBusy = new Set();
    async function onDocument(key) {
      const doc = data.documents.find((x) => x.key === key);
      if (!doc || docBusy.has(key)) return;
      const target = !doc.done;
      docBusy.add(key);
      doc.done = target;
      paint(); // optimistic check
      try {
        await API.toggleDocument(key, target);
        data = await API.journey();
        paint();
      } catch (e) {
        doc.done = !target;
        paint();
        toast(e.message, true);
      } finally {
        docBusy.delete(key);
      }
    }

    async function onDreamSave(form) {
      const fd = new FormData(form);
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        const { student } = await API.updateDream({
          target_intake: fd.get("target_intake"),
          career_goal: fd.get("career_goal"),
          scholarship_required: fd.get("scholarship_required") === "on",
        });
        state.user = student;
        data = await API.journey(); // scholarship_required feeds readiness
        paint();
        toast("Dream updated");
      } catch (e) {
        btn.disabled = false;
        toast(e.message, true);
      }
    }

    // Persist an application entry's fact (status/deadline/program), or its
    // requirement level, or a document's readiness — then refetch so the
    // overview, readiness bars and next-best action stay consistent. A full
    // repaint would collapse any open application, so paint() restores that.
    async function onAppField(id, patch) {
      try {
        await API.patchApplication(id, patch);
        data = await API.journey();
        paint();
      } catch (e) {
        toast(e.message, true);
      }
    }
    async function onRequirement(id, key, level) {
      try {
        await API.setRequirement(id, key, level);
        data = await API.journey();
        paint();
      } catch (e) {
        toast(e.message, true);
      }
    }
    async function onAppDoc(id, key) {
      const app = (data.applications || []).find((a) => a.uni_id === id);
      const doc = app && app.docs.find((d) => d.key === key);
      if (!doc) return;
      const target = !doc.ready;
      doc.ready = target; // optimistic — this application's state only
      paint();
      try {
        // Always per-application: checking a doc here never touches another app.
        await API.toggleAppDocument(id, key, target);
        data = await API.journey();
        paint();
      } catch (e) {
        doc.ready = !target;
        paint();
        toast(e.message, true);
      }
    }
    async function onCustomToggle(id, cid) {
      const app = (data.applications || []).find((a) => a.uni_id === id);
      const doc = app && app.docs.find((d) => d.key === cid);
      if (!doc) return;
      const target = !doc.ready;
      doc.ready = target; // optimistic
      paint();
      try {
        await API.patchCustomDoc(id, cid, { done: target });
        data = await API.journey();
        paint();
      } catch (e) {
        doc.ready = !target;
        paint();
        toast(e.message, true);
      }
    }
    async function onCustomLevel(id, cid, level) {
      try {
        await API.patchCustomDoc(id, cid, { level });
        data = await API.journey();
        paint();
      } catch (e) {
        toast(e.message, true);
      }
    }
    async function onAddCustom(id) {
      const inp = view.querySelector(`[data-add-doc-for="${CSS.escape(id)}"]`);
      const label = inp && inp.value.trim();
      if (!label) return;
      try {
        await API.addCustomDoc(id, label);
        data = await API.journey();
        paint();
      } catch (e) {
        toast(e.message, true);
      }
    }
    async function onRemoveCustom(id, cid) {
      try {
        await API.removeCustomDoc(id, cid);
        data = await API.journey();
        paint();
      } catch (e) {
        toast(e.message, true);
      }
    }
    async function onScholarship(key, status) {
      try {
        await API.setScholarshipStatus(key, status);
        data = await API.journey(); // status feeds Scholarship readiness
        paint();
      } catch (e) {
        toast(e.message, true);
      }
    }
    async function onScholarshipDeadline(key, deadline) {
      try {
        await API.setScholarship(key, { deadline });
        data = await API.journey(); // deadline feeds the agenda
        paint();
      } catch (e) {
        toast(e.message, true);
      }
    }
    async function onDocExpiry(key, expiry) {
      try {
        await API.setDocExpiry(key, expiry);
        data = await API.journey();
        paint();
      } catch (e) {
        toast(e.message, true);
      }
    }

    function paint() {
      // Remember which applications are expanded so a repaint doesn't collapse
      // the one the student is working in.
      const open = [...view.querySelectorAll(".app-card[open]")].map(
        (d) => d.dataset.app,
      );
      view.innerHTML = build();
      open.forEach((id) => {
        const el = view.querySelector(`.app-card[data-app="${CSS.escape(id)}"]`);
        if (el) el.open = true;
      });
      view.querySelectorAll("[data-milestone]").forEach((btn) => {
        btn.addEventListener("click", () => onMilestone(btn.dataset.milestone));
      });
      view.querySelectorAll("[data-document]").forEach((btn) => {
        btn.addEventListener("click", () => onDocument(btn.dataset.document));
      });
      view.querySelectorAll("[data-app-status]").forEach((sel) => {
        sel.addEventListener("change", () =>
          onAppField(sel.dataset.appStatus, { status: sel.value }),
        );
      });
      view.querySelectorAll("[data-move-shortlist]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await onAppField(btn.dataset.moveShortlist, { status: "planning" });
          toast("Moved back to your shortlist");
        });
      });
      view.querySelectorAll("[data-app-deadline]").forEach((inp) => {
        inp.addEventListener("change", () =>
          onAppField(inp.dataset.appDeadline, { deadline: inp.value }),
        );
      });
      view.querySelectorAll("[data-app-program]").forEach((inp) => {
        inp.addEventListener("change", () =>
          onAppField(inp.dataset.appProgram, { program: inp.value }),
        );
      });
      view.querySelectorAll("[data-app-intake]").forEach((inp) => {
        inp.addEventListener("change", () =>
          onAppField(inp.dataset.appIntake, { intake: inp.value }),
        );
      });
      view.querySelectorAll("[data-req-for]").forEach((sel) => {
        sel.addEventListener("change", () =>
          onRequirement(sel.dataset.reqFor, sel.dataset.doc, sel.value),
        );
      });
      view.querySelectorAll("[data-app-doc-for]").forEach((btn) => {
        btn.addEventListener("click", () =>
          onAppDoc(btn.dataset.appDocFor, btn.dataset.doc),
        );
      });
      view.querySelectorAll("[data-custom-doc-for]").forEach((btn) => {
        btn.addEventListener("click", () =>
          onCustomToggle(btn.dataset.customDocFor, btn.dataset.cid),
        );
      });
      view.querySelectorAll("[data-custom-req]").forEach((sel) => {
        sel.addEventListener("change", () =>
          onCustomLevel(sel.dataset.customReq, sel.dataset.cid, sel.value),
        );
      });
      view.querySelectorAll("[data-custom-remove]").forEach((btn) => {
        btn.addEventListener("click", () =>
          onRemoveCustom(btn.dataset.customRemove, btn.dataset.cid),
        );
      });
      view.querySelectorAll("[data-add-doc-btn]").forEach((btn) => {
        btn.addEventListener("click", () => onAddCustom(btn.dataset.addDocBtn));
      });
      view.querySelectorAll("[data-add-doc-for]").forEach((inp) => {
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onAddCustom(inp.dataset.addDocFor);
          }
        });
      });
      view.querySelectorAll("[data-sch]").forEach((sel) => {
        sel.addEventListener("change", () =>
          onScholarship(sel.dataset.sch, sel.value),
        );
      });
      view.querySelectorAll("[data-sch-deadline]").forEach((inp) => {
        inp.addEventListener("change", () =>
          onScholarshipDeadline(inp.dataset.schDeadline, inp.value),
        );
      });
      view.querySelectorAll("[data-app-notes]").forEach((ta) => {
        ta.addEventListener("change", () =>
          onAppField(ta.dataset.appNotes, { notes: ta.value }),
        );
      });
      view.querySelectorAll("[data-app-decision]").forEach((inp) => {
        inp.addEventListener("change", () =>
          onAppField(inp.dataset.appDecision, { decision_date: inp.value }),
        );
      });
      view.querySelectorAll("[data-doc-expiry]").forEach((inp) => {
        inp.addEventListener("change", () =>
          onDocExpiry(inp.dataset.docExpiry, inp.value),
        );
      });
      // In-page jump links: open the target application and scroll to it.
      view.querySelectorAll("a.journey-jump").forEach((a) => {
        a.addEventListener("click", (e) => {
          const href = a.getAttribute("href") || "";
          if (!href.startsWith("#")) return;
          const target = document.getElementById(href.slice(1));
          if (!target) return;
          e.preventDefault();
          if (target.tagName === "DETAILS") target.open = true;
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
      const editDream = document.getElementById("edit-dream");
      const dreamForm = document.getElementById("dream-form");
      if (editDream && dreamForm) {
        editDream.addEventListener("click", () => {
          dreamForm.hidden = !dreamForm.hidden;
        });
        const cancel = document.getElementById("dream-cancel");
        if (cancel)
          cancel.addEventListener("click", () => {
            dreamForm.hidden = true;
          });
        dreamForm.addEventListener("submit", (e) => {
          e.preventDefault();
          onDreamSave(dreamForm);
        });
      }
    }

    paint();

    // Deep link (#app-<id>) — from a "Start application" click or an email
    // reminder link: open that application and scroll to it once painted.
    if (location.hash.startsWith("#app-")) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        if (target.tagName === "DETAILS") target.open = true;
        target.scrollIntoView({ block: "start" });
      }
    }
  }

  // Shortlist view state (kept across the in-view re-renders that filtering,
  // sorting and re-categorising trigger — no refetch needed).
  let shortlistFilter = "all";
  let shortlistSort = "recent";

  const tuitionValue = (u) =>
    u.tuition_source === "curated_research" &&
    u.tuition_range &&
    Number.isFinite(u.tuition_range.min)
      ? u.tuition_range.min
      : Infinity;

  function sortShortlist(list) {
    const arr = list.slice();
    if (shortlistSort === "name")
      arr.sort((a, b) => a.name.localeCompare(b.name));
    else if (shortlistSort === "country")
      arr.sort((a, b) => (a.country || "").localeCompare(b.country || ""));
    else if (shortlistSort === "tuition")
      arr.sort((a, b) => tuitionValue(a) - tuitionValue(b));
    else arr.reverse(); // "recent": saved list is oldest-first → newest first
    return arr;
  }

  async function renderSaved() {
    if (!state.user) {
      navigate("/account?src=gate&next=%2Fsaved", true);
      return;
    }
    setActiveNav("saved");
    setTitle("Shortlist — Universo");
    view.innerHTML = `<div class="section-head"><h2>Your shortlist</h2></div><p class="muted sl-lede">Universities you're considering, before you decide where to apply.</p><div id="sl-body"><div class="grid">${'<div class="skeleton"></div>'.repeat(3)}</div></div>`;
    const body = () => document.getElementById("sl-body");
    try {
      const { universities } = await API.saved();
      state.savedIds = new Set(universities.map((u) => u.id));
      for (const id of [...compareSel]) if (!state.savedIds.has(id)) compareSel.delete(id);

      const interested = universities.filter(
        (u) => (u.application_status || "planning") === "planning",
      );
      const committed = universities.filter(
        (u) => (u.application_status || "planning") !== "planning",
      );

      // Nothing saved at all.
      if (!universities.length) {
        body().innerHTML = emptyState({
          iconName: "bookmark",
          title: "Your shortlist is empty",
          sub: "Find universities in Discover and save the ones you're interested in.",
          ctaHref: "/discover",
          ctaLabel: "Explore universities →",
        });
        return;
      }
      // Everything you saved is already an application.
      if (!interested.length) {
        body().innerHTML = `<div class="card sl-allmoved"><p style="margin:0 0 12px">Every university you saved has become an application. You plan and track those in your Dream Plan.</p><a class="btn btn--primary btn--sm" href="/journey" data-link>Go to Dream Plan →</a></div>`;
        return;
      }

      // Repaints the toolbar + cards from the in-memory `interested` list.
      function paint() {
        const count = (k) =>
          k === "all"
            ? interested.length
            : k === "unsorted"
              ? interested.filter((u) => !u.application_priority).length
              : interested.filter((u) => (u.application_priority || "") === k).length;
        const tabs = [["all", "All"], ["reach", "Reach"], ["target", "Target"], ["safety", "Safety"]];
        if (count("unsorted")) tabs.push(["unsorted", "Unsorted"]);
        if (!tabs.some(([k]) => k === shortlistFilter)) shortlistFilter = "all";

        let list =
          shortlistFilter === "all"
            ? interested.slice()
            : shortlistFilter === "unsorted"
              ? interested.filter((u) => !u.application_priority)
              : interested.filter((u) => (u.application_priority || "") === shortlistFilter);
        list = sortShortlist(list);

        const tabsHtml = `<div class="sl-tabs" role="tablist">${tabs
          .map(
            ([k, l]) =>
              `<button type="button" class="sl-tab${shortlistFilter === k ? " is-active" : ""}" data-filter="${k}" role="tab" aria-selected="${shortlistFilter === k}">${l} <span class="sl-tab__n">${count(k)}</span></button>`,
          )
          .join("")}</div>`;
        const sortHtml = `<label class="sl-sort">Sort <select data-sort>${[
          ["recent", "Recently saved"],
          ["name", "Name"],
          ["tuition", "Tuition"],
          ["country", "Country"],
        ]
          .map(([v, l]) => `<option value="${v}"${shortlistSort === v ? " selected" : ""}>${l}</option>`)
          .join("")}</select></label>`;

        body().innerHTML =
          `<div class="sl-toolbar">${tabsHtml}${sortHtml}</div>` +
          `<div id="compare-bar"></div>` +
          (list.length
            ? `<div class="grid">${list.map(shortlistCard).join("")}</div>`
            : `<p class="muted" style="padding:8px 2px">Nothing in this category yet.</p>`);

        // ---- wiring ----
        const b = body();
        b.querySelectorAll("[data-start-app]").forEach((btn) =>
          btn.addEventListener("click", () => onStartApp(btn.dataset.startApp, btn)),
        );
        b.querySelectorAll("[data-cat-for]").forEach((btn) =>
          btn.addEventListener("click", async () => {
            const item = interested.find((u) => u.id === btn.dataset.catFor);
            if (!item) return;
            const next = item.application_priority === btn.dataset.cat ? "" : btn.dataset.cat;
            item.application_priority = next; // optimistic
            paint();
            try {
              await API.patchApplication(btn.dataset.catFor, { priority: next });
            } catch (e) {
              toast(e.message, true);
            }
          }),
        );
        b.querySelectorAll("[data-reason-for]").forEach((inp) =>
          inp.addEventListener("change", async () => {
            const item = interested.find((u) => u.id === inp.dataset.reasonFor);
            if (item) item.application_reason = inp.value;
            try {
              await API.patchApplication(inp.dataset.reasonFor, { reason: inp.value });
            } catch (e) {
              toast(e.message, true);
            }
          }),
        );
        b.querySelectorAll("[data-remove]").forEach((btn) =>
          btn.addEventListener("click", async () => {
            const id = btn.dataset.remove;
            try {
              await API.unsave(id);
            } catch (e) {
              return toast(e.message, true);
            }
            const i = interested.findIndex((u) => u.id === id);
            if (i >= 0) interested.splice(i, 1);
            state.savedIds.delete(id);
            compareSel.delete(id);
            toast("Removed from shortlist");
            interested.length ? paint() : renderSaved();
          }),
        );
        b.querySelectorAll("[data-compare]").forEach((cb) =>
          cb.addEventListener("change", () => {
            if (cb.checked) compareSel.add(cb.dataset.compare);
            else compareSel.delete(cb.dataset.compare);
            updateCompareBar();
          }),
        );
        b.querySelectorAll("[data-filter]").forEach((t) =>
          t.addEventListener("click", () => {
            shortlistFilter = t.dataset.filter;
            paint();
          }),
        );
        const sortSel = b.querySelector("[data-sort]");
        if (sortSel)
          sortSel.addEventListener("change", () => {
            shortlistSort = sortSel.value;
            paint();
          });
        updateCompareBar();
      }
      paint();
    } catch (e) {
      body().innerHTML = emptyState({
        iconName: "alert",
        title: "Couldn’t load your shortlist",
        sub: e.message,
        ctaHref: "/discover",
        ctaLabel: "Back to Discover",
      });
    }
  }

  // ---- Compare -------------------------------------------------------------
  // Rows are attributes, columns are universities. The honesty problem a table
  // has and a profile doesn't: a row renders for EVERY university, so a missing
  // value needs a marker that reads as "we don't know" rather than an empty
  // cell, which reads as zero or free. Every gap says "Not on file".
  const UNKNOWN = '<span class="cmp__unknown">Not on file</span>';

  // Same rules as the profile: a tuition figure only when it was actually
  // researched, estimates flagged as estimates. Never a bare number we can't
  // stand behind — see the notes in renderProfile.
  const COMPARE_ROWS = [
    {
      label: "Country",
      get: (u) => esc([u.city, u.country].filter(Boolean).join(", ")),
    },
    {
      label: "Tuition (intl)",
      get: (u) =>
        u.tuition_source === "curated_research" && money(u.tuition_range)
          ? esc(money(u.tuition_range))
          : "",
    },
    {
      label: "Living cost",
      get: (u) => {
        const m = money(u.estimated_living_cost);
        if (!m) return "";
        return u.estimated_living_cost.estimated
          ? `~${esc(m)} <span class="cmp__est">est.</span>`
          : esc(m);
      },
    },
    {
      label: "Language",
      get: (u) =>
        (u.language_of_instruction || []).length
          ? esc(u.language_of_instruction.join(", ")) +
            (u.language_estimated
              ? ' <span class="cmp__est">typical</span>'
              : "")
          : "",
    },
    {
      label: "Language requirement",
      get: (u) => {
        const lr = u.language_requirements;
        if (!lr || lr.state === "none") return "";
        if (lr.state === "varies") return "Varies by programme";
        const tests = lr.tests || [];
        const primary = tests.find((t) => /IELTS/i.test(t.test)) || tests[0];
        if (!primary) return `Verified <span class="cmp__ok">✓</span>`;
        return `${esc(primary.test.replace("Academic", "").trim())} ${esc(primary.min_score)} <span class="cmp__ok" title="Verified from the official source">✓</span>`;
      },
    },
    {
      label: "Degree levels",
      get: (u) => esc((u.degree_levels || []).join(", ")),
    },
    {
      label: "Ranking",
      get: (u) =>
        u.ranking && u.ranking.world_rank
          ? `#${esc(u.ranking.world_rank)} world <span class="cmp__est">${esc(u.ranking.provider)}</span>`
          : "",
    },
    {
      label: "Application deadline",
      get: (u) => esc(u.application_deadline || ""),
    },
    {
      label: "Students",
      get: (u) =>
        u.student_count ? esc(nfmt(u.student_count)) + " enrolled" : "",
    },
  ];

  // A comparison is identified by its ids in the URL, which is what makes it
  // survive a refresh and be shareable. Capped so a hand-edited URL can't ask
  // for hundreds of lookups.
  const MAX_COMPARE = 10;
  function compareIdsFromUrl() {
    const raw = new URLSearchParams(location.search).get("ids");
    if (!raw) return null;
    const ids = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, MAX_COMPARE);
    return ids.length ? ids : null;
  }

  async function renderCompare() {
    const urlIds = compareIdsFromUrl();

    // A shared link has to open for whoever receives it, so an explicit id list
    // doesn't require an account. Without ids there's nothing to show a logged-
    // out visitor, so that path still gates.
    if (!urlIds && !state.user) {
      navigate("/account?src=gate&next=%2Fcompare", true);
      return;
    }
    setActiveNav("saved"); // Compare belongs to the shortlist, which lives under Saved.
    setTitle("Compare — Universo");
    view.innerHTML = `<div class="section-head"><h2>Compare</h2></div><div class="skeleton skeleton--block"></div>`;

    try {
      let universities;
      if (urlIds) {
        // Fetched individually: a handful of small cached responses beats adding
        // a bulk endpoint for this. Unknown ids drop out rather than erroring —
        // one dead id in a shared link shouldn't break the whole comparison.
        const fetched = await Promise.all(
          urlIds.map((id) =>
            API.university(id)
              .then((r) => r.university)
              .catch(() => null),
          ),
        );
        universities = fetched.filter(Boolean);
      } else {
        universities = (await API.saved()).universities;
        state.savedIds = new Set(universities.map((u) => u.id));
        // Put the current set in the URL so this exact view can be reloaded or
        // shared. replaceState, not push — arriving at /compare shouldn't need
        // two Backs to leave.
        if (universities.length >= 2) {
          history.replaceState(
            {},
            "",
            "/compare?ids=" + universities.map((u) => u.id).join(","),
          );
        }
      }

      if (universities.length < 2) {
        // Three different reasons to land here, and they need different advice:
        // a shared link whose ids no longer resolve, an empty shortlist, or a
        // shortlist of one.
        const fromLink = !!urlIds;
        view.innerHTML =
          `<div class="section-head"><h2>Compare</h2></div>` +
          emptyState({
            iconName: fromLink ? "alert" : "bookmark",
            title: fromLink
              ? "This comparison link no longer works"
              : universities.length
                ? "Save one more to compare"
                : "Nothing to compare yet",
            sub: fromLink
              ? "The universities it pointed to aren't available. Browse and build your own shortlist instead."
              : universities.length
                ? "Comparing works from two universities up — three to five makes the trade-offs clearest."
                : "Save the universities you're considering and see them side by side.",
            ctaHref: "/discover",
            ctaLabel: "Browse universities",
            secondary:
              !fromLink && universities.length
                ? '<a class="btn btn--ghost" href="/saved" data-link>View shortlist</a>'
                : "",
          });
        return;
      }

      API.track({
        type: "compare",
        count: universities.length,
      });

      const head = universities
        .map(
          (u) =>
            `<th scope="col"><a href="/university/${esc(u.id)}" data-link>${esc(u.name)}</a></th>`,
        )
        .join("");
      const body = COMPARE_ROWS.map((row) => {
        const cells = universities
          .map((u) => `<td>${row.get(u) || UNKNOWN}</td>`)
          .join("");
        return `<tr><th scope="row">${esc(row.label)}</th>${cells}</tr>`;
      }).join("");

      view.innerHTML = `
        <div class="section-head"><h2>Compare</h2>${state.user ? '<a class="link-btn" href="/saved" data-link>Back to shortlist</a>' : '<a class="link-btn" href="/discover" data-link>Browse universities</a>'}</div>
        <p class="muted cmp__note">Comparing ${universities.length} universities. “Not on file” means we don't have that detail yet — not that it's zero or free.</p>
        <div class="cmp-scroll">
          <table class="cmp">
            <thead><tr><th scope="col"><span class="sr-only">Attribute</span></th>${head}</tr></thead>
            <tbody>${body}</tbody>
          </table>
        </div>`;
    } catch (e) {
      view.innerHTML = emptyState({
        iconName: "alert",
        title: "Couldn’t load your comparison",
        sub: e.message,
        ctaHref: "/saved",
        ctaLabel: "Back to shortlist",
      });
    }
  }

  // One calm shortlist card: the essentials, a one-click category, one primary
  // action (Start application), and everything secondary behind a ••• menu.
  function shortlistCard(u) {
    const prio = u.application_priority || "";
    const program = u.application_program || "";
    const tuition =
      u.tuition_source === "curated_research" && money(u.tuition_range)
        ? money(u.tuition_range)
        : "";
    const line1 = [program, u.country].filter(Boolean).map(esc).join(" · ");
    const line2 = [
      tuition ? esc(tuition) : "",
      u.application_deadline ? "Deadline " + esc(u.application_deadline) : "",
    ]
      .filter(Boolean)
      .join(" · ");
    return `<article class="sl-card">
      <label class="sl-card__cmp" title="Select to compare"><input type="checkbox" data-compare="${esc(u.id)}"${compareSel.has(u.id) ? " checked" : ""} /><span>Compare</span></label>
      <h3 class="sl-card__name"><a href="/university/${esc(u.id)}" data-link>${esc(u.name)}</a></h3>
      ${line1 ? `<p class="sl-card__meta">${line1}</p>` : ""}
      ${line2 ? `<p class="sl-card__meta sl-card__meta--muted">${line2}</p>` : ""}
      <div class="sl-cat" role="group" aria-label="Category for ${esc(u.name)}">
        ${PRIORITIES.map(([v, l]) => `<button type="button" class="sl-cat__btn sl-cat__btn--${v}${prio === v ? " is-active" : ""}" data-cat-for="${esc(u.id)}" data-cat="${v}" aria-pressed="${prio === v}">${esc(l)}</button>`).join("")}
      </div>
      <div class="sl-card__actions">
        <button class="btn btn--primary btn--sm" data-start-app="${esc(u.id)}">Start application →</button>
        <details class="sl-more">
          <summary class="sl-more__btn" aria-label="More options" title="More">•••</summary>
          <div class="sl-more__panel">
            <a href="/university/${esc(u.id)}" data-link>View university ↗</a>
            <label class="sl-note-label">Private note
              <input type="text" class="sl-note" data-reason-for="${esc(u.id)}" maxlength="200" placeholder="Why you saved it" value="${esc(u.application_reason || "")}" />
            </label>
            <button type="button" class="link-btn sl-remove" data-remove="${esc(u.id)}">Remove from shortlist</button>
          </div>
        </details>
      </div>
    </article>`;
  }

  // An honest one-line dream statement — only the parts the student has set.
  function dreamStatement(d) {
    const fields = (d.fields_of_interest || []).join(", ");
    const countries = (d.country_preference || []).join(", ");
    let s = "Study";
    s += fields
      ? ` <strong>${esc(fields)}</strong>`
      : " <strong>(pick a field)</strong>";
    if (d.degree_level)
      s += ` at <strong>${esc(d.degree_level)}</strong> level`;
    if (countries) s += ` in <strong>${esc(countries)}</strong>`;
    if (d.target_intake)
      s += `, starting <strong>${esc(d.target_intake)}</strong>`;
    s += ".";
    if (d.career_goal)
      s += ` Career goal: <strong>${esc(d.career_goal)}</strong>.`;
    if (d.scholarship_required)
      s += ' <span class="chip chip--gold">scholarship needed</span>';
    return s;
  }

  // Upcoming Fall/Spring intakes for the next ~2.5 years, chronological.
  function intakeOptions(current) {
    const y = new Date().getFullYear();
    const opts = [["", "Not sure yet"]];
    for (let i = 0; i < 3; i++) {
      opts.push([`Fall ${y + i}`, `Fall ${y + i}`]);
      opts.push([`Spring ${y + i + 1}`, `Spring ${y + i + 1}`]);
    }
    return opts
      .map(
        ([v, l]) =>
          `<option value="${v}"${v === current ? " selected" : ""}>${esc(l)}</option>`,
      )
      .join("");
  }

  // ---- Application card (Dream Plan command center) ------------------------
  const deadlineTone = (days) =>
    days < 0 ? "overdue" : days <= 3 ? "red" : days <= 7 ? "amber" : "green";
  const deadlineText = (days) =>
    days < 0
      ? `${-days} day${days === -1 ? "" : "s"} overdue`
      : days === 0
        ? "Due today"
        : `Due in ${days} day${days === 1 ? "" : "s"}`;

  const DOC_TONE_LABEL = {
    complete: "🟢 Ready",
    partial: "🟡 In progress",
    missing: "🔴 Missing docs",
  };

  const eur = (n) => "€" + nfmt(n);

  function appCard(a, schemes) {
    const tone =
      a.required_total === 0 || a.required_done === a.required_total
        ? "complete"
        : a.required_done === 0
          ? "missing"
          : "partial";
    const statusLabel = (APP_STATUSES.find(([k]) => k === a.status) || [
      "",
      "Planning",
    ])[1];
    // Decision date only makes sense once an application is out the door.
    const showDecision = ["submitted", "under_review", "accepted", "rejected"].includes(
      a.status,
    );
    const costChip = a.cost.known
      ? `<span class="app-card__cost${a.over_budget > 0 ? " is-over" : ""}">~${eur(a.cost.min)}–${eur(a.cost.max)}/yr${a.over_budget > 0 ? ` · ${eur(a.over_budget)} over` : ""}</span>`
      : "";
    return `
    <details class="app-card" id="app-${esc(a.uni_id)}" data-app="${esc(a.uni_id)}">
      <summary class="app-card__head">
        <div class="app-card__title">
          <strong>${esc(a.name)}</strong>
          ${
            a.program || a.intake
              ? `<span class="muted">${[a.program, a.intake].filter(Boolean).map(esc).join(" · ")}</span>`
              : ""
          }
        </div>
        <div class="app-card__meta">
          <span class="chip chip--plain">${esc(statusLabel)}</span>
          ${a.deadline ? `<span class="app-card__deadline app-card__deadline--${deadlineTone(a.days_left)}">${esc(deadlineText(a.days_left))}</span>` : ""}
          ${costChip}
          <span class="app-card__docs">${a.required_done}/${a.required_total} required · ${DOC_TONE_LABEL[tone]}</span>
        </div>
      </summary>
      <div class="app-card__body">
        <div class="app-fields">
          <label class="app-field"><span>Program <span class="muted">(optional)</span></span><input type="text" class="onb-input" data-app-program="${esc(a.uni_id)}" maxlength="120" placeholder="e.g. Computer Science" value="${esc(a.program)}" /></label>
          <label class="app-field"><span>Intake <span class="muted">(optional)</span></span><input type="text" class="onb-input" data-app-intake="${esc(a.uni_id)}" maxlength="60" placeholder="e.g. Fall 2027" value="${esc(a.intake)}" /></label>
          <label class="app-field"><span>Deadline</span><input type="date" class="onb-input" data-app-deadline="${esc(a.uni_id)}" value="${esc(a.deadline)}" /></label>
          <label class="app-field"><span>Status</span><select class="onb-input" data-app-status="${esc(a.uni_id)}">${DREAM_STATUSES.map(([v, l]) => `<option value="${v}"${v === dreamStatusValue(a.status) ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
          ${showDecision ? `<label class="app-field"><span>Decision expected</span><input type="date" class="onb-input" data-app-decision="${esc(a.uni_id)}" value="${esc(a.decision_date)}" /></label>` : ""}
        </div>
        <button type="button" class="app-tosl" data-move-shortlist="${esc(a.uni_id)}">← Move back to shortlist</button>
        ${a.portal ? `<a class="app-portal" href="${esc(a.portal)}" target="_blank" rel="noopener noreferrer">Open application portal ↗</a>` : ""}
        ${
          schemes && schemes.length
            ? `<p class="app-funding muted"><strong>Funding you can use:</strong> <a href="#scholarships" class="journey-jump">${schemes.map(esc).join(", ")}</a></p>`
            : ""
        }
        ${
          a.curated_deadline || a.curated_requirements
            ? `<div class="app-hint"><span class="app-hint__icon" aria-hidden="true">${icon("alert", 15)}</span><div class="app-hint__body"><div class="app-hint__label">From ${esc(a.name)}’s public listing — always confirm on their official page</div>${a.curated_deadline ? `<div><strong>Deadline:</strong> ${esc(a.curated_deadline)}</div>` : ""}${a.curated_requirements ? `<div><strong>Requirements:</strong> ${esc(a.curated_requirements)}</div>` : ""}</div></div>`
            : ""
        }
        <ul class="doc-list app-docs">${a.docs.map((d) => appDocRow(a.uni_id, d)).join("")}</ul>
        <div class="app-add">
          <input type="text" class="onb-input" data-add-doc-for="${esc(a.uni_id)}" maxlength="60" placeholder="Add a document (e.g. Portfolio, GRE score)" />
          <button type="button" class="btn btn--ghost btn--sm" data-add-doc-btn="${esc(a.uni_id)}">Add</button>
        </div>
        <label class="app-notes"><span>Notes <span class="muted">(only you see these)</span></span><textarea class="onb-input" data-app-notes="${esc(a.uni_id)}" rows="2" maxlength="500" placeholder="Contacts, questions, reminders…">${esc(a.notes)}</textarea></label>
      </div>
    </details>`;
  }

  function levelSelect(attrs, level, label) {
    return `<select class="doc-level" aria-label="Requirement level for ${esc(label || "document")}" ${attrs}>${LEVELS.map(([v, l]) => `<option value="${v}"${v === level ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  }

  function appDocRow(uniId, doc) {
    const checkLabel = `${doc.ready ? "Mark not ready" : "Mark ready"}: ${doc.label}`;
    if (doc.custom) {
      return `
      <li class="doc-item doc-item--app${doc.ready ? " is-done" : ""}">
        <button type="button" class="doc-check" data-custom-doc-for="${esc(uniId)}" data-cid="${esc(doc.key)}" aria-pressed="${doc.ready}" aria-label="${esc(checkLabel)}" title="${doc.ready ? "Mark not ready" : "Mark ready"}">${doc.ready ? "✓" : ""}</button>
        <div class="doc-body"><strong>${esc(doc.label)}</strong> <span class="muted" style="font-size:.8rem">Added by you</span></div>
        ${levelSelect(`data-custom-req="${esc(uniId)}" data-cid="${esc(doc.key)}"`, doc.level, doc.label)}
        <button type="button" class="doc-remove" data-custom-remove="${esc(uniId)}" data-cid="${esc(doc.key)}" title="Remove document" aria-label="Remove ${esc(doc.label)}">×</button>
      </li>`;
    }
    // Recognition hint: the same underlying document may be one you already have
    // on file (My documents). The checkbox itself is this application's own.
    const note = doc.shared
      ? doc.have
        ? '<span class="chip chip--plain" title="You have this in My documents — tick it here for this application">✓ you have this on file</span>'
        : '<span class="muted" style="font-size:.8rem">Shared — you can save it once in My documents</span>'
      : '<span class="muted" style="font-size:.8rem">Written for this university</span>';
    // Honest signal: this requirement is mentioned in the university's OWN
    // published listing (not asserted by Universo, and still editable).
    const listed = doc.listed
      ? ' <span class="doc-listed" title="Mentioned in the university’s published requirements — verify on their official page">listed by the university</span>'
      : "";
    return `
      <li class="doc-item doc-item--app${doc.ready ? " is-done" : ""}">
        <button type="button" class="doc-check" data-app-doc-for="${esc(uniId)}" data-doc="${esc(doc.key)}" aria-pressed="${doc.ready}" aria-label="${esc(checkLabel)}" title="${doc.ready ? "Mark not ready" : "Mark ready"}">${doc.ready ? "✓" : ""}</button>
        <div class="doc-body"><strong>${esc(doc.label)}</strong> ${note}${listed}</div>
        ${levelSelect(`data-req-for="${esc(uniId)}" data-doc="${esc(doc.key)}"`, doc.level, doc.label)}
      </li>`;
  }

  // One scholarship scheme with a "how far am I" tracker + official link.
  function schItem(s) {
    return `
      <li class="sch-item">
        <div class="sch-item__head">
          <strong>${esc(s.name)}</strong>
          <select class="sch-status" data-sch="${esc(s.key)}">
            <option value="">Not tracking</option>
            ${SCHOLARSHIP_STATUSES.map(([v, l]) => `<option value="${v}"${v === s.status ? " selected" : ""}>${esc(l)}</option>`).join("")}
          </select>
        </div>
        <p class="muted">${esc(s.note)}</p>
        ${s.covers && s.covers.length ? `<p class="muted sch-covers">Could fund: ${s.covers.map(esc).join(", ")}</p>` : ""}
        <div class="sch-item__foot">
          ${s.website ? `<a href="${esc(s.website)}" target="_blank" rel="noopener noreferrer">Official page ↗</a>` : "<span></span>"}
          <label class="sch-deadline muted">Deadline <input type="date" data-sch-deadline="${esc(s.key)}" value="${esc(s.deadline || "")}" /></label>
        </div>
      </li>`;
  }

  // Honest yearly funding estimate + gap against the student's budget.
  function fundingLine(f) {
    if (!f) return "";
    const eur = (n) => "€" + nfmt(n);
    const range =
      f.annual_min === f.annual_max
        ? eur(f.annual_max)
        : `${eur(f.annual_min)}–${eur(f.annual_max)}`;
    let gap = "";
    if (f.budget != null) {
      gap =
        f.gap > 0
          ? ` Your budget is ${eur(f.budget)}/yr — you’d need about <strong>${eur(f.gap)}/yr</strong> in funding to close the gap.`
          : ` That’s within your ${eur(f.budget)}/yr budget.`;
    }
    return `<p class="muted funding-line"><strong>${range}/year</strong> — roughly what your ${f.count} researched option${f.count === 1 ? "" : "s"} cost (tuition + estimated living).${gap}</p>`;
  }

  // "12 Aug" — short date for the agenda.
  function fmtDate(iso) {
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }

  // Group already-sorted agenda items into consecutive month buckets.
  function agendaGroups(items) {
    const groups = [];
    for (const it of items) {
      const d = new Date(it.date + "T00:00:00");
      const label = isNaN(d.getTime())
        ? "Later"
        : d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
      const last = groups[groups.length - 1];
      if (!last || last.label !== label) groups.push({ label, items: [it] });
      else last.items.push(it);
    }
    return groups;
  }

  // "Start application" = promote from interested (planning) to preparing, then
  // drop the student into that application in the Dream Plan.
  async function onStartApp(id, btn) {
    btn.disabled = true;
    try {
      await API.setApplicationStatus(id, "preparing");
      toast("Application started");
      navigate("/journey#app-" + id);
    } catch (e) {
      btn.disabled = false;
      toast(e.message, true);
    }
  }

  // Select-to-compare: comparison is a narrowing tool, so the student picks the
  // few schools they're deciding between rather than comparing everything.
  // /compare?ids= already renders exactly that set.
  const compareSel = new Set();
  function updateCompareBar() {
    const bar = document.getElementById("compare-bar");
    if (!bar) return;
    const ids = [...compareSel];
    bar.innerHTML =
      ids.length >= 2
        ? `<div class="compare-bar"><span>${ids.length} selected to compare</span><span class="compare-bar__actions"><button class="btn btn--ghost-light btn--sm" id="compare-clear">Clear</button><a class="btn btn--gold btn--sm" href="/compare?ids=${ids.map(encodeURIComponent).join(",")}" data-link>Compare ${ids.length} →</a></span></div>`
        : ids.length === 1
          ? `<p class="muted compare-hint">Select one more to compare side by side.</p>`
          : "";
    const clear = document.getElementById("compare-clear");
    if (clear)
      clear.addEventListener("click", () => {
        compareSel.clear();
        document.querySelectorAll("[data-compare]").forEach((cb) => (cb.checked = false));
        updateCompareBar();
      });
  }

  async function renderProfile(id) {
    setActiveNav("discover");
    view.innerHTML = `<div class="skeleton" style="height:320px"></div>`;
    let u;
    try {
      ({ university: u } = await API.university(id));
    } catch (e) {
      view.innerHTML = `<a class="back-link" href="/discover" data-back>← Back</a>${emptyState({ iconName: "alert", title: "University not found", sub: e.message, ctaHref: "/discover", ctaLabel: "Back to discover" })}`;
      return;
    }

    trackProfileView(u.id);
    rememberLastViewed(u);
    setTitle(`${u.name} — Universo`);
    const saved = state.savedIds.has(u.id);
    const src = u.source || (u.tuition_range ? "curated" : "global");
    const isCurated = src === "curated";

    const facts = [];
    if (u.ranking && u.ranking.world_rank) {
      const nat = u.ranking.national_rank
        ? ` · #${u.ranking.national_rank} nationally`
        : "";
      facts.push([
        "Ranking",
        `#${u.ranking.world_rank} world${nat} (${u.ranking.provider})`,
      ]);
    }
    // A specific tuition figure is shown ONLY when it comes from hand-curated
    // research (tuition_source 'curated_research'). Country-level estimate
    // ranges stay internal (they power the budget filter) — displaying them as
    // numbers reads as fabricated per-university data, which it isn't.
    // If we don't have a researched figure, the row is OMITTED rather than
    // filled with a "Check official site" link — a row that looks answered but
    // isn't isn't honest. The unverified notice below carries that message once.
    const tuit = money(u.tuition_range);
    if (tuit && u.tuition_source === "curated_research")
      facts.push(["Tuition (intl)", tuit]);
    const living = money(u.estimated_living_cost);
    if (living)
      facts.push([
        `Living cost${u.estimated_living_cost.estimated ? " · est." : ""}`,
        u.estimated_living_cost.estimated ? `~${living}` : living,
      ]);
    if (u.institution_type)
      facts.push(["Institution type", u.institution_type]);
    if (u.legal_status) facts.push(["Legal status", u.legal_status]);
    if (u.founded) facts.push(["Founded", String(u.founded)]);
    if (u.student_count)
      facts.push(["Students", `${nfmt(u.student_count)} enrolled`]);
    if ((u.language_of_instruction || []).length)
      facts.push([
        `Language${u.language_estimated ? " · typical" : ""}`,
        u.language_of_instruction.join(", "),
      ]);
    if ((u.degree_levels || []).length)
      facts.push(["Degree levels", u.degree_levels.join(", ")]);
    if (u.application_deadline)
      facts.push(["Application deadline", u.application_deadline]);
    if (u.website)
      facts.push([
        "Website",
        `<a href="${esc(u.website)}" target="_blank" rel="noopener">${esc(domainOf(u))} ↗</a>`,
      ]);

    const HTML_FACTS = new Set(["Website", "Tuition (intl)"]); // rows whose value is pre-built, trusted markup
    const factCards = facts
      .map(
        ([k, v]) =>
          `<div class="info-item"><div class="k">${esc(k)}</div><div class="v">${HTML_FACTS.has(k) ? v : esc(v)}</div></div>`,
      )
      .join("");
    const section = (title, inner) =>
      inner
        ? `<div class="info-card"><h3>${esc(title)}</h3>${inner}</div>`
        : "";
    const taglist = (arr, cls) =>
      (arr || []).length
        ? `<div class="taglist">${arr.map((p) => `<span class="chip ${cls}">${esc(p)}</span>`).join("")}</div>`
        : "";

    function scholarshipsSection(list) {
      if (!list || !list.length) return "";
      const rows = list
        .map(
          (s) => `
        <div class="scholarship-row">
          <div class="scholarship-name">${s.website ? `<a href="${esc(s.website)}" target="_blank" rel="noopener">${esc(s.name)} ↗</a>` : esc(s.name)}</div>
          <p class="scholarship-note muted">${esc(s.note || "")}</p>
        </div>`,
        )
        .join("");
      return `<div class="info-card">
        <h3>Scholarships &amp; funding</h3>
        <p class="muted" style="margin:0 0 10px;font-size:.82rem">General funding routes for students studying in ${esc(u.country)} — not specific to this university. Always confirm current eligibility and amounts on the official page.</p>
        ${rows}
      </div>`;
    }

    // Entry requirements — ONE section. The verified language requirement (the
    // part we can stand behind, from the university's own official page) leads;
    // the university's broader free-text requirements sit under it as context,
    // still estimate-flagged by the profile banner. When we have no verified
    // language data we simply omit the language line (option a) rather than
    // stamping a redundant "not verified" card — the profile banner already
    // says the rest lives on the official site. Never derive a verified language
    // requirement from the estimate-flagged acceptance_requirements text.
    function languageInner(lr) {
      if (!lr || lr.state === "none") return "";
      const officialLink = u.website
        ? `<a class="lang-source" href="${esc(u.website)}" target="_blank" rel="noopener">Check official university source ↗</a>`
        : "";
      if (lr.state === "varies")
        return `<div class="entry-eyebrow">Language</div>
          <p class="lang-flag">${icon("alert", 16)} Requirements vary by programme</p>
          <p class="muted" style="margin:0 0 12px">This university doesn’t set one requirement for every programme — check the programme you’re applying to.</p>
          <ul class="lang-progs">${(lr.programs || [])
            .map(
              (p) =>
                `<li><a href="${esc(p.source_url)}" target="_blank" rel="noopener">${esc(p.program)} ↗</a></li>`,
            )
            .join("")}</ul>
          ${officialLink}`;
      const tests = (lr.tests || [])
        .map(
          (t) =>
            `<li class="lang-test"><span class="lang-test__name">${esc(t.test)}</span><span class="lang-test__score">${esc(t.min_score)}${t.note ? ` <span class="lang-test__note">${esc(t.note)}</span>` : ""}</span></li>`,
        )
        .join("");
      const alts = (lr.alternatives || []).length
        ? `<div class="lang-alt"><div class="lang-alt__label">Also accepted / exemptions</div><ul>${lr.alternatives
            .map((a) => `<li>${esc(a)}</li>`)
            .join("")}</ul></div>`
        : "";
      const varyNote =
        lr.other_programs > 0
          ? `<p class="muted" style="margin:8px 0 0;font-size:.82rem">Some programmes set different requirements — confirm on the programme page.</p>`
          : "";
      return `<div class="entry-eyebrow">Language</div>
        <div class="lang-head">${esc(lr.language || "English")}${lr.level ? ` <span class="lang-level">· ${esc(lr.level)}</span>` : ""}</div>
        <ul class="lang-tests">${tests}</ul>
        ${alts}
        ${lr.conditions ? `<p class="lang-cond muted">${esc(lr.conditions)}</p>` : ""}
        ${varyNote}
        <div class="lang-verified">${icon("check", 15)} Verified${lr.source_title ? ` from ${esc(lr.source_title)}` : " from the official source"}${lr.verification && lr.verification.date ? ` · ${esc(lr.verification.date)}` : ""}</div>
        ${lr.source_url ? `<a class="lang-source" href="${esc(lr.source_url)}" target="_blank" rel="noopener">View official requirement ↗</a>` : ""}`;
    }
    // "Entry requirements" is the ONE requirements section title (see parity test).
    function entryRequirementsInner() {
      const lang = languageInner(u.language_requirements);
      const text = u.acceptance_requirements
        ? `<div class="entry-text${lang ? " entry-text--sep" : ""}">${lang ? `<div class="entry-eyebrow">Other requirements</div>` : ""}<p style="margin:0;color:var(--ink-soft)">${esc(u.acceptance_requirements)}</p></div>`
        : "";
      return lang + text;
    }

    const banner = {
      curated:
        "We show tuition, deadlines and requirements here <strong>only once we’ve checked them on an official page</strong>. Anything missing hasn’t been checked yet — find it on the university’s official site, and always confirm before you apply.",
      eter: "Profile data comes from the <strong>ETER register</strong> (European statistics only). Tuition, programs, deadlines and admission details are not included — check the official website.",
      global:
        "This is a <strong>basic listing</strong> from a global universities directory. Tuition, programs, deadlines and admission details are not included — check the official website.",
    }[src];
    const sourceNote = {
      curated: "Universo curated data",
      eter: `ETER — European Tertiary Education Register${u.ref_year ? `, reference year ${u.ref_year}` : ""}`,
      global: "Global universities directory (Hipolabs open dataset)",
    }[src];

    view.innerHTML = `
      <a class="back-link" href="/discover" data-back>← Back to discover</a>
      <div class="profile__cover" id="cover" style="background:${gradient(u.id)}">
        <div class="profile__headline">
          ${logoHtml(u, "logo--profile")}
          <div class="profile__title"><h1>${esc(u.name)}</h1><div class="loc">${icon("pin", 14)} ${esc(u.city ? u.city + ", " : "")}${esc(u.country)}</div></div>
        </div>
      </div>
      <p class="photo-credit" id="photo-credit" hidden></p>

      <div class="profile__actions">
        <button class="btn ${saved ? "btn--saved" : "btn--ghost"}" data-save="${esc(u.id)}">${saved ? `${icon("bookmark", 15)} Shortlisted` : "＋ Save to shortlist"}</button>
        <button class="btn btn--gold" id="apply-btn">Apply Now ↗</button>
      </div>

      ${
        u.match_explanation
          ? `
        <div class="fit-card">
          <h3>${icon("target", 18)} Why this might fit you</h3>
          <p class="fit-sentence">${esc(u.match_explanation)}</p>
          ${(u.match_reasons || []).length ? `<div class="taglist" style="margin-top:8px">${u.match_reasons.map((r) => `<span class="chip chip--gold">${esc(r)}</span>`).join("")}</div>` : ""}
          <p class="muted" style="margin:8px 0 0;font-size:.8rem">Based on your profile. <a href="/onboarding">Update it</a> to refine your matches.</p>
        </div>`
          : state.user
            ? `
        <div class="fit-card">
          <p style="margin:0">Set up your matching profile to see why this university does or doesn't fit you.</p>
          <a class="btn btn--primary btn--sm" href="/onboarding" style="margin-top:8px">Set up matching (30 sec)</a>
        </div>`
            : `
        <p class="quick-facts muted">${quickFactsLine(u)}</p>
        <div class="signup-nudge">
          <div><strong>Comparing schools?</strong> Create a free account to save this university and see why it fits your field, budget and target degree.</div>
          <a class="btn btn--primary btn--sm" href="/account?mode=register&src=profile&next=${encodeURIComponent("/university/" + u.id)}">Sign up free</a>
        </div>`
      }

      ${
        isCurated
          ? `<div class="verify-flag"><span>${icon("alert", 16)}</span><span>${banner}</span></div>`
          : `<div class="unverified-note">
             <strong>This profile is sourced from the official European register (ETER).</strong>
             It covers the essentials; tuition, programs and entry requirements live on the university's own site.
             ${u.website ? `<a href="${esc(u.website)}" target="_blank" rel="noopener">Open the official website</a> to confirm fees and admission details.` : ""}
           </div>`
      }
      ${
        (u.funding_scholarships || []).length
          ? `<div class="funding-callout">${icon("award", 18)}<div><strong>Funding opportunity</strong> — this university participates in ${u.funding_scholarships.map((f) => `<a href="/scholarship/${esc(f.key)}" data-link>${esc(f.name)}</a>`).join(", ")}.</div></div>`
          : ""
      }
      <div class="info-card"><h3>Overview</h3><p id="overview-text" style="margin:0;color:var(--ink-soft)">${esc(u.short_description || "")}</p></div>
      ${facts.length ? `<div class="info-card"><h3>Key facts</h3><div class="info-grid">${factCards}</div>${(u.estimated_living_cost && u.estimated_living_cost.estimated) || u.language_estimated ? '<p class="muted" style="margin:10px 0 0;font-size:.82rem">~ / “est.” / “typical” = a <strong>country-level estimate</strong>, not a figure for this specific university. Confirm on their official site.</p>' : ""}</div>` : ""}
      ${section("Programs offered", taglist(u.programs_offered, "chip"))}
      ${section("Fields of study", taglist(u.fields_of_study, "chip--gold"))}
      ${section("Entry requirements", entryRequirementsInner())}
      ${scholarshipsSection(u.scholarships)}

      <div class="info-card" style="text-align:center">
        <p class="muted" style="margin:0 0 10px">${isCurated ? "Ready to start your application?" : "Continue on the official university website"}</p>
        <button class="btn btn--gold btn--block" id="apply-btn-2">${isCurated ? "Apply on official site ↗" : "Visit official website ↗"}</button>
      </div>
      ${
        u.claimed_status === "claimed"
          ? ""
          : `
        <p class="claim-cta">Work at ${esc(u.name)}? <a href="/for-universities#claim">Claim this profile</a> to reach students directly and see your engagement analytics.</p>`
      }
      <p class="source-note muted">Source: ${sourceNote}${u.data_fetched_at ? ` · data as of ${esc(String(u.data_fetched_at).slice(0, 10))}` : ""}.</p>`;

    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(u.name + " university official site")}`;
    const doApply = async () => {
      let link = u.application_link || u.website || "";
      try {
        const r = await API.applyClick(u.id);
        link = r.application_link || link;
      } catch {
        /* still open best link */
      }
      window.open(link || searchUrl, "_blank", "noopener");
    };
    document.getElementById("apply-btn").addEventListener("click", doApply);
    document.getElementById("apply-btn-2").addEventListener("click", doApply);

    API.photo(u.id)
      .then((r) => {
        if (!r) return;
        // A richer Wikipedia overview beats the synthetic one-liner where available.
        if (r.extract) {
          const ov = document.getElementById("overview-text");
          if (ov) ov.textContent = r.extract;
        }
        if (!r.photo_url) return;
        const cover = document.getElementById("cover");
        if (cover) {
          cover.style.background = `linear-gradient(rgba(11,31,58,.30), rgba(11,31,58,.60)), url("${r.photo_url}") center/cover no-repeat`;
          cover.classList.add("profile__cover--photo");
        }
        if (r.attribution && r.attribution.artist) {
          const c = document.getElementById("photo-credit");
          if (c) {
            const a = r.attribution;
            const credit = `Photo: ${esc(a.artist)}${a.license ? " (" + esc(a.license) + ")" : ""} · Wikimedia Commons`;
            c.innerHTML = a.source
              ? `<a href="${esc(a.source)}" target="_blank" rel="noopener">${credit}</a>`
              : credit;
            c.hidden = false;
          }
        }
      })
      .catch(() => {});
  }

  // =========================================================================
  // Scholarships — a browsable funding function over the honest country-level
  // pointers (lib/scholarships.js). No fabricated amounts/deadlines: every card
  // links to the official page and is plainly labelled a starting point.
  // =========================================================================
  const SCOPE_LABEL = (s) =>
    ({
      "eu-wide": "EU-wide",
      country: s.country ? "Study in " + s.country : "By destination",
      home: "Home-country scheme",
      "home-generic": "Home-country",
      generic: "General",
    })[s.scope] || "";

  function scholarshipCard(s, tracked) {
    return `
      <article class="sch-card${tracked ? " is-tracked" : ""}">
        <div class="sch-card__top">
          <span class="sch-card__scope">${icon("award", 13)} ${esc(SCOPE_LABEL(s))}</span>
          ${tracked ? `<span class="sch-card__tracked">${icon("check", 13)} Tracking</span>` : ""}
        </div>
        <h3 class="sch-card__name"><a href="/scholarship/${esc(s.key)}" data-link>${esc(s.name)}</a></h3>
        <p class="sch-card__note">${esc(s.note || "")}</p>
        <div class="sch-card__foot">
          <a class="btn btn--primary btn--sm" href="/scholarship/${esc(s.key)}" data-link>Details</a>
          ${s.website ? `<a class="btn btn--ghost btn--sm" href="${esc(s.website)}" target="_blank" rel="noopener noreferrer">Official ↗</a>` : ""}
        </div>
      </article>`;
  }

  const schAll = (data) => [
    ...(data.curated || []),
    ...(data.eu_wide || []),
    ...(data.destinations || []).flatMap((g) => g.scholarships),
    ...(data.outbound || []).flatMap((g) => g.scholarships),
  ];

  // "Fully funded" only when tuition is fully covered AND there's a living
  // stipend — otherwise "Partial". Honest by construction (Eiffel/Taiwan → Partial).
  // A record can list a benefit only to say it is NOT covered (level "none").
  const paysFor = (s, key) =>
    !!(s.funding && s.funding[key] && s.funding[key].level !== "none");
  function fundingLevel(s) {
    const f = s.funding || {};
    return f.tuition && f.tuition.level === "full" && paysFor(s, "stipend")
      ? "Fully funded"
      : "Partial funding";
  }

  // Curated scholarships carry a full verified record and lead the page as a
  // richer card: funding-level badge, degree chips, funding summary, deadline
  // status, participating-university count.
  function curatedCard(s, tracked) {
    const dl =
      s.application && s.application.deadline
        ? deadlineChipText(s.application.deadline)
        : "";
    const status = deadlineStatusPill(s.application && s.application.deadline);
    const level = fundingLevel(s);
    const levelCls = level === "Fully funded" ? "sch-fund--full" : "sch-fund--partial";
    const fund = [
      s.funding && s.funding.tuition && s.funding.tuition.level === "full" ? "Tuition-free" : "",
      paysFor(s, "stipend") ? "stipend" : "",
      paysFor(s, "accommodation") ? "housing" : "",
    ]
      .filter(Boolean)
      .join(" · ");
    const uniCount = (s.university_ids || []).length;
    const where = uniCount
      ? `${uniCount} ${uniCount === 1 ? "university" : "universities"}`
      : s.country_pathway
        ? `Universities across ${esc(s.country_pathway)}`
        : "";
    return `
      <article class="sch-card sch-card--curated${tracked ? " is-tracked" : ""}">
        <div class="sch-card__top">
          <span class="sch-card__scope"><span class="sch-card__badge-v">${icon("check", 12)} Verified</span> ${esc(s.country)} · Government</span>
          ${tracked ? `<span class="sch-card__tracked">${icon("check", 13)} Tracking</span>` : ""}
        </div>
        <h3 class="sch-card__name"><a href="/scholarship/${esc(s.key)}" data-link>${esc(s.name)}</a></h3>
        <div class="sch-card__chips"><span class="sch-fund-badge ${levelCls}">${esc(level)}</span>${(s.degree_levels || []).slice(0, 3).map((d) => `<span class="chip chip--plain">${esc(d)}</span>`).join("")}</div>
        ${fund ? `<p class="sch-card__fund">${icon("award", 13)} ${esc(fund)}</p>` : ""}
        <p class="sch-card__meta-line">${where}${dl ? ` · ${esc(dl.replace(/^Deadline /, "Due "))}` : ""} ${status}</p>
        <div class="sch-card__foot">
          <a class="btn btn--primary btn--sm" href="/scholarship/${esc(s.key)}" data-link>View scholarship →</a>
        </div>
      </article>`;
  }

  // "15 Jan 2026" style label + urgency-free status for a scholarship deadline.
  function deadlineChipText(iso) {
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return "";
    const label = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    return "Deadline " + label;
  }

  async function renderScholarships() {
    setActiveNav("scholarships");
    setTitle("Scholarships — Universo");
    view.innerHTML = `<div class="skeleton" style="height:280px"></div>`;
    let data;
    try {
      data = state.scholarships = await API.scholarships();
    } catch (e) {
      view.innerHTML = emptyState({
        iconName: "alert",
        title: "Couldn't load scholarships",
        sub: e.message,
      });
      return;
    }
    const tracked = data.tracked || {};
    const isTracked = (k) => !!(tracked[k] && (tracked[k].status || tracked[k].deadline));
    // A curated entry replaces its country-pointer everywhere, so hide the
    // matching pointer from the browse groups (it lives in "Verified in depth").
    // Match by key, and also by country for destination pointers — a country's
    // single scheme is the one we curated even when the auto-slug differs (e.g.
    // Türkiye's accented name).
    const curatedKeys = new Set((data.curated || []).map((s) => s.key));
    const curatedCountries = new Set(
      (data.curated || []).map((s) => s.country).filter(Boolean),
    );
    const notCurated = (list) =>
      (list || []).filter(
        (s) =>
          !curatedKeys.has(s.key) &&
          !(s.scope === "country" && curatedCountries.has(s.country)),
      );
    const cards = (list) =>
      `<div class="grid grid--rec">${list.map((s) => scholarshipCard(s, isTracked(s.key))).join("")}</div>`;
    const block = (title, sub, list) => {
      const filtered = notCurated(list);
      return filtered.length
        ? `<section class="sch-block"><div class="section-head"><h2>${esc(title)}</h2>${sub ? `<span class="muted">${esc(sub)}</span>` : ""}</div>${cards(filtered)}</section>`
        : "";
    };

    // "For your destinations" — dedupe by key so it doesn't repeat below.
    let forYou = [];
    if (data.for_you) {
      const seen = new Set();
      forYou = [
        ...(data.for_you.eu_wide || []),
        ...(data.for_you.groups || []).flatMap((g) => g.scholarships),
      ].filter((s) =>
        curatedKeys.has(s.key) || seen.has(s.key) ? false : seen.add(s.key),
      );
    }

    // ---- Filters (client-side over the loaded catalog) ----
    const F =
      state.schFilter || (state.schFilter = { q: "", country: "", degree: "", funding: "" });
    const pointerSeen = new Set();
    const pointerList = [
      ...notCurated(data.eu_wide),
      ...notCurated((data.destinations || []).flatMap((g) => g.scholarships)),
      ...notCurated((data.outbound || []).flatMap((g) => g.scholarships)),
    ].filter((s) => (pointerSeen.has(s.key) ? false : pointerSeen.add(s.key)));
    const allCountries = [
      ...new Set(
        [
          ...(data.curated || []).map((s) => s.country),
          ...pointerList.map((s) => s.country),
        ].filter((c) => c && c !== "European Union" && c !== "Central Europe"),
      ),
    ].sort();
    const active = !!(F.q || F.country || F.degree || F.funding);

    const matchCurated = (s) => {
      if (F.country && s.country !== F.country && s.country_pathway !== F.country) return false;
      if (F.degree && !(s.degree_levels || []).join(" ").toLowerCase().includes(F.degree.toLowerCase()))
        return false;
      if (F.funding && fundingLevel(s) !== F.funding) return false;
      if (F.q && !`${s.name} ${s.provider} ${s.country} ${s.tagline || ""}`.toLowerCase().includes(F.q.toLowerCase()))
        return false;
      return true;
    };
    const matchPointer = (s) => {
      if (F.degree || F.funding) return false; // pointers have no such data
      if (F.country && s.country !== F.country) return false;
      if (F.q && !`${s.name} ${s.note || ""} ${s.country || ""}`.toLowerCase().includes(F.q.toLowerCase()))
        return false;
      return true;
    };
    const mCurated = (data.curated || []).filter(matchCurated);
    const mPointers = pointerList.filter(matchPointer);
    const nResults = mCurated.length + mPointers.length;

    const opt = (v, sel) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(v)}</option>`;
    const filterBar = `
      <section class="intent sch-intent" aria-label="Filter scholarships">
        <div class="filters">
          <div class="field"><label for="sch-q">Search</label><input id="sch-q" type="search" placeholder="Scholarship or provider…" value="${esc(F.q)}" autocomplete="off" /></div>
          <div class="field"><label for="sch-country">Destination</label><select id="sch-country"><option value="">Anywhere</option>${allCountries.map((c) => opt(c, F.country)).join("")}</select></div>
          <div class="field"><label for="sch-degree">Degree</label><select id="sch-degree"><option value="">Any degree</option>${["Bachelor", "Master", "PhD"].map((d) => opt(d, F.degree)).join("")}</select></div>
          <div class="field"><label for="sch-funding">Funding</label><select id="sch-funding"><option value="">Any funding</option>${["Fully funded", "Partial funding"].map((d) => opt(d, F.funding)).join("")}</select></div>
        </div>
        ${active ? `<div class="filters-row"><span class="muted">${nResults} matching ${nResults === 1 ? "scholarship" : "scholarships"}</span><button class="link-btn" id="sch-clear">Clear filters</button></div>` : ""}
      </section>`;

    view.innerHTML = `
      <section class="hero">
        <p class="hero__tagline">${icon("award", 15)} Funding</p>
        <h1>How to <span class="accent">fund</span> your studies</h1>
        <p>Real, named government and EU scholarship programs for studying in Europe — plus your home country's schemes for studying abroad. These are honest starting points: always confirm current eligibility, amounts and deadlines on the official page.</p>
      </section>
      ${filterBar}
      ${
        active
          ? `<section class="sch-block">${
              nResults
                ? `<div class="grid grid--rec">${mCurated.map((s) => curatedCard(s, isTracked(s.key))).join("")}${mPointers.map((s) => scholarshipCard(s, isTracked(s.key))).join("")}</div>`
                : emptyState({ iconName: "search", title: "No scholarships match those filters", sub: "Try removing a filter — most scholarships have no fixed deadline listed, and pointers don't carry degree/funding data.", secondary: '<button class="btn btn--primary" id="sch-empty-clear">Clear filters</button>' })
            }</section>`
          : `${
              (data.curated || []).length
                ? `<section class="sch-block"><div class="section-head"><h2>Verified in depth</h2><span class="muted">Full details + the universities you can use them at</span></div><div class="grid grid--rec">${data.curated.map((s) => curatedCard(s, isTracked(s.key))).join("")}</div></section>`
                : ""
            }
      ${forYou.length ? block("For your destinations", (data.for_you.destinations || []).join(" · "), forYou) : ""}
      ${block("More funding pointers", "Starting points — verify eligibility and amounts officially", pointerList)}`
      }`;

    // ---- Wire filters (re-render on change; preserve state.schFilter) ----
    const reRender = () => renderScholarships();
    const qEl = document.getElementById("sch-q");
    if (qEl) {
      let t;
      qEl.addEventListener("input", () => {
        clearTimeout(t);
        t = setTimeout(() => {
          F.q = qEl.value.trim();
          reRender();
        }, 250);
      });
    }
    [
      ["sch-country", "country"],
      ["sch-degree", "degree"],
      ["sch-funding", "funding"],
    ].forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", () => { F[key] = el.value; reRender(); });
    });
    ["sch-clear", "sch-empty-clear"].forEach((id) => {
      const el = document.getElementById(id);
      if (el)
        el.addEventListener("click", () => {
          state.schFilter = { q: "", country: "", degree: "", funding: "" };
          reRender();
        });
    });
  }

  // Funding line: a coverage badge (Covered / Partial / Not covered) + the
  // official wording, so "fully funded" is never claimed loosely.
  function fundRow(label, f) {
    if (!f) return "";
    const b =
      f.level === "full"
        ? '<span class="fund-badge fund-badge--full">Covered</span>'
        : f.level === "partial"
          ? '<span class="fund-badge fund-badge--partial">Partial</span>'
          : f.level === "none"
            ? '<span class="fund-badge fund-badge--none">Not covered</span>'
            : "";
    return `<div class="fund-row"><div class="fund-row__head"><span class="fund-row__label">${esc(label)}</span>${b}</div><p class="fund-row__text">${esc(f.text || "")}</p></div>`;
  }

  // Honest ✓/⚠ eligibility indicator built from THIS scholarship's own verified
  // eligibility data (never hard-coded) and lightly personalised against the
  // student's degree goal. Never asserts eligibility — only "you may meet the
  // basic criteria; verify".
  function eligibilityIndicator(s) {
    if (!state.user) return "";
    const el = s.eligibility || {};
    const rows = [];

    // Degree — the one thing we can personalise honestly from the profile.
    const levels = (s.degree_levels || []).join(", ");
    const goal = (
      state.user.target_degree_level ||
      state.user.degree_level ||
      ""
    ).toLowerCase();
    const lv = (s.degree_levels || []).join(" ").toLowerCase();
    const goalMatch =
      goal &&
      ((goal.includes("bachelor") && lv.includes("bachelor")) ||
        (goal.includes("master") && lv.includes("master")) ||
        ((goal.includes("phd") || goal.includes("doctor")) &&
          (lv.includes("phd") || lv.includes("doctor"))));
    if (levels) {
      if (goal && goalMatch)
        rows.push(["ok", `Your degree goal is supported — this funds ${levels}.`]);
      else if (goal && !goalMatch)
        rows.push(["warn", `This funds ${levels} — your saved goal looks different, so check the level.`]);
      else rows.push(["warn", `Available for ${levels} — set your degree goal to personalise this.`]);
    }
    // Nationality / who can apply — the scholarship's OWN eligibility text.
    if (el.countries_note) rows.push(["warn", el.countries_note]);
    if (el.language) rows.push(["warn", `Language: ${el.language}`]);
    if (el.age && !/not applicable|no (general )?age limit/i.test(el.age))
      rows.push(["warn", `Age: ${el.age}`]);
    if (!rows.length) return "";

    return `<div class="info-card elig-card">
      <h3>Could you apply?</h3>
      <p class="muted" style="margin:0 0 12px;font-size:.85rem">Based on your profile and this scholarship's own rules — an informational guide only, not a decision. Always confirm with the official source.</p>
      <ul class="elig-list">${rows
        .map(
          ([k, t]) =>
            `<li class="elig-list__item elig-list__item--${k}">${k === "ok" ? icon("check", 15) : icon("alert", 15)}<span>${esc(t)}</span></li>`,
        )
        .join("")}</ul>
    </div>`;
  }

  function curatedDetail(s, trackBlock) {
    const statusPill = deadlineStatusPill(s.application && s.application.deadline);
    const glance = [
      ["Country", esc(s.country)],
      ["Provider", esc(s.provider)],
      ["Type", "Government scholarship"],
      s.application && s.application.deadline
        ? ["Deadline", `${esc(deadlineChipText(s.application.deadline).replace(/^Deadline /, ""))} ${statusPill}`]
        : null,
    ].filter(Boolean);
    const section = (title, inner) =>
      inner ? `<div class="info-card"><h3>${esc(title)}</h3>${inner}</div>` : "";
    const list = (arr) =>
      `<ul class="sch-ul">${(arr || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    const el = s.eligibility || {};
    const ap = s.application || {};
    const uniCards = (s.universities || [])
      .map(
        (u) =>
          `<a class="sch-uni" href="/university/${esc(u.id)}" data-link><strong>${esc(u.name)}</strong>${u.city ? `<span class="muted">${esc(u.city)}</span>` : ""}</a>`,
      )
      .join("");

    return `
      <a class="back-link" href="/scholarships" data-back>← Back to scholarships</a>
      <div class="sch-hd">
        <span class="sch-hd__badge">${icon("check", 13)} Verified ${esc(s.verification ? s.verification.date : "")}</span>
        <h1>${esc(s.name)}</h1>
        ${s.tagline ? `<p class="sch-hd__tag">${esc(s.tagline)}</p>` : ""}
      </div>

      <div class="sch-glance">
        ${glance.map(([k, v]) => `<div class="sch-glance__item"><span class="sch-glance__k">${k}</span><span class="sch-glance__v">${v}</span></div>`).join("")}
        <div class="sch-glance__item"><span class="sch-glance__k">Degree levels</span><span class="sch-glance__v">${(s.degree_levels || []).map(esc).join(" · ")}</span></div>
        ${s.nomination ? `<div class="sch-glance__item sch-glance__item--flag"><span>${icon("alert", 14)} ${esc(s.nomination)}</span></div>` : ""}
      </div>

      ${eligibilityIndicator(s)}

      <div class="info-card"><h3>What it funds</h3><div class="fund-grid">
        ${fundRow("Tuition", s.funding && s.funding.tuition)}
        ${fundRow("Monthly stipend", s.funding && s.funding.stipend)}
        ${fundRow("Accommodation", s.funding && s.funding.accommodation)}
        ${fundRow("Health insurance", s.funding && s.funding.insurance)}
        ${fundRow("Travel", s.funding && s.funding.travel)}
      </div></div>

      ${section("How long it funds", s.duration ? `<p style="margin:0;color:var(--ink-soft)">${esc(s.duration)}</p>` : "")}

      <div class="info-card"><h3>Who is eligible</h3>
        <dl class="sch-dl">
          ${el.countries_note ? `<dt>Nationality</dt><dd>${esc(el.countries_note)}</dd>` : ""}
          ${el.academic ? `<dt>Academic</dt><dd>${esc(el.academic)}</dd>` : ""}
          ${el.age ? `<dt>Age</dt><dd>${esc(el.age)}</dd>` : ""}
          ${el.language ? `<dt>Language</dt><dd>${esc(el.language)}</dd>` : ""}
          ${el.notes ? `<dt>Also note</dt><dd>${esc(el.notes)}</dd>` : ""}
        </dl>
      </div>

      ${section("Fields of study", s.fields ? `<p style="margin:0;color:var(--ink-soft)">${esc(s.fields)}</p>` : "")}
      ${section("What you'll need", list(s.requirements))}

      <div class="info-card"><h3>How to apply</h3>
        ${ap.route ? `<p style="margin:0 0 10px;color:var(--ink-soft)"><strong>${esc(ap.route)}</strong></p>` : ""}
        <ol class="sch-steps">${(ap.steps || []).map((st) => `<li>${esc(st)}</li>`).join("")}</ol>
        ${ap.portal ? `<a class="btn btn--gold btn--sm" href="${esc(ap.portal)}" target="_blank" rel="noopener noreferrer">Official application portal ↗</a>` : ""}
      </div>

      <div class="info-card"><h3>Deadline</h3>
        <p style="margin:0;color:var(--ink-soft)">${ap.deadline ? `<strong>${esc(deadlineChipText(ap.deadline).replace(/^Deadline /, ""))}</strong> ${statusPill}<br>` : ""}${esc(ap.deadline_note || "")}${ap.cycle === "annual" ? " This is an annual programme — reconfirm the current year's dates on the official page." : ""}</p>
      </div>

      ${s.important && s.important.length ? `<div class="info-card sch-important"><h3>${icon("alert", 16)} Important things to know</h3>${list(s.important)}</div>` : ""}
      ${section("How competitive is it?", s.competition ? `<p style="margin:0;color:var(--ink-soft)">${esc(s.competition)}</p>` : "")}

      <div class="info-card"><h3>Where can I study?</h3>
        <p style="margin:0 0 12px;color:var(--ink-soft)">${(s.universities || []).length ? `${(s.universities || []).length} participating ${(s.universities || []).length === 1 ? "university" : "universities"} in our catalogue.` : s.country_pathway ? `Offered through participating institutions across ${esc(s.country_pathway)}.` : ""}${s.universities_note ? " " + esc(s.universities_note) : ""}</p>
        ${uniCards ? `<div class="sch-unis">${uniCards}</div>` : ""}
        ${
          s.country_pathway === "Europe"
            ? `<a class="btn btn--primary btn--sm" href="/discover" data-link style="margin-top:12px">Explore European universities →</a>`
            : s.country_pathway
              ? `<a class="btn btn--primary btn--sm" href="/discover?country=${encodeURIComponent(s.country_pathway)}" data-link style="margin-top:12px">Explore universities in ${esc(s.country_pathway)} →</a>`
              : `<a class="btn btn--primary btn--sm" href="/discover?via=${esc(s.key)}" data-link style="margin-top:12px">Explore all eligible universities →</a>`
        }
      </div>

      <p class="source-note muted">Sources: ${(s.verification && s.verification.sources ? s.verification.sources : []).map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a>`).join(" · ")} · verified ${esc(s.verification ? s.verification.date : "")}.</p>

      ${trackBlock}`;
  }

  // Urgency-free status pill for a scholarship deadline (its own annual cycle).
  function deadlineStatusPill(iso) {
    if (!iso) return "";
    const days = daysUntilIso(iso);
    if (days == null) return "";
    if (days < 0) return '<span class="sch-status sch-status--closed">This cycle closed</span>';
    if (days <= 30) return '<span class="sch-status sch-status--soon">Closing soon</span>';
    return '<span class="sch-status sch-status--open">Open</span>';
  }
  function daysUntilIso(iso) {
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return null;
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return Math.round((d.getTime() - t.getTime()) / 86400000);
  }

  async function renderScholarshipDetail(key) {
    setActiveNav("scholarships");
    view.innerHTML = `<div class="skeleton" style="height:320px"></div>`;
    let data = state.scholarships;
    if (!data) {
      try {
        data = state.scholarships = await API.scholarships();
      } catch (e) {
        view.innerHTML = `<a class="back-link" href="/scholarships" data-back>← Back</a>${emptyState({ iconName: "alert", title: "Couldn't load", sub: e.message })}`;
        return;
      }
    }
    const s = schAll(data).find((x) => x.key === key);
    if (!s) {
      view.innerHTML = `<a class="back-link" href="/scholarships" data-back>← Back to scholarships</a>${emptyState({ iconName: "alert", title: "Scholarship not found", sub: "It may have moved — browse the full list.", ctaHref: "/scholarships", ctaLabel: "All scholarships" })}`;
      return;
    }
    setTitle(`${s.name} — Universo`);
    const t = (data.tracked || {})[key] || {};
    const trackBlock = state.user
      ? `<div class="info-card"><h3>Track this scholarship</h3>
           <div class="sch-track">
             <label class="app-field"><span>Status</span><select class="onb-input" id="sch-detail-status">
               <option value="">Not tracking</option>
               ${SCHOLARSHIP_STATUSES.map(([v, l]) => `<option value="${v}"${v === t.status ? " selected" : ""}>${esc(l)}</option>`).join("")}
             </select></label>
             <label class="app-field"><span>Deadline <span class="muted">(you set this)</span></span><input type="date" class="onb-input" id="sch-detail-deadline" value="${esc(t.deadline || "")}" /></label>
           </div>
           <p class="muted" style="margin:10px 0 0;font-size:.82rem">Tracked scholarships show up in your Dream Plan with their deadlines.</p></div>`
      : `<div class="signup-nudge"><div><strong>Save this for later?</strong> Create a free account to track scholarships and see their deadlines in your Dream Plan.</div><a class="btn btn--primary btn--sm" href="/account?mode=register&src=scholarship&next=${encodeURIComponent("/scholarship/" + s.key)}">Sign up free</a></div>`;

    if (s.scope === "curated") {
      view.innerHTML = curatedDetail(s, trackBlock);
    } else {
      // Pointer stub — only offer "explore universities" when we actually list
      // universities in that country (non-EU pointers have no browsable unis).
      if (!state.filterMeta) {
        try {
          state.filterMeta = await API.filters();
        } catch {
          state.filterMeta = { countries: [] };
        }
      }
      const showDiscover =
        s.scope === "country" &&
        s.country &&
        (state.filterMeta.countries || []).includes(s.country);
      view.innerHTML = `
        <a class="back-link" href="/scholarships" data-back>← Back to scholarships</a>
        <div class="section-head" style="margin-bottom:4px"><h1>${esc(s.name)}</h1></div>
        <p class="muted" style="margin:0 0 14px">${icon("award", 14)} ${esc(SCOPE_LABEL(s))}</p>
        <div class="verify-flag"><span>${icon("alert", 16)}</span><span>This is a <strong>starting point</strong>, not an application. Confirm current eligibility, funding amounts and deadlines on the official page before you rely on them — they change every year.</span></div>
        <div class="info-card"><h3>Overview</h3><p style="margin:0;color:var(--ink-soft)">${esc(s.note || "")}</p></div>
        ${s.website ? `<div class="info-card"><h3>Official source</h3><p style="margin:0"><a href="${esc(s.website)}" target="_blank" rel="noopener noreferrer">${esc(s.website.replace(/^https?:\/\//, "").replace(/\/$/, ""))} ↗</a></p></div>` : ""}
        ${showDiscover ? `<div class="info-card"><h3>Where can I study?</h3><p style="margin:0 0 12px;color:var(--ink-soft)">Explore universities in ${esc(s.country)} you could apply to with this funding.</p><a class="btn btn--primary btn--sm" href="/discover?country=${encodeURIComponent(s.country)}" data-link>Universities in ${esc(s.country)} →</a></div>` : ""}
        ${trackBlock}`;
    }

    const statusSel = document.getElementById("sch-detail-status");
    const deadlineInp = document.getElementById("sch-detail-deadline");
    const saveTrack = async (patch) => {
      try {
        await API.setScholarship(key, patch);
        toast("Saved to your tracking");
        state.scholarships = null; // refetch next visit so the badge updates
      } catch (e) {
        toast(e.message, true);
      }
    };
    if (statusSel)
      statusSel.addEventListener("change", () => saveTrack({ status: statusSel.value }));
    if (deadlineInp)
      deadlineInp.addEventListener("change", () => saveTrack({ deadline: deadlineInp.value }));
  }

  // ---- account ------------------------------------------------------------
  // Where to send the user after auth + which CTA brought them here (funnel
  // attribution). Captured from the URL when the account page renders.
  let authCtx = { next: "", src: "" };

  function renderAccount(initialMode) {
    setActiveNav("account");
    setTitle("Account — Universo");
    if (state.user) return renderAccountLoggedIn();
    const params = new URLSearchParams(location.search);
    const next = params.get("next") || "";
    authCtx = {
      next: next.startsWith("/") ? next : "",
      src: params.get("src") || "",
    };
    renderAuthForms(initialMode === "register" ? "register" : "login");
  }

  function renderAccountLoggedIn() {
    const u = state.user;
    const savedCount = state.savedIds.size;
    view.innerHTML = `
      <div class="section-head"><h2>Your account</h2></div>
      <div class="card">
        <div class="account-head">
          <div class="avatar">${esc(initials(u.full_name))}</div>
          <div><h2 style="margin:0;font-size:1.2rem">${esc(u.full_name)}</h2>
            <div class="muted">${esc(u.email)} <button class="link-btn" id="change-email-toggle" style="font-size:.85em">Change</button></div>
          </div>
        </div>
        <form id="change-email-form" hidden style="margin-top:10px">
          <div id="change-email-error" class="form-error" hidden></div>
          <div class="form-group"><label style="font-size:.85rem">New email</label><input type="email" name="new_email" required autocomplete="email" /></div>
          <div class="form-group"><label style="font-size:.85rem">Current password</label><input type="password" name="password" required autocomplete="current-password" /></div>
          <div style="display:flex;gap:10px">
            <button class="btn btn--primary btn--sm" type="submit" id="change-email-submit" style="flex:1">Update email</button>
            <button class="btn btn--ghost btn--sm" type="button" id="change-email-cancel" style="flex:1">Cancel</button>
          </div>
        </form>
        ${
          u.email_verification_required && !u.email_verified
            ? `
        <div class="auth-gate-note" style="margin-top:14px">
          ${icon("alert", 16)}
          <span>Please verify your email — check your inbox for the link, or <button class="link-btn" id="resend-verification" style="font:inherit">resend it</button>.</span>
        </div>`
            : ""
        }
        <div class="section-head" style="margin:14px 2px 8px"><h3 style="font-size:.95rem;margin:0">Matching profile</h3><button class="link-btn" id="edit-profile">Edit</button></div>
        ${
          u.profile_completed
            ? `
        <div class="profile-facts">
          <div class="info-item"><div class="k">Fields of interest</div><div class="v">${(u.fields_of_interest || []).map(esc).join(", ") || "—"}</div></div>
          <div class="info-item"><div class="k">Target degree</div><div class="v">${esc(u.degree_level || "—")}</div></div>
          <div class="info-item"><div class="k">Budget (max €/yr)</div><div class="v">${u.budget_max_eur_year != null ? "€" + nfmt(u.budget_max_eur_year) : "—"}</div></div>
          <div class="info-item"><div class="k">Study languages</div><div class="v">${(u.preferred_languages || []).map(esc).join(", ") || "—"}</div></div>
          <div class="info-item"><div class="k">City preference</div><div class="v">${esc((MATCH.CITY.find((c) => c[0] === u.city_preference) || [, "—"])[1])}</div></div>
          <div class="info-item"><div class="k">Countries</div><div class="v">${(u.country_preference || []).map(esc).join(", ") || "No preference"}</div></div>
        </div>`
            : `
        <div class="fit-card" style="margin-top:0">
          <p style="margin:0">Set your profile to switch on personalized matching — ranked results and a "why this fits" line on every university.</p>
          <button class="btn btn--primary btn--sm" id="start-onboarding" style="margin-top:10px">Set up matching (30 sec)</button>
        </div>`
        }
        <div style="margin-top:18px;display:flex;gap:10px">
          <a class="btn btn--ghost" href="/saved" style="flex:1">View shortlist (${savedCount})</a>
          <button class="btn btn--primary" id="logout" style="flex:1">Log out</button>
        </div>
        <hr class="divider" />
        <h3 style="font-size:.95rem;margin:0 0 8px">Appearance</h3>
        <div class="theme-seg" role="radiogroup" aria-label="Colour theme">
          <button class="theme-seg__opt" data-theme-set="light" type="button" role="radio">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
            Light
          </button>
          <button class="theme-seg__opt" data-theme-set="dark" type="button" role="radio">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.2 6.2 0 0 0 10.5 10.5z"/></svg>
            Dark
          </button>
          <button class="theme-seg__opt" data-theme-set="system" type="button" role="radio">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>
            System
          </button>
        </div>
        <hr class="divider" />
        <h3 style="font-size:.95rem;margin:0 0 8px">Email notifications</h3>
        ${
          u.email_verification_required
            ? ""
            : `<p class="muted" style="margin:0 0 10px;font-size:.85rem">Email delivery isn't switched on yet — your choices are saved and apply the moment it goes live.</p>`
        }
        <div class="notif-prefs">
          ${NOTIF_LABELS.map(
            ([k, label, desc]) => `
          <label class="notif-row">
            <input type="checkbox" data-notif="${k}"${(u.notifications || {})[k] ? " checked" : ""} />
            <span class="notif-row__body"><strong>${esc(label)}</strong><span class="muted">${esc(desc)}</span></span>
          </label>`,
          ).join("")}
        </div>
        <hr class="divider" />
        <h3 style="font-size:.95rem;margin:0 0 8px">Security</h3>
        <p class="muted" style="margin:0 0 10px;font-size:.85rem">Signed in somewhere you don't recognize, or lost a device? End every other session — you'll need to log back in here too.</p>
        <button class="btn btn--ghost btn--sm" id="logout-everywhere" style="width:100%">Log out of all devices</button>
        <hr class="divider" />
        <h3 style="font-size:.95rem;margin:0 0 8px">Your data (GDPR)</h3>
        <p class="muted" style="margin:0 0 10px;font-size:.85rem">Download everything we store about you, or delete your account permanently.</p>
        <div style="display:flex;gap:10px">
          <button class="btn btn--ghost btn--sm" id="export-data" style="flex:1">Export my data</button>
          <button class="btn btn--sm btn--danger" id="delete-account" style="flex:1">Delete account</button>
        </div>
      </div>`;

    const changeEmailForm = document.getElementById("change-email-form");
    document
      .getElementById("change-email-toggle")
      .addEventListener("click", () => {
        changeEmailForm.hidden = !changeEmailForm.hidden;
      });
    document
      .getElementById("change-email-cancel")
      .addEventListener("click", () => {
        changeEmailForm.hidden = true;
        changeEmailForm.reset();
        document.getElementById("change-email-error").hidden = true;
      });
    changeEmailForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("change-email-error");
      errBox.hidden = true;
      const fd = new FormData(changeEmailForm);
      const btn = document.getElementById("change-email-submit");
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span>';
      try {
        const { student } = await API.changeEmail(
          fd.get("new_email"),
          fd.get("password"),
        );
        state.user = student;
        toast(
          student.email_verification_required
            ? "Email updated — check your inbox to verify it"
            : "Email updated",
        );
        renderAccountLoggedIn();
      } catch (err) {
        errBox.textContent = err.message;
        errBox.hidden = false;
        btn.disabled = false;
        btn.textContent = "Update email";
      }
    });

    view.querySelectorAll("[data-notif]").forEach((cb) => {
      cb.addEventListener("change", async () => {
        try {
          const { notifications } = await API.updateNotifications({
            [cb.dataset.notif]: cb.checked,
          });
          if (state.user) state.user.notifications = notifications;
          toast("Preferences saved");
        } catch (e) {
          cb.checked = !cb.checked; // revert on failure
          toast(e.message, true);
        }
      });
    });

    // Appearance — reflect the saved choice, apply instantly on click.
    const syncThemeSeg = () => {
      const cur = Theme.pref();
      view.querySelectorAll("[data-theme-set]").forEach((b) => {
        const on = b.dataset.themeSet === cur;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
    };
    syncThemeSeg();
    view.querySelectorAll("[data-theme-set]").forEach((b) => {
      b.addEventListener("click", () => {
        Theme.set(b.dataset.themeSet);
        syncThemeSeg();
      });
    });

    const resendBtn = document.getElementById("resend-verification");
    if (resendBtn)
      resendBtn.addEventListener("click", async () => {
        resendBtn.disabled = true;
        try {
          await API.resendVerification();
          toast("Verification email sent");
        } catch (e) {
          toast(e.message, true);
        } finally {
          resendBtn.disabled = false;
        }
      });
    document.getElementById("logout").addEventListener("click", async () => {
      try {
        await API.logout();
      } catch {
        /* ignore */
      }
      state.user = null;
      state.savedIds = new Set();
      toast("Logged out");
      go("/discover");
    });
    document
      .getElementById("logout-everywhere")
      .addEventListener("click", async () => {
        if (
          !confirm(
            "End every other session? You'll be logged out here too and need to log back in.",
          )
        )
          return;
        try {
          await API.logoutEverywhere();
          state.user = null;
          state.savedIds = new Set();
          toast("Logged out everywhere");
          go("/discover");
        } catch (e) {
          toast(e.message, true);
        }
      });
    document
      .getElementById("export-data")
      .addEventListener("click", async () => {
        try {
          const data = await API.exportData();
          const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: "application/json",
          });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "universo-my-data.json";
          a.click();
          URL.revokeObjectURL(a.href);
          toast("Data exported");
        } catch (e) {
          toast(e.message, true);
        }
      });
    document
      .getElementById("delete-account")
      .addEventListener("click", async () => {
        if (
          !confirm(
            "Permanently delete your account and saved list? This cannot be undone.",
          )
        )
          return;
        try {
          await API.deleteAccount();
          state.user = null;
          state.savedIds = new Set();
          toast("Account deleted");
          location.href = "/";
        } catch (e) {
          toast(e.message, true);
        }
      });
    const startBtn = document.getElementById("start-onboarding");
    if (startBtn) startBtn.addEventListener("click", () => go("/onboarding"));
    document
      .getElementById("edit-profile")
      .addEventListener("click", () => go("/onboarding"));
  }

  // ---- matching profile: control builders ---------------------------------
  // A toggle-chip multi-select backed by the module-level `draft`. Clicks are
  // handled by one delegated listener that mutates draft and re-renders.
  function chips(key, options, opts) {
    const max = opts && opts.max;
    const sel = draft[key];
    return `<div class="chip-select" data-chipset="${key}">${options
      .map((o) => {
        const [val, label] = Array.isArray(o) ? o : [o, o];
        const on = Array.isArray(sel) ? sel.includes(val) : sel === val;
        return `<button type="button" class="pick ${on ? "is-on" : ""}" data-chip="${key}" data-val="${esc(val)}"${max ? ` data-max="${max}"` : ""}>${esc(label)}</button>`;
      })
      .join("")}</div>`;
  }

  function onDraftClick(e) {
    const chip = e.target.closest("[data-chip]");
    if (!chip) return;
    const key = chip.dataset.chip;
    const val = chip.dataset.val;
    const cur = draft[key];
    if (Array.isArray(cur)) {
      const i = cur.indexOf(val);
      if (i >= 0) cur.splice(i, 1);
      else {
        const max = Number(chip.dataset.max || 0);
        if (!max || cur.length < max) cur.push(val);
        else toast(`Pick up to ${max}`, true);
      }
    } else {
      draft[key] = cur === val ? "" : val; // single-select toggle
    }
    render(); // cheap re-render of the current onboarding step / editor
  }

  // ---- onboarding wizard (also the /account editor) -----------------------
  const ONBOARD_STEPS = [
    {
      key: "fields",
      title: "What do you want to study?",
      sub: "Pick up to 3 — this ranks every university for you instead of A–Z.",
    },
    {
      key: "degree",
      title: "Level & budget",
      sub: "Your budget powers the funding-gap on each application and the cost comparisons.",
    },
    {
      key: "langs",
      title: "Which languages can you study in?",
      sub: "So results only show programs you could actually take a degree in.",
    },
    {
      key: "place",
      title: "Where would you like to be?",
      sub: "Sharpens your matches and the scholarships suggested for those countries. All optional.",
    },
  ];

  async function renderOnboarding() {
    if (!state.user) {
      navigate("/account?mode=register&next=%2Fonboarding", true);
      return;
    }
    // Onboarding is a focused wizard, not one of the four tabs — highlighting
    // Account claimed the user was somewhere they weren't. No tab is the honest
    // answer here; setActiveNav(null) matches nothing and clears them all.
    setActiveNav(null);
    setTitle("Set up matching — Universo");
    // The country step needs the facet list — load it once, then re-render.
    if (!state.filterMeta) {
      try {
        state.filterMeta = await API.filters();
        render();
        return;
      } catch {
        state.filterMeta = { countries: [] };
      }
    }
    if (!draft) {
      const u = state.user;
      // A brand-new account arriving from the anonymous quick-match already told
      // us field/country/budget — carry those in so onboarding continues the
      // conversation instead of asking the same three questions again. Only used
      // to seed empty fields; a returning user's saved profile always wins.
      const qm = readQuickMatch();
      const seedFields =
        (u.fields_of_interest || []).length === 0 && qm && qm.field
          ? [qm.field]
          : [...(u.fields_of_interest || [])];
      const seedCountry =
        (u.country_preference || []).length === 0 && qm && qm.country
          ? [qm.country]
          : [...(u.country_preference || [])];
      const seedBudget =
        u.budget_max_eur_year != null
          ? String(u.budget_max_eur_year)
          : qm && qm.budget
            ? String(qm.budget)
            : "";
      draft = {
        fields_of_interest: seedFields,
        budget_max_eur_year: seedBudget,
        preferred_languages: [...(u.preferred_languages || [])],
        degree_level: u.degree_level || "",
        city_preference: u.city_preference || "",
        country_preference: seedCountry,
        home_country: u.home_country || u.country_of_origin || "",
      };
      draft._step = 0;
    }
    const step = ONBOARD_STEPS[draft._step];
    const countries = (state.filterMeta && state.filterMeta.countries) || [];

    let body = "";
    if (step.key === "fields") {
      body = chips("fields_of_interest", MATCH.FIELDS, { max: 3 });
    } else if (step.key === "degree") {
      body = `<label class="onb-label">Target degree</label>${chips("degree_level", MATCH.DEGREES)}
        <label class="onb-label" style="margin-top:16px">Max tuition you can afford (€ / year)</label>
        <input id="onb-budget" type="number" min="0" step="500" inputmode="numeric" placeholder="e.g. 6000" value="${esc(draft.budget_max_eur_year)}" class="onb-input" />`;
    } else if (step.key === "langs") {
      body = chips("preferred_languages", MATCH.LANGUAGES, { max: 6 });
    } else {
      body = `<label class="onb-label">City size</label>${chips("city_preference", MATCH.CITY)}
        <label class="onb-label" style="margin-top:16px">Countries (optional — pick any)</label>${chips("country_preference", countries)}
        <label class="onb-label" style="margin-top:16px">Home country (for language/visa context only)</label>
        <input id="onb-home" type="text" placeholder="Your home country" value="${esc(draft.home_country)}" class="onb-input" />`;
    }

    const last = draft._step === ONBOARD_STEPS.length - 1;
    view.innerHTML = `
      <div class="onb">
        <div class="onb-progress">${ONBOARD_STEPS.map((_, i) => `<span class="${i <= draft._step ? "on" : ""}"></span>`).join("")}</div>
        <p class="muted" style="margin:0 0 2px">Step ${draft._step + 1} of ${ONBOARD_STEPS.length}</p>
        <h2 style="margin:0 0 4px">${esc(step.title)}</h2>
        <p class="muted" style="margin:0 0 16px">${esc(step.sub)}</p>
        ${body}
        <div class="onb-nav">
          ${draft._step > 0 ? '<button class="btn btn--ghost" id="onb-back">Back</button>' : '<a class="btn btn--ghost" href="/discover">Skip for now</a>'}
          <button class="btn btn--primary" id="onb-next">${last ? "Save & see matches" : "Next"}</button>
        </div>
      </div>`;

    const budgetEl = document.getElementById("onb-budget");
    if (budgetEl)
      budgetEl.addEventListener("input", (e) => {
        draft.budget_max_eur_year = e.target.value;
      });
    const homeEl = document.getElementById("onb-home");
    if (homeEl)
      homeEl.addEventListener("input", (e) => {
        draft.home_country = e.target.value;
      });
    const backBtn = document.getElementById("onb-back");
    if (backBtn)
      backBtn.addEventListener("click", () => {
        draft._step--;
        render();
      });
    document.getElementById("onb-next").addEventListener("click", async () => {
      if (!last) {
        draft._step++;
        render();
        return;
      }
      const btn = document.getElementById("onb-next");
      btn.disabled = true;
      btn.textContent = "Saving…";
      try {
        const payload = {
          fields_of_interest: draft.fields_of_interest,
          budget_max_eur_year:
            draft.budget_max_eur_year === ""
              ? null
              : Number(draft.budget_max_eur_year),
          preferred_languages: draft.preferred_languages,
          degree_level: draft.degree_level,
          city_preference: draft.city_preference,
          country_preference: draft.country_preference,
          home_country: draft.home_country,
        };
        const { student } = await API.updateProfile(payload);
        state.user = student;
        draft = null;
        toast("Matching is on — results are now ranked for you");
        go("/discover");
      } catch (e) {
        toast(e.message, true);
        btn.disabled = false;
        btn.textContent = "Save & see matches";
      }
    });
  }

  function renderAuthForms(mode) {
    setActiveNav("account");
    const isLogin = mode === "login";
    // The gate message explains WHY the visitor landed here instead of the
    // page they clicked toward — a silent bounce reads as a broken link.
    const gateNote =
      authCtx.src === "gate"
        ? `<div class="auth-gate-note">${icon("lock", 16)} <span>Universo is free — create an account (or log in) to start exploring universities.</span></div>`
        : "";
    view.innerHTML = `
      <div class="auth-card">
        <div class="auth-card__brand">
          <span class="brand__mark" aria-hidden="true">${brandMark()}</span>
          <div>
            <div class="auth-card__name">Universo</div>
            <div class="auth-card__tag">Same Start. Equal Chance.</div>
          </div>
        </div>
        <div class="card auth-card__body">
          ${gateNote}
          <div class="tabs"><button class="${isLogin ? "is-active" : ""}" data-mode="login">Log in</button><button class="${!isLogin ? "is-active" : ""}" data-mode="register">Sign up</button></div>
          <div id="auth-error" class="form-error" hidden></div>
          ${isLogin ? loginForm() : registerForm()}
        </div>
      </div>`;
    view
      .querySelectorAll("[data-mode]")
      .forEach((b) =>
        b.addEventListener("click", () => renderAuthForms(b.dataset.mode)),
      );
    if (isLogin) wireLogin();
    else wireRegister();
    wirePwToggles(view);
  }

  // A password input with a Show/Hide toggle. `extra` carries attrs like minlength.
  function pwField(label, name, autocomplete, extra) {
    return `<div class="form-group"><label>${label}</label>
        <div class="pw-wrap"><input type="password" name="${name}" required autocomplete="${autocomplete}"${extra || ""} /><button type="button" class="pw-toggle" aria-label="Show password" aria-pressed="false">Show</button></div></div>`;
  }
  function wirePwToggles(root) {
    (root || document).querySelectorAll(".pw-toggle").forEach((btn) => {
      if (btn.dataset.wired) return;
      btn.dataset.wired = "1";
      btn.addEventListener("click", () => {
        const input = btn.parentElement.querySelector("input");
        const reveal = input.type === "password";
        input.type = reveal ? "text" : "password";
        btn.textContent = reveal ? "Hide" : "Show";
        btn.setAttribute("aria-pressed", reveal ? "true" : "false");
        btn.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
      });
    });
  }

  function loginForm() {
    return `<h2>Welcome back</h2><p class="muted" style="margin-top:0">Log in to pick up your shortlist where you left off.</p>
      <form id="login-form">
        <div class="form-group"><label>Email</label><input type="email" name="email" required autocomplete="email" /></div>
        ${pwField("Password", "password", "current-password")}
        <button class="btn btn--primary btn--block" type="submit" id="login-submit">Log in</button>
        <p class="auth-fineprint"><a href="/forgot-password">Forgot your password?</a></p>
      </form>`;
  }

  function registerForm() {
    return `<h2>Create your free account</h2><p class="muted" style="margin-top:0">300 verified EU profiles plus 4,000 more European institutions — save a shortlist and get matches for your profile.</p>
      <form id="register-form">
        <div class="form-group"><label>Full name *</label><input type="text" name="full_name" required autocomplete="name" /></div>
        <div class="form-group"><label>Email *</label><input type="email" name="email" required autocomplete="email" /></div>
        ${pwField('Password * <span class="muted">(min 8 characters)</span>', "password", "new-password", ' minlength="8"')}
        <div class="form-group"><label>Country of origin</label><input type="text" name="country_of_origin" placeholder="Your country" /></div>
        <div class="form-group"><label>Field of interest</label><input type="text" name="field_of_interest" placeholder="e.g. Computer Science" /></div>
        <div class="form-group"><label>Target degree level</label><select name="target_degree_level"><option value="">Select…</option><option>Bachelor</option><option>Master</option><option>PhD</option></select></div>
        <div class="form-group"><label class="consent"><input type="checkbox" name="consent" /><span>I have read and accept the <a href="/privacy">privacy policy</a> and <a href="/terms">terms of service</a>, and consent to Universo storing my account data. *</span></label></div>
        <div class="form-group"><label class="consent"><input type="checkbox" name="updates_optin" /><span>Email me when new universities and scholarships are added. <span class="muted">(optional, unsubscribe any time)</span></span></label></div>
        <button class="btn btn--primary btn--block" type="submit" id="register-submit">Create account</button>
        <p class="muted auth-fineprint">Free for students, always. We never sell your data.</p>
      </form>`;
  }

  function showAuthError(msg) {
    const box = document.getElementById("auth-error");
    box.textContent = msg;
    box.hidden = !msg;
  }

  async function afterAuth(data, isNew) {
    state.user = data.student;
    state.savedIds = new Set(data.student.saved_universities || []);
    verifyBannerDismissed = false; // re-show the verify reminder for this fresh session
    toast(`Welcome, ${data.student.full_name.split(" ")[0]}!`);
    // A brand-new account with no matching profile yet goes through onboarding
    // once (unless they were mid-flow toward a specific page). Everyone else
    // lands where they were headed.
    const next =
      authCtx.next ||
      (isNew && !data.student.profile_completed ? "/onboarding" : "/discover");
    go(next);
    authCtx = { next: "", src: "" };
  }

  function wireLogin() {
    const form = document.getElementById("login-form");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      showAuthError("");
      const btn = document.getElementById("login-submit");
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span>';
      const fd = new FormData(form);
      try {
        await afterAuth(
          await API.login({
            email: fd.get("email"),
            password: fd.get("password"),
          }),
        );
      } catch (err) {
        showAuthError(err.message);
        btn.disabled = false;
        btn.textContent = "Log in";
      }
    });
  }

  function wireRegister() {
    const form = document.getElementById("register-form");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      showAuthError("");
      const fd = new FormData(form);
      if (!fd.get("consent")) {
        showAuthError("Please accept the privacy policy to continue.");
        return;
      }
      const btn = document.getElementById("register-submit");
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span>';
      try {
        await afterAuth(
          await API.register({
            full_name: fd.get("full_name"),
            email: fd.get("email"),
            password: fd.get("password"),
            country_of_origin: fd.get("country_of_origin"),
            field_of_interest: fd.get("field_of_interest"),
            target_degree_level: fd.get("target_degree_level"),
            consent: fd.get("consent") === "on",
            updates_optin: fd.get("updates_optin") === "on",
            src: authCtx.src || undefined,
          }),
          true,
        );
      } catch (err) {
        showAuthError(err.message);
        btn.disabled = false;
        btn.textContent = "Create account";
      }
    });
  }

  function renderNotFound() {
    setTitle("Page not found — Universo");
    view.innerHTML = emptyState({
      iconName: "alert",
      title: "Page not found",
      sub: "That page doesn't exist or may have moved.",
      ctaHref: state.user ? "/journey" : "/discover",
      ctaLabel: state.user ? "Go to your plan" : "Explore universities",
    });
  }

  function renderPrivacy() {
    setActiveNav("account");
    setTitle("Privacy — Universo");
    view.innerHTML = `
      <a class="back-link" href="/account">← Back</a>
      <div class="card" style="max-width:680px">
        <h2>Privacy policy</h2>
        <p class="muted" style="font-size:.85rem">Last updated: 29 September 2026 · Data controller: Universo, operated by its founders from Finland · Contact: <a href="mailto:join.universo@gmail.com">join.universo@gmail.com</a></p>
        <p><strong>What we store.</strong> The account details you provide — your name, email, country of origin, and your study preferences (fields of interest, budget, preferred languages, and location or degree-level preferences) — plus what you build inside Universo: the universities you save, the applications you create and their status, deadlines and notes, the documents you mark as ready (and any expiry dates you add), and the scholarships you choose to track. Universo does not host uploaded files — documents are self-tracked only. Your password is stored only as a secure bcrypt hash.</p>
        <p><strong>Why we use it (lawful basis).</strong> We process your account data to provide the service you signed up for, on the basis of your consent given at registration and to perform the service. We do not use it for advertising.</p>
        <p><strong>How we measure usage.</strong> We record anonymous, non-identifying behavioral events — page views, searches, filters used, saves, and Apply-Now clicks — to understand how the site is used and improve it. These are tied to a random anonymous browser id, never to your name or email, and we do not send your details to any university. An internal, password-protected admin dashboard uses this data in aggregate; we do not sell it or share it for marketing.</p>
        <p><strong>Cookies.</strong> We use only essential cookies: one for your login session and one random anonymous id for the usage measurement above. We use no third-party advertising or tracking cookies, so Universo shows no cookie-consent banner.</p>
        <p><strong>Who else is involved.</strong> Hosting is provided by our infrastructure provider (Render); transactional emails, once enabled, are sent through an email provider (Resend); university logos and photos are fetched from public sources (e.g. Wikipedia). We share your personal account data with none of them beyond what is technically required to run the service, and we never sell it.</p>
        <p><strong>Retention.</strong> We keep your account data for as long as your account exists. When you delete your account, it is removed along with the anonymous behavioral history linked to it. Aggregated, non-identifying usage statistics may be kept to understand overall trends.</p>
        <p><strong>Your rights.</strong> You can <strong>export</strong> your account data, or <strong>permanently delete</strong> your account at any time from the Account page — deleting also erases the anonymous behavioral history linked to it. You may also ask us to correct your data or object to processing. For any privacy request, email <a href="mailto:join.universo@gmail.com">join.universo@gmail.com</a>. If you are in the EU/EEA and believe your data is mishandled, you have the right to complain to your local data protection authority (in Finland, the Office of the Data Protection Ombudsman, tietosuoja.fi).</p>
      </div>`;
  }

  function renderTerms() {
    setActiveNav("account");
    setTitle("Terms — Universo");
    view.innerHTML = `
      <a class="back-link" href="/account">← Back</a>
      <div class="card" style="max-width:680px">
        <h2>Terms of service</h2>
        <p class="muted" style="font-size:.85rem">Last updated: 29 September 2026</p>
        <p><strong>What Universo is.</strong> Universo helps international students discover, compare and plan university choices in Europe. It is a planning and information tool — it is not a university, an agent, or an application service, and it does not submit applications on your behalf.</p>
        <p><strong>Accuracy — please verify.</strong> University information is gathered from public sources and, for many fields (such as tuition, living costs and deadlines), shown as estimates that are clearly labelled as such. Always confirm the details on the university's official website before you rely on them. We do not guarantee that any information is complete, current or error-free.</p>
        <p><strong>Your account.</strong> Keep your login details secure and give accurate information. You are responsible for activity on your account. Universo is free for students.</p>
        <p><strong>Acceptable use.</strong> Do not misuse the service — no attempts to break security, scrape at scale, disrupt the service, or use it unlawfully. We may suspend accounts that do.</p>
        <p><strong>Your content.</strong> The notes, lists and plans you create belong to you. Universo does not accept uploaded files.</p>
        <p><strong>Availability.</strong> The service is provided "as is" and may change or be unavailable at times, especially while it is still in development.</p>
        <p><strong>Liability.</strong> Universo is provided "as is" and "as available". To the maximum extent permitted by law, we are not responsible for indirect or consequential losses, or for decisions you make based on information in the service — always confirm details on the university's official website. Nothing here limits any liability that cannot be limited by law.</p>
        <p><strong>Governing law.</strong> These terms are governed by the laws of Finland, and any disputes fall under the jurisdiction of the Finnish courts.</p>
        <p><strong>Changes.</strong> We may update these terms; significant changes will be reflected by the "last updated" date above.</p>
        <p><strong>Contact.</strong> <a href="mailto:join.universo@gmail.com">join.universo@gmail.com</a></p>
      </div>`;
  }

  // =========================================================================
  // Email verification + password reset
  // =========================================================================

  // Finished-action screen for tabs opened from an email link (verify / reset).
  // Tries to close the tab — but browsers only allow a script to close a tab it
  // opened itself, so an email-opened tab won't close; the visible "you can close
  // this tab" message + continue button cover that case so it's never a dead end.
  function renderDoneCanClose({ title, sub, ctaHref, ctaLabel }) {
    view.innerHTML = `
      <div class="auth-card">
        <div class="card auth-card__body" style="text-align:center">
          <span aria-hidden="true">${icon("check", 28)}</span>
          <h2>${esc(title)}</h2>
          <p class="muted">${esc(sub)}</p>
          <p class="muted" style="font-size:.85rem">You can close this tab.</p>
          <a class="btn btn--primary btn--block" href="${ctaHref}" data-link>${esc(ctaLabel)}</a>
        </div>
      </div>`;
    setTimeout(() => {
      try {
        window.close();
      } catch (e) {
        /* email-opened tabs can't be closed by script — the message covers it */
      }
    }, 500);
  }

  async function renderVerifyEmail() {
    setActiveNav("account");
    setTitle("Verify email — Universo");
    const token = new URLSearchParams(location.search).get("token") || "";
    if (!token) {
      view.innerHTML = emptyState({
        iconName: "alert",
        title: "Missing verification link",
        sub: "This link looks incomplete. Open the link from your email again, or request a new one from your account.",
        ctaHref: "/account",
        ctaLabel: "Go to account",
      });
      return;
    }
    view.innerHTML = `<div class="empty-card"><div class="empty-card__icon">${icon("spark")}</div><h3>Verifying your email…</h3></div>`;
    try {
      await API.verifyEmail(token);
      if (state.user) state.user.email_verified = true;
      toast("Email verified");
      renderDoneCanClose({
        title: "You're verified 🎉",
        sub: "Your Universo account is fully active.",
        ctaHref: state.user ? "/journey" : "/account?mode=login",
        ctaLabel: state.user ? "Continue to Universo" : "Log in",
      });
    } catch (e) {
      view.innerHTML = emptyState({
        iconName: "alert",
        title: "This link is invalid or has expired",
        sub: e.message,
        ctaHref: "/account",
        ctaLabel: "Go to account",
      });
    }
  }

  function renderForgotPassword() {
    setActiveNav("account");
    setTitle("Reset your password — Universo");
    view.innerHTML = `
      <div class="auth-card">
        <div class="card auth-card__body">
          <h2>Reset your password</h2>
          <p class="muted" style="margin-top:0">Enter your account email — we'll send a reset link if it matches an account.</p>
          <div id="auth-error" class="form-error" hidden></div>
          <div id="forgot-success" class="form-success" hidden>Check your email for a reset link. It expires in 1 hour.</div>
          <div id="forgot-unavailable" class="form-success" hidden>Email-based password reset isn't available yet. Email <a href="mailto:join.universo@gmail.com">join.universo@gmail.com</a> from your account address and we'll reset it for you.</div>
          <form id="forgot-form">
            <div class="form-group"><label>Email</label><input type="email" name="email" required autocomplete="email" /></div>
            <button class="btn btn--primary btn--block" type="submit" id="forgot-submit">Send reset link</button>
          </form>
          <p class="auth-fineprint"><a href="/account?mode=login">Back to log in</a></p>
        </div>
      </div>`;
    const form = document.getElementById("forgot-form");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      showAuthError("");
      const btn = document.getElementById("forgot-submit");
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span>';
      const fd = new FormData(form);
      try {
        const r = await API.forgotPassword(fd.get("email"));
        form.hidden = true;
        // Don't promise an email that can't be delivered — when email delivery
        // is dormant the server says so, and we point at a real recovery route
        // instead of a mailbox that will stay empty.
        const which =
          r && r.delivery === "unavailable"
            ? "forgot-unavailable"
            : "forgot-success";
        document.getElementById(which).hidden = false;
      } catch (err) {
        showAuthError(err.message);
        btn.disabled = false;
        btn.textContent = "Send reset link";
      }
    });
  }

  function renderResetPassword() {
    setActiveNav("account");
    setTitle("Choose a new password — Universo");
    const token = new URLSearchParams(location.search).get("token") || "";
    if (!token) {
      view.innerHTML = emptyState({
        iconName: "alert",
        title: "Missing reset link",
        sub: "Open the link from your email again, or request a new one.",
        ctaHref: "/forgot-password",
        ctaLabel: "Request a new link",
      });
      return;
    }
    view.innerHTML = `
      <div class="auth-card">
        <div class="card auth-card__body">
          <h2>Choose a new password</h2>
          <div id="auth-error" class="form-error" hidden></div>
          <form id="reset-form">
            ${pwField('New password <span class="muted">(min 8 characters)</span>', "password", "new-password", ' minlength="8"')}
            <button class="btn btn--primary btn--block" type="submit" id="reset-submit">Set new password</button>
          </form>
        </div>
      </div>`;
    wirePwToggles(view);
    document
      .getElementById("reset-form")
      .addEventListener("submit", async (e) => {
        e.preventDefault();
        showAuthError("");
        const form = e.target;
        const btn = document.getElementById("reset-submit");
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner"></span>';
        const fd = new FormData(form);
        try {
          await API.resetPassword(token, fd.get("password"));
          // The server clears the session on reset — every device (including
          // this one) needs to log in fresh with the new password.
          state.user = null;
          state.savedIds = new Set();
          toast("Password updated");
          renderDoneCanClose({
            title: "Password updated",
            sub: "Log in with your new password.",
            ctaHref: "/account?mode=login",
            ctaLabel: "Log in",
          });
        } catch (err) {
          showAuthError(err.message);
          btn.disabled = false;
          btn.textContent = "Set new password";
        }
      });
  }

  // =========================================================================
  // Router + error boundary
  // =========================================================================
  // Back/forward returns the student to the exact offset they left, so a long
  // filtered list doesn't have to be re-found after every profile view.
  //
  // The browser's own scrollRestoration can't do this here. It fires as the
  // history entry activates, when this page is still six skeletons (~4000px)
  // and the fetched list (~26000px) hasn't arrived — so the offset is clamped
  // to whatever fits, which is usually the top. Manual control plus restoring
  // once the results are actually painted is the only ordering that works;
  // renderDiscover awaits loadResults precisely so that promise means "painted".
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  const scrollNow = () =>
    window.scrollY || document.documentElement.scrollTop || 0;

  // The offset is stored on the history entry itself, so it travels with that
  // entry through Back, Forward and reload without a side map to keep in sync.
  function rememberScroll() {
    try {
      history.replaceState(
        { ...(history.state || {}), scrollY: scrollNow() },
        "",
      );
    } catch {
      /* state quota or a sandboxed frame — starting at the top is the floor */
    }
  }

  function applyScroll(y) {
    if (!y) return;
    let frames = 0;
    let cancelled = false;
    const stop = () => {
      cancelled = true;
    };
    const passive = { passive: true };
    // If the student is already scrolling, their input wins — being yanked back
    // to a remembered offset mid-gesture is worse than not restoring. But only
    // VERTICAL wheel counts: a trackpad swipe-back is horizontal wheel, and
    // letting it cancel restoration is exactly how Back lands at the top.
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) stop();
    };
    window.addEventListener("wheel", onWheel, passive);
    window.addEventListener("touchstart", stop, passive);
    window.addEventListener("keydown", stop);
    const release = () => {
      window.removeEventListener("wheel", onWheel, passive);
      window.removeEventListener("touchstart", stop, passive);
      window.removeEventListener("keydown", stop);
    };

    // Card images and late layout can still grow the page after the list is in
    // the DOM, so keep re-applying until the offset sticks — bounded at ~1s.
    const tick = () => {
      if (cancelled) {
        return release();
      }
      const max = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      window.scrollTo(0, Math.min(y, max));
      if (Math.abs(scrollNow() - y) > 2 && frames++ < 40) {
        // setTimeout, not requestAnimationFrame: rAF is throttled to nothing in
        // a background or occluded tab, so a student who opens a profile in a
        // new tab and comes back would never get their position restored.
        setTimeout(tick, 25);
      } else {
        release();
      }
    };
    tick(); // first attempt immediately; retries only if the page is still short
  }

  // A reload keeps history.state, so saving on the way out covers refresh too.
  window.addEventListener("pagehide", rememberScroll);

  // Top-of-page reminder while a logged-in student hasn't verified their email
  // (only when verification is actually enforced — email.ENABLED sets
  // email_verification_required). Lives as a sibling above #view so it survives
  // route re-renders. Dismissible per session; re-shown after a fresh login/signup.
  let verifyBannerDismissed = false;
  function syncVerifyBanner() {
    const u = state.user;
    const need = !!(
      u &&
      u.email_verification_required &&
      !u.email_verified &&
      !verifyBannerDismissed
    );
    let el = document.getElementById("verify-banner");
    if (!need) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement("div");
      el.id = "verify-banner";
      el.className = "verify-banner";
      view.parentNode.insertBefore(el, view);
    }
    el.innerHTML = `<span class="vb-msg">${icon("alert", 16)} Verify your email — we sent a link to <strong>${esc(u.email)}</strong>. Check your inbox and spam.</span> <button type="button" class="vb-resend" id="vb-resend">Resend</button> <button type="button" class="vb-x" id="vb-dismiss" aria-label="Dismiss">×</button>`;
    document.getElementById("vb-resend").onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      b.textContent = "Sending…";
      try {
        await API.resendVerification();
        toast("Verification email sent — check your inbox and spam");
      } catch (err) {
        toast((err && err.message) || "Couldn't resend right now", true);
        b.disabled = false;
        b.textContent = "Resend";
      }
    };
    document.getElementById("vb-dismiss").onclick = () => {
      verifyBannerDismissed = true;
      el.remove();
    };
  }

  // Full-screen wall shown to a logged-in, unverified student on any gated route.
  function renderVerifyRequired() {
    const bn = document.getElementById("verify-banner");
    if (bn) bn.remove();
    setActiveNav("account");
    setTitle("Verify your email — Universo");
    const u = state.user;
    view.innerHTML = `
      <div class="auth-card">
        <div class="card auth-card__body" style="text-align:center">
          <span aria-hidden="true">${icon("alert", 28)}</span>
          <h2>Verify your email to continue</h2>
          <p class="muted">We sent a verification link to <strong>${esc(u.email)}</strong>. Click it to unlock your account — check your Spam folder too.</p>
          <div id="auth-error" class="form-error" hidden></div>
          <button class="btn btn--primary btn--block" id="vr-continue">I've verified — continue</button>
          <button class="btn btn--ghost btn--block" id="vr-resend" style="margin-top:8px">Resend the email</button>
          <p class="auth-fineprint"><button class="link-btn" id="vr-logout" type="button">Log out</button></p>
        </div>
      </div>`;
    document.getElementById("vr-continue").onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      b.textContent = "Checking…";
      try {
        const d = await API.me();
        state.user = d.student || d;
        if (state.user && state.user.email_verified) {
          toast("Email verified — welcome!");
          navigate("/journey", true);
          return;
        }
        showAuthError("Not verified yet — click the link in your email, then tap continue.");
      } catch (err) {
        showAuthError((err && err.message) || "Couldn't check right now.");
      }
      b.disabled = false;
      b.textContent = "I've verified — continue";
    };
    document.getElementById("vr-resend").onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      b.textContent = "Sending…";
      try {
        await API.resendVerification();
        toast("Verification email sent — check inbox and spam");
      } catch (err) {
        toast((err && err.message) || "Couldn't resend right now", true);
      }
      b.disabled = false;
      b.textContent = "Resend the email";
    };
    document.getElementById("vr-logout").onclick = async () => {
      try {
        await API.logout();
      } catch {
        /* ignore */
      }
      state.user = null;
      state.savedIds = new Set();
      navigate("/account?mode=login", true);
    };
  }

  function render() {
    const parts = location.pathname.split("/").filter(Boolean);
    // Only an entry we've navigated away from carries an offset; a freshly
    // pushed one has none and correctly starts at the top.
    const savedY = Number((history.state || {}).scrollY) || 0;
    if (!savedY) window.scrollTo(0, 0);
    view.focus({ preventScroll: true });

    // Server-made related links belong to the page they were served with.
    const more = document.getElementById("ssr-more");
    if (more) more.hidden = location.pathname !== SSR_PATH;

    if (isServerPage(location.pathname)) {
      // Came back here with the back button to a page we weren't loaded on.
      if (location.pathname !== SSR_PATH) return location.reload();
      document.title = SSR_TITLE;
      if (view.innerHTML !== SSR_HTML) view.innerHTML = SSR_HTML;
      render._ranOnce = true;
      setActiveNav("");
      if (savedY) applyScroll(savedY);
      return;
    }

    // "/" is the marketing landing page (served statically). If the SPA is ever
    // asked to render it, send a logged-in student to their plan (their "what
    // next" home) and an anonymous visitor on into Discover.
    if (parts.length === 0) {
      navigate(state.user ? "/journey" : "/discover", true);
      return;
    }

    // Hard verify-gate: a logged-in student whose email isn't verified (only when
    // verification is actually enforced — email.ENABLED) can't reach the app until
    // they verify. The verify-email token page and the legal pages stay reachable.
    if (
      state.user &&
      state.user.email_verification_required &&
      !state.user.email_verified &&
      !["verify-email", "privacy", "terms"].includes(parts[0])
    ) {
      renderVerifyRequired();
      return;
    }

    syncVerifyBanner();

    // Profile views are tracked inside renderProfile (with the university id,
    // once it's confirmed to exist); every other route is a generic pageview.
    // The very first render is skipped for /discover — the server records that
    // pageview itself (so anonymous first visits are counted even without JS),
    // and beaconing here too would double-count it.
    const isProfile = parts[0] === "university" && parts[1];
    const serverCounted = !render._ranOnce && parts[0] === "discover";
    render._ranOnce = true;
    if (!isProfile && !serverCounted) trackPageview(location.pathname);

    let p;
    try {
      if (parts[0] === "discover") p = renderDiscover();
      else if (parts[0] === "scholarships") p = renderScholarships();
      else if (parts[0] === "scholarship" && parts[1])
        p = renderScholarshipDetail(decodeURIComponent(parts[1]));
      else if (parts[0] === "journey") p = renderJourney();
      else if (parts[0] === "saved") p = renderSaved();
      else if (parts[0] === "compare") p = renderCompare();
      else if (parts[0] === "onboarding") p = renderOnboarding();
      else if (parts[0] === "account")
        p = renderAccount(new URLSearchParams(location.search).get("mode"));
      else if (parts[0] === "privacy") p = renderPrivacy();
      else if (parts[0] === "terms") p = renderTerms();
      else if (parts[0] === "verify-email") p = renderVerifyEmail();
      else if (parts[0] === "forgot-password") p = renderForgotPassword();
      else if (parts[0] === "reset-password") p = renderResetPassword();
      else if (isProfile) p = renderProfile(decodeURIComponent(parts[1]));
      else p = renderNotFound();
    } catch (e) {
      return showCrash(e);
    }
    if (savedY) {
      // renderDiscover awaits its results, so this fires once the list is on
      // screen — the only point at which the offset can actually be honoured.
      const painted = p && typeof p.then === "function" ? p : Promise.resolve();
      painted.then(() => applyScroll(savedY)).catch(() => {});
    }
    if (p && p.catch) p.catch(showCrash);
  }

  function showCrash(e) {
    console.error(e);
    view.innerHTML = emptyState({
      iconName: "alert",
      title: "Something went wrong",
      sub: (e && e.message) || "Unexpected error",
      ctaHref: "/discover",
      ctaLabel: "Back to discover",
    });
  }

  // ---- Theme (light / dark / system) --------------------------------------
  // The no-flash <head> script already stamped data-theme for first paint; this
  // owns the live behaviour: persistence, applying a choice, and following the
  // OS when the preference is "system". Only these two functions touch the DOM
  // attribute, so there's one source of truth.
  const Theme = {
    KEY: "universo-theme",
    pref() {
      try {
        return localStorage.getItem(this.KEY) || "system";
      } catch {
        return "system";
      }
    },
    resolved(pref) {
      const p = pref || this.pref();
      if (p === "light" || p === "dark") return p;
      return window.matchMedia &&
        matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    },
    apply(pref, animate) {
      const r = this.resolved(pref);
      const root = document.documentElement;
      if (animate) {
        root.classList.add("theme-anim");
        clearTimeout(this._t);
        this._t = setTimeout(() => root.classList.remove("theme-anim"), 260);
      }
      root.setAttribute("data-theme", r);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", r === "dark" ? "#1a1917" : "#0b1f3a");
    },
    set(pref) {
      try {
        localStorage.setItem(this.KEY, pref);
      } catch {
        /* private mode — theme still applies for this session */
      }
      this.apply(pref, true);
    },
    toggle() {
      // Header button: an explicit light⇄dark flip from whatever is showing.
      this.set(this.resolved() === "dark" ? "light" : "dark");
    },
    _syncBtn() {
      const btn = document.getElementById("theme-toggle");
      if (btn)
        btn.setAttribute(
          "aria-label",
          this.resolved() === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode",
        );
    },
    init() {
      this.apply(this.pref(), false);
      this._syncBtn();
      const btn = document.getElementById("theme-toggle");
      if (btn)
        btn.addEventListener("click", () => {
          this.toggle();
          this._syncBtn();
        });
      if (window.matchMedia) {
        const mq = matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => {
          if (this.pref() === "system") {
            this.apply("system", true);
            this._syncBtn();
          }
        };
        mq.addEventListener
          ? mq.addEventListener("change", onChange)
          : mq.addListener(onChange);
      }
    },
  };

  async function boot() {
    Theme.init();
    // A valid session cookie authenticates us; otherwise we're anonymous.
    try {
      const { student } = await API.me();
      state.user = student;
      state.savedIds = new Set(student.saved_universities || []);
    } catch {
      state.user = null;
    }
    render();
  }

  boot();
})();
