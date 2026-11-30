// Generate the SEO pages from factory-data.json + copy-cache.json.
//
// The 128 `<feature>-for-<audience>.html` pages, the 8 `daily-pulse-vs-*.html` comparison pages
// and the use-cases.html hub all come from this one file, so a fact about the app is written
// once. The original generator was lost and the pages were being patched by hand next to two
// JSON files that had to be "kept in step" with them; they drifted. By 2026-11 the pages said
// "8-group gym plan" (there are 10 groups in a 6-day split), promised a whole day "in one tap",
// and 39 of them carried machine-written copy that claimed things the app has never done
// ("logs without unlocking your phone", "automatically sorts entries into categories").
//
// Rules this file keeps:
//   - What Daylog does comes ONLY from factory-data.json (`does`, `how`, `also`). copy-cache.json
//     holds scene-setting about the reader's day and nothing about the product.
//   - The visible FAQ and the FAQPage JSON-LD are built from the same array, so they cannot differ.
//   - Every Play link carries the install referrer (wiki: distribution.md): utm_source=seo,
//     utm_medium=web, utm_campaign=<slug> for the hero button and <slug>-footer for the last one.
//   - Meta descriptions stay within 160 characters; the tool refuses to write a longer one.
//
//   node tools/gen-seo-pages.mjs           # write the pages
//   node tools/gen-seo-pages.mjs --check   # exit 1 if a page on disk differs from the data

import { readFileSync, writeFileSync, existsSync } from "node:fs";

