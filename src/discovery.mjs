import { tools, upcomingProducts, opsAssess } from "./toolkit.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { services, specialties, industries, insights } from "./content.mjs";

export const site = "https://immutableops.io/";
export const canonical = (file) =>
  site + (file === "index.html" ? "" : file.replace(/\.html$/, ""));
export const localFile = (url) =>
  (new URL(url).pathname.slice(1) || "index") + ".html";
const company = "ImmutableOps";
const email = "info@immutableops.io";
export const overview =
  "ImmutableOps is a technology consultancy based in Nairobi, Kenya. We help teams run critical systems, deploy fraud management platforms and plan AI adoption.";
const organization = {
  "@type": "Organization",
  "@id": site + "#organization",
  name: company,
  url: site,
  logo: site + "assets/brand/emblem.png",
  email,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Nairobi",
    addressCountry: "KE",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "Enquiries",
    email,
    url: site + "consultation",
  },
  sameAs: ["https://github.com/immutable-ops", "https://x.com/immutableopsltd"],
};
const provider = { "@id": organization["@id"] };
const catalog = [...services, ...specialties].map((s) => ({
  name: s.title,
  url: site + s.id,
  markdown: site + "guides/" + s.id + ".md",
  summary: s.summary,
  approach: s.approach,
  deliverables: s.output,
  engagement: s.engagement,
  consultation: site + "consultation?service=" + s.id,
  ...(s.assessment ? { assessment: site + "assessments#" + s.assessment } : {}),
}));
const serviceEntity = (s) => ({
  "@type": "Service",
  "@id": s.url + "#service",
  url: s.url,
  name: s.name,
  serviceType: s.name,
  description: s.summary,
  provider,
});
export function structuredData(file, title, description) {
  const url = canonical(file);
  const service = catalog.find((s) => s.url === url);
  const website = {
    "@type": "WebSite",
    "@id": site + "#website",
    url: site,
    name: company,
    publisher: provider,
    inLanguage: "en",
  };
  const type =
    file === "consultation.html"
      ? "ContactPage"
      : [
            "cases.html",
            "insights.html",
            "industries.html",
            "tools.html",
            "products.html",
          ].includes(file)
        ? "CollectionPage"
        : "WebPage";
  const page = {
    "@type": type,
    "@id": url + "#page",
    url,
    name: title,
    description,
    inLanguage: "en",
    isPartOf: { "@id": website["@id"] },
    publisher: provider,
  };
  const graph = [organization, website, page];
  if (url === site) {
    page.mainEntity = provider;
    graph[0] = {
      ...organization,
      description: overview,
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Engineering and consulting services",
        itemListElement: catalog.map((s) => ({
          "@type": "Offer",
          url: s.url,
          itemOffered: serviceEntity(s),
        })),
      },
    };
  } else if (file === "tools.html") {
    page.mainEntity = {
      "@type": "ItemList",
      itemListElement: tools.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t.title,
        url: site + "tool-" + t.id,
      })),
    };
  } else if (file.startsWith("tool-")) {
    page.mainEntity = {
      "@type": "WebApplication",
      name: title,
      url,
      description,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web browser",
      isAccessibleForFree: true,
      provider,
    };
  } else if (service) {
    const entity = serviceEntity(service);
    page.mainEntity = { "@id": entity["@id"] };
    page.breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: [site, site + "#services", url].map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item,
        name: [company, "Services", title][i],
      })),
    };
    graph.push(entity);
  } else if (file === "insights.html") {
    page.hasPart = insights.map(([genre, headline], i) => ({
      "@type": "Article",
      headline,
      genre,
      url: url + "#" + insightId(i),
      author: provider,
    }));
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
export const insightId = (i) => "guide-" + insights[i][4];
export const markdownFor = (url) =>
  catalog.find((s) => s.url === url)?.markdown.slice(site.length);
export const discoveryFiles = [
  "llms.txt",
  "llms-full.txt",
  "services.json",
  ...catalog.map((s) => markdownFor(s.url)),
];
export function publishDiscovery() {
  const contact = `Consultation requests: ${email} or ${site}consultation. Times are in Nairobi time (UTC+03:00). An email draft does not reserve a slot. Do not send confidential or customer data.`;
  const header = `# ImmutableOps

> ${overview}

${contact}`;
  const index = `${header}

## Services

${catalog.map((s) => `- [${s.name}](${s.url}): ${s.summary}`).join("\n")}

## Free tools

- [Free tools directory](${site}tools): Browser-based tools and readiness assessments. No sign-in required.
${tools.map((t) => `- [${t.title}](${site}tool-${t.id}): ${t.description}`).join("\n")}

## Resources

- [OpsAssess](${opsAssess.url}): ${opsAssess.description}
- [Upcoming products](${site}products): ${upcomingProducts.map((p) => p[0]).join(", ")}. Launching soon. These products are not currently available.

- [Company profile](${site}immutableops-profile.pdf): Two-page overview of our engineering and advisory services.
- [Company and services](${site}): Our background and engineering services.
- [Industries](${site}industries): ${industries.map((i) => i[0]).join(", ")}.
- [Illustrative scenarios](${site}cases): Fictional examples only. These are not client references or measured outcomes.
- [Engineering insights](${site}insights): Practical engineering and governance guides.
- [Recovery exercise worksheet](${site}recovery.md): Recovery objectives and evidence collection.
- [Readiness assessments](${site}assessments): DevSecOps, AI, cloud and fraud self-assessments.
- [Request a consultation](${site}consultation): Contact options and scheduling.
- [Privacy](${site}privacy): Data handling and site activity.

## Optional

- [Service catalogue](${site}services.json): Structured service details with consultation links.
- [Detailed service guide](${site}llms-full.txt): All services and engineering articles in plain text.
`;
  mkdirSync("guides", { recursive: true });
  const serviceText = (s) => `## ${s.name}

${s.url}

${s.summary} ${s.approach}

Deliverables: ${s.deliverables}

Engagement: ${s.engagement}

[Request a consultation](${s.consultation})`;
  for (const s of catalog) {
    writeFileSync(
      markdownFor(s.url),
      serviceText(s).replace("## ", "# ") +
        "\n\n" +
        header.slice(header.indexOf(">")) +
        "\n",
    );
  }
  const guide = [
    header,
    ...catalog.map(serviceText),
    ...insights.map(
      ([, title, a, b], i) =>
        `## ${title}\n\n${site}insights#${insightId(i)}\n\n${a}\n\n${b}`,
    ),
  ].join("\n\n");
  const data = {
    version: 1,
    provider: { name: company, url: site, email, location: "Nairobi, Kenya" },
    services: catalog,
  };
  // Pages can bundle the checked-in middleware without running the site build.
  // A plain JS route map works in both Wrangler 3 and Node's ESM loader.
  const routes = Object.fromEntries(
    catalog.map((s) => [new URL(s.url).pathname, new URL(s.markdown).pathname]),
  );
  writeFileSync(
    "src/markdown-routes.js",
    "// Generated by src/discovery.mjs. Run npm run build to refresh.\n" +
      "export default " +
      JSON.stringify(routes, null, 2) +
      ";\n",
  );
  writeFileSync("llms.txt", index);
  writeFileSync("llms-full.txt", guide + "\n");
  writeFileSync("services.json", JSON.stringify(data, null, 2) + "\n");
}
