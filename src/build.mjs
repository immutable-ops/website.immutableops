import { opsAssess } from "./toolkit.mjs";
import { toolPages } from "./tool-pages.mjs";
import { steps } from "./walkthrough.mjs";
import {
  site,
  canonical,
  structuredData,
  overview,
  markdownFor,
  insightId,
  publishDiscovery,
} from "./discovery.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import {
  services,
  specialties,
  industries,
  technologies,
  studies,
  insights,
} from "./content.mjs";
import { checks } from "./assessments.mjs";
const read = (file) => readFileSync("src/" + file, "utf8");
const all = [...services, ...specialties];

const pages = [];
const list = (items, render) => items.map(render).join("");
const link = (url, label, style = "") =>
  `<a class="${style}" href="${url}">${label}</a>`;
const button = (url, label) => link(url, label + " ↗", "button");
const nav = [
  ["index.html#services", "Services"],
  ["industries.html", "Industries"],
  ["cases.html", "Case studies"],
  ["insights.html", "Insights"],
  ["tools.html", "Free tools"],
  ["products.html", "Products"],
  ["index.html#about", "About"],
];
const icon = (d) =>
  `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7" aria-hidden="true"><path d="${d}"/></svg>`;
const heading = (tag, title, desc) =>
  `<div class="pagehead"><small>${tag}</small><h1>${title}</h1><p>${desc}</p></div>`;
function page(file, title, desc, body) {
  const home = file === "index.html";
  const url = canonical(file);
  pages.push(url);
  const toolkit = file.startsWith("tool") || file === "products.html";
  const schema = structuredData(file, title, desc);
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | ImmutableOps</title>
<meta name="description" content="${desc}"><link rel="canonical" href="${url}">
${markdownFor(url) ? `<link rel="alternate" type="text/markdown" href="${markdownFor(url)}" title="${title} in Markdown">` : ""}
<link rel="describedby" type="text/plain" href="llms.txt" title="Site guide">
<link rel="describedby" type="application/json" href="services.json" title="Service catalogue">
<meta property="og:site_name" content="ImmutableOps">
<meta property="og:type" content="website"><meta property="og:title" content="${title} | ImmutableOps">
<meta property="og:description" content="${desc}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${site}assets/site/share.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/brand/emblem.svg"><link rel="stylesheet" href="assets/site/site.css">
${toolkit ? '<link rel="stylesheet" href="assets/site/tools.css"><script defer src="assets/site/tools.js"></script>' : ""}
<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>
<script>try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}catch{}</script>
<script defer src="assets/site/config.js"></script><script defer src="assets/site/app.js"></script>
</head><body id="home">
${home ? read("intro.html") : ""}
<a href="#main" class="skip">Skip to content</a>
<header><div class="wrap bar">
<a class="brand" href="index.html"><img src="assets/brand/immutableops.svg" width="779" height="100" alt="ImmutableOps"></a>
<button hidden id="menu" aria-expanded="false" aria-controls="links" aria-label="Toggle navigation">☰</button>
<nav id="links" aria-label="Main">${list(nav, ([href, name]) => link(href, name))}${link("consultation.html", "Request a consultation", "mobile")}</nav>
<button hidden id="theme" aria-label="Dark mode" aria-pressed="false">☾</button>
${link("consultation.html", "Request a consultation", "button")}

</div></header>
<main id="main">${home ? body : `<div class="wrap block">${body}</div>`}
${
  file === "consultation.html"
    ? ""
    : `<section id="contact" class="block"><div class="wrap"><img src="assets/brand/immutableops-white.svg" alt="ImmutableOps" width="234" height="30">
<h2>Talk to an engineer</h2><p>Tell us what you’re running and where you need help.</p>${button("consultation.html", "Request a consultation")}</div></section>`
}
</main><footer class="wrap bar"><a href="index.html"><img src="assets/brand/emblem.svg" alt="ImmutableOps home" width="52" height="50"></a>
© ImmutableOps · Nairobi, Kenya
<a href="mailto:info@immutableops.io">info@immutableops.io</a>
<a href="immutableops-profile.pdf" download>Company profile ↓</a><a href="https://github.com/immutable-ops">GitHub ↗</a><a href="https://x.com/immutableopsltd">X ↗</a><a href="privacy.html">Privacy</a><a href="#home">Back to top ↑</a></footer></body></html>`;
  writeFileSync(file, html + "\n");
}
const illustration = (s) => `<div class="blueprint" aria-hidden="true">
<svg viewBox="0 0 320 192" fill="none" stroke="currentColor" stroke-width="1.5">
<path opacity=".35" d="M0 96H320M10 58h56l38 38-38 38H10m300-76h-56l-38 38 38 38h56"/>
<path class="wire" d="M10 58h56l38 38h112l38 38h56"/>
<g fill="var(--paper)">
${[10, 310].map((x) => [58, 96, 134].map((y) => `<circle cx="${x}" cy="${y}" r="5"/>`).join("")).join("")}
<rect x="102" y="38" width="116" height="116" rx="25" transform="rotate(45 160 96)" opacity=".4"/>
<rect x="107" y="43" width="106" height="106" rx="26"/>
</g>
<path transform="translate(124 60) scale(3)" d="${s.icon}" stroke-linejoin="round" stroke-linecap="round"/>
</svg></div>`;
const flow = (s) => `<section class="walk" aria-label="Example workflow">
<small>Explore the workflow</small>
<div class="flow">${list(s.flow.split("|"), (name, i) => `<button type="button" aria-pressed="${i === 0}"><strong>0${i + 1}</strong>${name}</button>`)}</div>
<div aria-live="polite">${list(steps[s.id], (detail, i) => `<p><b>${s.flow.split("|")[i]}</b> ${detail}</p>`)}</div>
</section>`;
const serviceLink = (id) =>
  link(id + ".html", all.find((s) => s.id === id).title + " →", "more");
const cards = list(
  services,
  (
    s,
  ) => `<article>${icon(s.icon)}<h3>${link(s.id + ".html", s.title)}</h3><p>${s.summary}</p>
