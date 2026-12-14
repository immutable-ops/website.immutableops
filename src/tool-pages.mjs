import { tools, products } from "./toolkit.mjs";

const icons = {
  Reliability: "M2 12h5l3-9 4 18 3-9h5",
  Infrastructure: "M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5",
  Business: "M3 3v18h18M7 16l4-6 3 2 6-7M15 5h5v5",
  Documents: "M5 2h10l4 4v16H5zM14 2v6h5M9 12h6M9 16h6",
  Registers: "M2 4h20v16H2zM2 9h20M2 14h20M9 9v11",
  Assessments: "M5 4h14v18H5zM9 2h6v4H9zM8 13l3 3 5-6",
};
const glyph = (group) =>
  `<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[group]}"/></svg>`;
function field(f, i) {
  const base = `name="input${i}" required`;
  let el;
  if (f.options)
    el = `<select ${base}>${f.options.map((v) => `<option>${v}</option>`).join("")}</select>`;
  else if (f.type === "textarea")
    el = `<textarea ${base} rows="3" maxlength="1600" placeholder="${f.example}"></textarea>`;
  else if (f.type === "number")
    el = `<input type="number" ${base} min="${f.min}" max="${f.max}" step="${f.step}" value="${f.value}">`;
  else
    el = `<input type="${f.type}" ${base} maxlength="160" placeholder="${f.example}">`;
  return `<label><span>${f.label}</span>${el}</label>`;
}
const route = (id) =>
  id === "assessments" ? "assessments.html" : "tool-" + id + ".html";
const assessmentCards = ["DevSecOps", "Cloud", "AI", "Fraud"].map((name) => ({
  title: name + " readiness",
  group: "Assessments",
  url: "assessments.html#" + name,
  description:
    "Answer five questions and get a score with recommended next steps.",
}));
const directory = [...tools, ...assessmentCards];
export function toolPages(page) {
  page(
    "tools.html",
    "Free engineering tools",
    "Calculate availability, compare infrastructure costs and generate operational documents directly in your browser.",
    `
 <section class="tool-intro">
 <div><small>ImmutableOps toolkit</small><h1>Free engineering <span>tools.</span></h1>
 <p>Plan capacity, assess risk and prepare operational documents. No sign-up required. Your inputs stay in your browser.</p></div>
 <label class="search-box">Search tools<input type="search" id="tool-search" placeholder="Try SLA, cloud or incident"></label>
 </section>
 <div class="filters tool-filters">${["All", ...Object.keys(icons)].map((name) => `<button type="button" data-filter="${name}" aria-pressed="${name === "All"}">${name}</button>`).join("")}</div>
 <div class="counts"><div role="status" id="match-count">${directory.length} tools</div><button type="button" id="clear-search">Clear filters</button></div>
 <div class="cards library">${directory.map((t) => `<article data-group="${t.group}"><a href="${t.url || route(t.id)}"><div class="tool-label">${glyph(t.group)}<small>${t.group}</small></div><h2>${t.title}</h2><p>${t.description}</p><span>Open tool →</span></a></article>`).join("")}</div>
 <p class="crosslink"><a class="more" href="products.html">Explore upcoming products →</a></p>`,
  );
  for (const t of tools) {
    const register = t.group === "Registers";
    const action = register
      ? "Add entry"
      : t.group === "Documents"
        ? "Generate document"
        : t.id === "cron"
          ? "Generate schedule"
          : t.id === "risk"
            ? "Assess risk"
            : "Calculate";
    page(
      route(t.id),
      t.title,
      t.description,
      `<div class="tool-page">
 <a class="more" href="tools.html">← All free tools</a>
 <h1>${t.title}</h1><p>${t.description}</p>
 <noscript>Enable JavaScript to use this tool.</noscript>
 <div class="workbench">
 <form id="tool-form" data-tool="${t.id}" data-kind="${t.group}" autocomplete="off" inert>
 ${t.fields.map(field).join("")}
 <p id="tool-error" role="alert"></p>
 <div class="actions"><button type="submit" class="button">${action} →</button><button type="reset">${register ? "Clear fields" : "Reset"}</button></div></form>
 <aside><div class="tool-label">${glyph(t.group)}<small>${register ? "Your register" : "Results"}</small></div>
 <dl aria-live="polite" id="result" tabindex="-1"></dl><div id="register-rows"></div>
 <a class="more" id="download" hidden>Download ${register ? "CSV" : "report (.txt)"} ↓</a>
 <p class="assumption">${t.note}</p>
 <p>Processed locally. Download your work before leaving this page. Avoid entering confidential details.</p></aside>
 </div></div>`,
    );
  }
  page(
    "products.html",
    "Products launching soon",
    "Preview upcoming ImmutableOps products for technology assessments, operations, resilience and risk management.",
    `
 <section class="tool-intro"><div><small>Launching soon</small><h1>Our <span>products.</span></h1><p>We’re planning tools for engineering and operations teams. Try the related free tools while you wait.</p></div><a class="button" href="tools.html">Browse free tools →</a></section>
 <div class="cards previews">${products.map(([name, desc, id, label]) => `<article><small>Launching soon</small><h2>${name}</h2><p>${desc}</p>${id ? `<a class="more" href="${route(id)}">Free tool · ${label} →</a>` : '<a class="more" href="payments.html">Payments consulting →</a>'}</article>`).join("")}</div>`,
  );
}