const data = JSON.parse(readFileSync("factory-data.json", "utf8"));
const cache = JSON.parse(readFileSync("copy-cache.json", "utf8"));
const P = data.product;
const SITE = `https://kishore2494.github.io${P.base_path}/`;
const OG = `${SITE}og-card.png`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const audLc = (a) => a.lc || a.name.toLowerCase();
const ld = (o) => JSON.stringify(o).replace(/<\//g, "<\\/");
const playLink = (campaign) => `${P.play_url}&referrer=${encodeURIComponent(`utm_source=seo&utm_medium=web&utm_campaign=${campaign}`)}`;
const problems = [];

// The sunrise mark, inline: no extra request, and the pages no longer show a red dot that
// stopped being the logo in November.
const LOGO = `<svg viewBox="0 0 512 512" aria-hidden="true"><defs><linearGradient id="lb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1f3e"/><stop offset="1" stop-color="#0c0e21"/></linearGradient><linearGradient id="ls" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd36e"/><stop offset=".55" stop-color="#ff8a4c"/><stop offset="1" stop-color="#ff4f6d"/></linearGradient></defs><rect width="512" height="512" fill="url(#lb)"/><path d="M130 264A126 126 0 0 1 382 264Z" fill="url(#ls)"/><rect x="100" y="288" width="312" height="24" rx="12" fill="#fff4e6"/><rect x="144" y="340" width="224" height="24" rx="12" fill="#fff4e6" opacity=".72"/><rect x="188" y="392" width="136" height="24" rx="12" fill="#fff4e6" opacity=".44"/></svg>`;

// One stylesheet for every generated page (and copied by hand into lifelog-app.html and
// photo-voice-journal.html). Colours are checked for contrast: body and link text is at least
// 4.5:1 on its background in both schemes, and button text is dark ink on the orange (white on
// it measured 2.8:1). Anything you can tap is at least 44px tall.
const CSS = `
  :root{--bg:#0e1116;--card:#161b22;--line:#242c37;--line2:#3d4857;--ink:#e6edf3;--soft:#9aa7b4;--accent:#ff6b4a;--accent-t:#ff6b4a;--accent2:#4ac0ff;--ok:#41d18b;--on-accent:#1b0f0a}
  @media (prefers-color-scheme:light){:root{--bg:#f7f8fa;--card:#fff;--line:#e6e9ee;--line2:#b9c1cc;--ink:#141a21;--soft:#5b6773;--accent:#e8542f;--accent-t:#b8401a;--accent2:#1570ab;--ok:#147a45}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.6}
  .wrap{max-width:760px;margin:0 auto;padding:0 22px 80px}
  .wrap.wide{max-width:820px}
  header{padding:14px 0 6px}
  .brand{display:inline-flex;align-items:center;gap:10px;min-height:44px;font-weight:700;color:var(--ink);text-decoration:none}
  .brand svg{width:28px;height:28px;border-radius:8px;flex:none}
  .hero{padding:34px 0 30px;border-bottom:1px solid var(--line)}
  .eyebrow{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--accent-t);font-weight:600;margin:0 0 12px}
  h1{font-size:clamp(30px,5vw,44px);line-height:1.08;margin:0 0 16px;letter-spacing:-.01em}
  .sub{font-size:19px;color:var(--soft);margin:0 0 26px}
  .cta{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;background:var(--accent);color:var(--on-accent);text-decoration:none;font-weight:700;padding:11px 22px;border-radius:10px;font-size:16px}
  .cta.ghost{background:transparent;color:var(--ink);border:1px solid var(--line2)}
  .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
  .fine{font-size:14px;color:var(--soft);margin:14px 0 0}
  .qa{background:var(--card);border:1px solid var(--line);border-left:3px solid var(--accent2);border-radius:10px;padding:18px 20px;margin:30px 0}
  .qa h2{font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:var(--accent2);margin:0 0 8px}
  .qa p{margin:0}
  section{padding:30px 0;border-bottom:1px solid var(--line)}
  h2.sec{font-size:24px;margin:0 0 16px}
  .lead{color:var(--soft);margin:0 0 6px}
  .feat{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid var(--line)}
  .feat:last-child{border-bottom:none}
  .feat .ic{flex:0 0 34px;height:34px;border-radius:8px;background:var(--card);border:1px solid var(--line);display:flex;align-items:center;justify-content:center}
  .feat b{display:block;margin-bottom:2px}
  .feat p{margin:0;color:var(--soft);font-size:15px}
  .more{display:inline-flex;align-items:center;min-height:44px;margin-top:6px;font-weight:600}
  details{border-bottom:1px solid var(--line)}
  summary{cursor:pointer;font-weight:600;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:52px;padding:8px 0}
  summary::-webkit-details-marker{display:none}
  summary::after{content:'+';flex:none;color:var(--soft);font-weight:400;font-size:22px;line-height:1}
  details[open] summary::after{content:'\\2013'}
  details p{color:var(--soft);margin:0 0 16px}
  .table-scroll{overflow-x:auto;margin:26px 0}
  table{border-collapse:collapse;width:100%;font-size:15px;min-width:520px}
  th,td{text-align:left;padding:12px 14px;border-bottom:1px solid var(--line);vertical-align:top}
  th{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--soft)}
  td.dp{font-weight:600}
  th.dp-col{color:var(--ok)}
  section h2{font-size:22px;margin:0 0 12px}
  section > p{margin:0}
  .final{text-align:center;padding:44px 0 10px}
  .final h2{font-size:26px;margin:0 0 10px}
  .final p{color:var(--soft);margin:0 0 22px}
  .final .row{justify-content:center}
  .related{padding:24px 0 0}
  .related p{color:var(--soft);font-size:13px;text-transform:uppercase;letter-spacing:.06em;margin:14px 0 0}
  .related a{color:var(--accent2);text-decoration:none;font-size:15px;display:inline-flex;align-items:center;min-height:44px;margin:0 18px 0 0}
  .hub h2{font-size:22px;margin:0 0 4px}
  .hub .fd{color:var(--soft);margin:0 0 10px;font-size:15px}
  .hub ul{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0 12px}
  .hub li a{color:var(--accent2);text-decoration:none;font-size:15px;display:flex;align-items:center;min-height:44px}
  .hub li a:hover,.related a:hover{text-decoration:underline}
  footer{color:var(--soft);font-size:14px;padding-top:24px;text-align:center}
  footer a{display:inline-block;padding:12px 4px}
  a{color:var(--accent2)}
`;

const GA = `<script async src="https://www.googletagmanager.com/gtag/js?id=${P.ga_id}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${P.ga_id}');</script>`;

/* There is no iOS app, so on an iPhone or iPad the web app is the button to lead with. Everyone
   else gets Google Play first, in the HTML itself: it used to be swapped in by script on Android
   only, so the Play button was the second one for every other visitor and for every crawler. */
const IOS_SWAP = `<script>if(/iPhone|iPad|iPod/.test(navigator.userAgent)){document.querySelectorAll('.row').forEach(function(r){var p=r.querySelector('a[href*="play.google.com"]'),w=r.querySelector('a.web');if(p&&w){w.classList.remove('ghost');p.classList.add('ghost');r.insertBefore(w,p);}});}</script>`;

function head({ slug, title, desc, lds }) {
  if (desc.length > 160) problems.push(`${slug}: meta description is ${desc.length} characters (limit 160)`);
  if (title.length > 60) problems.push(`${slug}: title is ${title.length} characters (limit 60)`);
  const url = `${SITE}${slug}.html`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-site-verification" content="${P.google_verification}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="x-default" href="${url}">
<link rel="alternate" hreflang="en" href="${url}">
<link rel="icon" href="icons/icon-192.png">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${OG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:site_name" content="${P.name}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${OG}">
${lds.map((o) => `<script type="application/ld+json">${ld(o)}</script>`).join("\n")}
${GA}
<style>${CSS}</style>
</head>`;
}

const faqLd = (faq) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
const appLd = (slug, description, extra = {}) => ({
  "@context": "https://schema.org", "@type": "SoftwareApplication", name: P.name, applicationCategory: P.category, operatingSystem: "Android, Web",
  description, url: `${SITE}${slug}.html`, installUrl: P.play_url, downloadUrl: P.play_url, image: `${SITE}icons/icon-512.png`, isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, ...extra,
});
const faqHtml = (faq) => faq.map(([q, a]) => `    <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n");
const brand = `<header><a class="brand" href="landing.html">${LOGO}${P.name}</a></header>`;
const buttons = (slug, where) => {
  const campaign = where === "hero" ? slug : `${slug}-${where}`;
  return `<div class="row">
      <a class="cta" href="${esc(playLink(campaign))}" onclick="if(window.gtag)gtag('event','play_click',{slug:'${slug}',cta:'${where}'})">Get it on Google Play</a>
      <a class="cta ghost web" href="${P.install_url}" onclick="if(window.gtag)gtag('event','install_click',{slug:'${slug}',cta:'${where}'})">Use it in your browser</a>
    </div>`;
};
const footer = `<footer>${P.name}: ${P.tagline} · <a href="landing.html">Overview</a> · <a href="use-cases.html">All guides</a> · <a href="privacy.html">Privacy</a></footer>`;
const SHARED_FAQ = [
  ["Does it work offline?", "Yes. Daylog works with no connection, and your entries save on your phone. You can export a backup file at any time."],
  ["How much does it cost?", "It is free. Every feature is free and there are no ads. Get it on Google Play, or use it in a browser with nothing to install."],
  ["Is my data private?", "Your data lives on your phone. There is no account and no Daylog server, so the developer never sees your entries."],
  ["Can I use it on an iPhone?", "There is no iOS app. On an iPhone, open the web app in Safari and add it to your home screen."],
];
const ALL_IN_ONE = "Daylog keeps mood, energy, habits, workouts, a journal and tasks on one screen";

// ---------------------------------------------------------------- feature × audience pages
function featurePage(f, a, fi, ai) {
  const slug = `${f.key}-for-${a.key}`;
  const fl = f.name.toLowerCase(), al = audLc(a);
  const c = cache[slug];
  const title = `${f.name} for ${a.name} — ${P.name}`;
  const desc = `A ${fl} for ${al}: ${f.meta}. Free, offline, no account. Android and web.`;
  const hook = cap(a.hook);
  const intro = `${c ? c.scene : hook + "."} Daylog gives you ${f.does}.`;
  const quick = `Daylog is a free, private lifelog for Android and the web. For ${al}, its ${fl} gives you ${f.does}: ${f.proof}. Everything stays on your phone, with no account.`;
  const why = `${c ? c.whyScene : `${a.name} deal with ${a.pain}. A tracker that asks for ten minutes a day will not last.`} ${ALL_IN_ONE}, so the ${fl} is part of a log you already open.`;
  const faq = [[`Is Daylog a good ${fl} for ${al}?`, `It fits if you want something quick and private. ${hook}. Daylog gives you ${f.does}, and it stays on your phone.`], ...SHARED_FAQ];
  // Related links go round the lists in a ring, so every page is linked from four pages about
  // the same feature and four about the same audience. They used to all point at the first
  // five audiences, which left most pages with the hub as their only way in.
  const ring = (arr, i, n) => Array.from({ length: n }, (_, k) => arr[(i + 1 + k) % arr.length]);
  const sameFeature = ring(data.audiences, ai, 4).map((x) => `<a href="${f.key}-for-${x.key}.html">${esc(f.name)} for ${esc(x.name)}</a>`).join("\n    ");
  const sameAudience = ring(data.features, fi, 4).map((x) => `<a href="${x.key}-for-${a.key}.html">${esc(x.name)} for ${esc(a.name)}</a>`).join("\n    ");
  return `${head({ slug, title, desc, lds: [faqLd(faq), appLd(slug, `A ${fl} for ${al}. Daylog is ${P.one_liner}.`, { featureList: f.does, audience: { "@type": "Audience", audienceType: a.name } })] })}
<body>
<div class="wrap">
  ${brand}

  <div class="hero">
    <p class="eyebrow">${esc(f.name)} · for ${esc(a.name)}</p>
    <h1>A ${esc(fl)} for ${esc(al)}</h1>
    <p class="sub">${esc(intro)}</p>
    ${buttons(slug, "hero")}
    <p class="fine">Free. No account, no ads.</p>
  </div>

  <div class="qa">
    <h2>Quick answer</h2>
    <p>${esc(quick)}</p>
  </div>

  <section>
    <h2 class="sec">Why it fits ${esc(al)}</h2>
    <p class="lead">${esc(why)}</p>
    <div class="feat"><span class="ic">✅</span><div><b>${esc(f.name)}</b><p>${esc(cap(f.does))}.</p></div></div>
    <div class="feat"><span class="ic">🔒</span><div><b>Private by default</b><p>Everything saves on your phone. No account, no sign-up, no ads.</p></div></div>
    <div class="feat"><span class="ic">⚡</span><div><b>Quick to log</b><p>Mood and energy take one tap, and so does each habit. A whole day takes about a minute.</p></div></div>
    <div class="feat"><span class="ic">📴</span><div><b>Works offline</b><p>On Android it is an app from Google Play. In a browser you can add it to your home screen. Both work with no connection.</p></div></div>
  </section>

  <section>
    <h2 class="sec">How the ${esc(fl)} works</h2>
    <p>${esc(f.how)}</p>
  </section>

  <section>
    <h2 class="sec">Also in Daylog</h2>
${data.also.map((x) => `    <div class="feat"><span class="ic">${x.ic}</span><div><b>${esc(x.title)}</b><p>${esc(x.text)}</p></div></div>`).join("\n")}
    <a class="more" href="landing.html">See everything Daylog does</a>
  </section>

  <section>
    <h2 class="sec">Common questions</h2>
${faqHtml(faq)}
  </section>

  <div class="final">
    <h2>Start your ${esc(fl)} today</h2>
    <p>Free, offline and yours. Your first day takes about a minute.</p>
    ${buttons(slug, "footer")}
  </div>

  <div class="related">
    <p>More ${esc(f.name)} guides</p>
    ${sameFeature}
    <p>More for ${esc(a.name)}</p>
    ${sameAudience}
  </div>

  ${footer}
</div>
${IOS_SWAP}
</body>
</html>
`;
}

// ---------------------------------------------------------------- comparison pages
// File names keep "daily-pulse-vs-" (the app's old name) because those URLs are indexed.
function comparePage(c) {
  const slug = `daily-pulse-vs-${c.key}`;
  const title = `${P.name} vs ${c.name} — which daily tracker fits you?`;
  const desc = `${P.name} vs ${c.name}: an honest comparison of price, offline use, what each one tracks and where your data lives. See which daily tracker fits you.`;
  const faq = [
    [`Is Daylog free like ${c.name}?`, `Daylog is free: every feature, with no ads. It is on Google Play and also runs in a browser. ${c.name}'s pricing: ${c.price}.`],
    [`What does Daylog track that ${c.name} may not?`, "Daylog keeps mood, energy, a habit checklist with streaks, a gym log with animated demos, a journal and tasks in one place, private on your device. On Android it also measures your screen time."],
    ["Can I keep my own data?", "Yes. Everything saves on your device, and you can export it any time as a backup file or as a CSV for Excel. Nothing is locked in."],
    ...(c.import ? [[c.import.q, c.import.a]] : []),
  ];
  const others = data.comparisons.filter((x) => x.key !== c.key).slice(0, 7).map((x) => `<a href="daily-pulse-vs-${x.key}.html">${P.name} vs ${esc(x.name)}</a>`).join("\n    ");
  return `${head({ slug, title, desc, lds: [faqLd(faq), appLd(slug, `Daylog is ${P.one_liner}.`)] })}
<body>
<div class="wrap">
  ${brand}
  <div class="hero">
    <p class="eyebrow">Comparison</p>
    <h1>${P.name} vs ${esc(c.name)}</h1>
    <p class="sub">${esc(c.name)} is ${esc(c.is)}. Daylog is ${esc(P.one_liner)}. Here is an honest look at where each one fits.</p>
    ${buttons(slug, "hero")}
    <p class="fine">Free. No account, no ads.</p>
  </div>

  <div class="table-scroll">
    <table>
      <tr><th>&nbsp;</th><th class="dp-col">${P.name}</th><th>${esc(c.name)}</th></tr>
      <tr><td>Price</td><td class="dp">Free</td><td>${esc(c.price)}</td></tr>
      <tr><td>Works offline</td><td class="dp">Yes</td><td>${esc(c.offline)}</td></tr>
      <tr><td>What it tracks</td><td class="dp">Mood, energy, habits, workouts, a journal, tasks, time and screen time</td><td>${esc(c.tracks)}</td></tr>
      <tr><td>Your data</td><td class="dp">On your device; export a backup or a CSV any time</td><td>Varies</td></tr>
      <tr><td>Platform</td><td class="dp">Android (Google Play) and any modern browser. No iOS app: on iPhone, add the web app to your home screen.</td><td>${esc(c.platform)}</td></tr>
    </table>
  </div>

  <section>
    <h2>Where ${esc(c.name)} is strong</h2>
    <p>${esc(c.strong)} If that is what you are after, it is a solid choice.</p>
  </section>

  <section>
    <h2>Where Daylog wins</h2>
    <p>${esc(c.wins)}</p>
  </section>

  <section>
    <h2>Common questions</h2>
${faqHtml(faq)}
  </section>

  <div class="final">
    <h2>Try Daylog: free, offline, yours</h2>
    <p>No account and no cost. Your first day takes about a minute.</p>
    ${buttons(slug, "footer")}
  </div>

  <div class="related">
    <p>More comparisons</p>
    ${others}
  </div>

  ${footer}
</div>
${IOS_SWAP}
</body>
</html>
`;
}

// ---------------------------------------------------------------- the hub
function hubPage() {
  const slug = "use-cases";
  const title = `${P.name} — Use Cases & Guides`;
  const desc = "Guides to Daylog for students, nurses, developers and more: habits, mood, sleep, focus, workouts, journal, tasks and a weekly review. Free and offline.";
  const sections = data.features.map((f) => `  <section class="hub">
    <h2>${esc(f.name)}</h2>
    <p class="fd">${esc(cap(f.does))}.</p>
    <ul>
${data.audiences.map((a) => `      <li><a href="${f.key}-for-${a.key}.html">${esc(f.name)} for ${esc(a.name)}</a></li>`).join("\n")}
    </ul>
  </section>`).join("\n");
  return `${head({ slug, title, desc, lds: [appLd(slug, `Daylog is ${P.one_liner}.`)] })}
<body>
<div class="wrap wide">
  ${brand}
  <div class="hero">
    <h1>${P.name} for the way you work</h1>
    <p class="sub">Daylog is ${esc(P.one_liner)}. Pick the guide that matches your day.</p>
    ${buttons(slug, "hero")}
    <p class="fine">Free. No account, no ads.</p>
  </div>

${sections}
  <section class="hub">
    <h2>Compare Daylog</h2>
    <p class="fd">Honest comparisons with other trackers people consider.</p>
    <ul>
${data.comparisons.map((c) => `      <li><a href="daily-pulse-vs-${c.key}.html">${P.name} vs ${esc(c.name)}</a></li>`).join("\n")}
    </ul>
  </section>
  <section class="hub">
    <h2>More about Daylog</h2>
    <ul>
      <li><a href="landing.html">Everything Daylog does</a></li>
      <li><a href="lifelog-app.html">Lifelog app</a></li>
      <li><a href="photo-voice-journal.html">Photo and voice journal</a></li>
      <li><a href="guide.html">How to use Daylog</a></li>
    </ul>
  </section>
  ${footer}
</div>
${IOS_SWAP}
</body>
</html>
`;
}

// ---------------------------------------------------------------- write or check
const out = new Map();
data.features.forEach((f, fi) => data.audiences.forEach((a, ai) => out.set(`${f.key}-for-${a.key}.html`, featurePage(f, a, fi, ai))));
for (const c of data.comparisons) out.set(`daily-pulse-vs-${c.key}.html`, comparePage(c));
out.set("use-cases.html", hubPage());

for (const k of Object.keys(cache)) if (!k.startsWith("_") && !out.has(`${k}.html`)) problems.push(`copy-cache.json has "${k}", which is not a page this tool makes`);
// The words the wiki bans from marketing copy (distribution.md, Rules), checked at the source.
const BANNED = [/\bAI\b/, /nothing (ever )?leaves/i, /lock[- ]screen/i, /(10|ten)[- ](habit|item)/i, /up to ten/i, /Google Sheet sync/i, /one-way sync/i, /in one tap a day/i, /8-group/i];
for (const [file, html] of out) {
  const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
  for (const re of BANNED) { const m = text.match(re); if (m) problems.push(`${file}: banned wording "${m[0]}"`); }
  // Loop Habit Tracker really is open source; Daylog has declared no licence, so no other page may say it.
  if (/open[- ]source/i.test(text) && !file.includes("loop-habit-tracker")) problems.push(`${file}: says "open source"`);
}
if (problems.length) {
  console.error("\n\x1b[31m✗ SEO pages not generated:\x1b[0m");
  for (const p of problems.slice(0, 20)) console.error(`   ${p}`);
  process.exit(1);
}

if (process.argv.includes("--check")) {
  const stale = [...out].filter(([f, html]) => !existsSync(f) || readFileSync(f, "utf8") !== html).map(([f]) => f);
  if (stale.length) {
    console.error(`\n\x1b[31m✗ ${stale.length} SEO page(s) differ from factory-data.json / copy-cache.json\x1b[0m`);
    for (const f of stale.slice(0, 8)) console.error(`   ${f}`);
    console.error("   Edit the JSON, not the page, then run: node tools/gen-seo-pages.mjs\n");
    process.exit(1);
  }
  console.log(`seo pages: ${out.size} pages match factory-data.json and copy-cache.json`);
} else {
  for (const [f, html] of out) writeFileSync(f, html);
  console.log(`seo pages: ${out.size} written (${data.features.length * data.audiences.length} feature pages, ${data.comparisons.length} comparisons, 1 hub)`);
}