<details><summary>What’s included</summary><p>${s.approach}</p><a href="mailto:info@immutableops.io?subject=${encodeURIComponent(s.title)}">Discuss this service ↗</a></details>
${link(s.id + ".html", "Explore service →", "more")}</article>`,
);
page(
  "index.html",
  "DevSecOps, cloud and technology consulting",
  overview,
  `
<section class="hero"><div class="wrap split"><div class="copy">
<div class="status">24/7 production support</div>
<h1>Engineering secure, resilient and <span>intelligent systems.</span></h1>
<p>From DevSecOps and cloud infrastructure to fraud management and AI strategy, we help organisations modernise, secure and scale their technology.</p>
<div class="actions">${link("#services", "Explore services ↓", "button")}${link("tools.html", "Free tools →", "button light")}</div>
<a class="more" href="${opsAssess.url}">Open OpsAssess ↗</a></div>
<img class="platform" src="assets/site/platform.svg" width="640" height="540" alt=""></div></section>
<section class="wrap ecosystem" id="client"><small>Technology ecosystem</small>
<div class="filters">${list(technologies, ([name], i) => `<button type="button" aria-pressed="${i === 0}" data-topic="${i}">${name}</button>`)}</div>
${list(technologies, ([name, stack, desc, id], i) => `<div class="topic" data-panel="${i}"><strong>${stack}</strong><p>${desc}</p>${serviceLink(id)}</div>`)}</section>
<section id="services" class="block"><div class="wrap"><small>Our services</small><h2>How we help</h2><div class="cards">${cards}</div>
<h3>Specialist consulting</h3><div class="directory">${list(specialties, (s) => serviceLink(s.id))}</div></div></section>
<section class="wrap block"><small>Explore our work</small><div class="cards">${list(
    [
      [
        "industries",
        "Industries",
        "Explore engineering priorities across six sectors.",
      ],
      [
        "cases",
        "Case studies",
        "Work through four illustrative deployment scenarios.",
      ],
      [
        "insights",
        "Insights",
        "Read engineering guides and download the recovery paper.",
      ],
    ],
    ([id, title, desc]) =>
      `<article><h3>${title}</h3><p>${desc}</p>${link(id + ".html", "Explore →", "more")}</article>`,
  )}</div></section>
${read("about.html").replace("{{overview}}", overview)}`,
);
for (const s of all) {
  page(
    s.id + ".html",
    s.title,
    s.summary,
    `<div class="breadcrumbs"><a href="index.html">ImmutableOps</a> / <a href="index.html#services">Services</a> / ${s.title}</div>
    <div class="servicehead">${heading("Engineering and advisory", s.title, s.summary)}${illustration(s)}</div>` +
      flow(s) +
      `
 <div class="cards">${list(
   [
     ["Our approach", s.approach],
     ["What you receive", s.output],
     ["Ways to work together", s.engagement],
   ],
   ([name, text]) => `<article><h2>${name}</h2><p>${text}</p></article>`,
 )}</div>
 <div class="actions">${button("consultation.html?service=" + s.id, "Discuss this service")}${s.assessment ? link("assessments.html#" + s.assessment, "Check readiness →", "more") : link("index.html#services", "All services →", "more")}</div>`,
  );
}
toolPages(page);
function section(file, label, title, desc, content) {
  page(file + ".html", title, desc, heading(label, title, desc) + content);
}
section(
  "industries",
  "Industries",
  "Industries we support",
  "Explore the operational decisions teams face across six sectors.",
  `<div class="cards">${list(industries, ([title, desc, id]) => `<article><h2>${title}</h2><p>${desc}</p>${serviceLink(id)}</article>`)}</div>`,
);
section(
  "cases",
  "Illustrative case studies",
  "Illustrative engineering case studies",
  "These fictional scenarios show how we would approach common problems. They describe no client engagements or measured results.",
  list(
    studies,
    ([tag, title, problem, plan, test, id]) =>
      `<article class="story"><small>${tag}</small><h2>${title}</h2><p>${problem}</p><h3>Proposed approach</h3><p>${plan}</p><h3>How to test it</h3><p>${test}</p>${serviceLink(id)}</article>`,
  ),
);
section(
  "insights",
  "ImmutableOps Insights",
  "Field notes for engineering teams",
  "Practical guides to running critical platforms, evaluating change and managing risk.",
  list(
    insights,
    ([tag, title, a, b, id], i) =>
      `<article id="${insightId(i)}" class="story"><small>${tag}</small><h2>${title}</h2><p>${a}</p>${i === 1 ? flow(all.find((s) => s.id === id)) : ""}<p>${b}</p>${i === 2 ? '<a class="button" download href="recovery.md">Download the paper ↓</a>' : ""}${serviceLink(id)}</article>`,
  ) +
    `<h2>Open-source projects</h2><p>Explore repositories and contributions on GitHub.</p>${button("https://github.com/immutable-ops", "ImmutableOps on GitHub")}`,
);
section(
  "assessments",
  "Self-assessments",
  "Technology readiness assessments",
  "Choose a topic and answer five questions. Each consistent practice earns two points, a partial practice earns one and a missing practice earns zero. Results stay in this browser session.",
  `<a class="more" href="${opsAssess.url}">Open OpsAssess for a full assessment ↗</a>
<noscript>Enable JavaScript to calculate your score.</noscript><div class="filters">${list(Object.keys(checks), (key) => link("#" + key, key))}</div>
${list(
  Object.entries(checks),
  ([
    key,
    questions,
  ]) => `<form id="${key}" class="quiz story"><h2>${key} ${key === "DevSecOps" ? "maturity" : "readiness"}</h2>
${list(questions, ([q, tip], i) => `<fieldset data-tip="${tip}"><legend>${i + 1}. ${q}</legend>${list(["Missing", "Partial", "Consistent"], (answer, v) => `<label><input required type="radio" name="q${i}" value="${v}"> ${answer}</label>`)}</fieldset>`)}
<button class="button" type="submit" disabled>View results</button> <button type="reset">Start over</button><div role="status" tabindex="-1"></div></form>`,
)}`,
);
section(
  "consultation",
  "Nairobi · Kenya",
  "Request a consultation",
  "Choose a topic and suggest a time in Nairobi time (EAT). Leave the time blank for a general enquiry.",
  `
<form id="enquiry" class="story" method="post">
<label>Name<input name="name" autocomplete="name" required maxlength="80"></label>
<label>Work email<input name="email" type="email" autocomplete="email" maxlength="150" required></label>
<label>Topic<select name="topic"><option value="general">General enquiry</option>${list(all, (s) => `<option value="${s.id}">${s.title}</option>`)}</select></label>
<label id="when">Preferred time (EAT)<input type="datetime-local" name="time"></label>
<label>What would you like to discuss?<textarea name="message" required rows="4" maxlength="600"></textarea></label>
<label hidden>Leave blank<input tabindex="-1" name="website" autocomplete="off"></label>
<p>Keep confidential information and customer data out of your message. ${link("privacy.html", "Privacy details")}</p>
<p id="mode">Your mail app will open a draft. Send it to request a follow-up. Times are subject to confirmation.</p>
<button type="submit" class="button" disabled>Prepare email ↗</button><p role="status"></p></form>
<p>Or contact ${link("mailto:info@immutableops.io", "info@immutableops.io")} directly.</p>`,
);
section(
  "privacy",
  "Privacy",
  "How this site uses data",
  "The site stores your theme choice locally. Free tool inputs and generated files are processed in your browser and are not sent to us. Assessment answers stay in the page and downloads are generated on your device.",
  `<article class="story"><h2>Contact and booking</h2><p>Email drafts only reach us when you send them. When direct submission is available, the form sends your details and request to ImmutableOps for scheduling and follow-up. Contact info@immutableops.io to request deletion.</p><h2>Site activity</h2><p>When enabled, our counters record daily totals by page and broad referral category without cookies, visitor IDs, referring URLs, query strings or assessment answers. We skip counting when Do Not Track or Global Privacy Control is active. Hosting providers may process network requests separately.</p></article>`,
);
writeFileSync(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    list(pages, (url) => `<url><loc>${url}</loc></url>\n`) +
    "</urlset>\n",
);
writeFileSync(
  "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + site + "sitemap.xml\n",
);
publishDiscovery();
