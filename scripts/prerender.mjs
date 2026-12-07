/**
 * Build-time static HTML prerenderer for Rajasthan Connect.
 * Runs after `vite build` to emit route-specific HTML in `dist/<route>/index.html`
 * with exact <title>, <meta description>, <link rel="canonical">, OpenGraph,
 * JSON-LD structured data, and semantic fallback HTML + internal links.
 *
 * React's `createRoot(...).render()` seamlessly replaces `#root` on the client.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  SITE,
  LIST_SEO,
  buildUrl,
  truncateDesc,
  buildKeywords,
  buildCitySEO,
  buildPlaceSEO,
  buildFoodSEO,
  buildFestivalSEO,
  buildCultureSEO,
  buildRulerSEO,
  buildHandicraftSEO,
  buildFolkArtSEO,
  buildFolkMusicSEO,
  buildAttireSEO,
  buildCommunitySEO,
  buildExperienceSEO,
  buildRoyalWeddingSEO,
  buildUnescoSEO,
  buildDistrictSEO,
} from "../src/utils/seo.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const DATA_DIR = path.join(ROOT, "backend", "Rajasthan data", "generated");

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadJson(filename) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildListingSEO(listing, id) {
  if (!listing) {
    return {
      title: "Service Provider Directory",
      description: "Verified local guides, heritage hotels & artisans in Rajasthan.",
      keywords: buildKeywords("Rajasthan directory"),
      url: buildUrl(`/directory/${id}`),
    };
  }
  const url = buildUrl(`/directory/${id}`);
  const title = `${listing.title} — ${listing.category} in ${listing.location_address || "Rajasthan"}`;
  const description = truncateDesc(
    `${listing.title} is a verified ${listing.category} service provider in ${listing.location_address || "Rajasthan"}. ${listing.description || ""}`
  );
  return {
    title,
    description,
    keywords: buildKeywords(listing.title, listing.category, listing.subcategory, listing.location_address),
    image: listing.image_url,
    url,
    schema: {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: listing.title,
      description,
      url,
      image: listing.image_url || SITE.defaultImage,
      ...(listing.contact_phone && { telephone: listing.contact_phone }),
      ...(listing.pricing && { priceRange: listing.pricing }),
      address: {
        "@type": "PostalAddress",
        streetAddress: listing.location_address || "Rajasthan",
        addressRegion: "Rajasthan",
        addressCountry: "IN",
      },
    },
  };
}

function renderItemBody(item, prefix, label, backLabel) {
  const heading = item.title || item.name || label;
  const sections = [
    { title: "Overview", text: item.overview || item.description || item.summary || item.importance || item.biography },
    { title: "History & Background", text: item.history || item.origin_story || item.cultural_significance },
    { title: "Architecture & Craft", text: item.architecture_style || item.architecture || item.process_description },
    { title: "Climate & Geography", text: item.climate },
    { title: "Traditions & Details", text: item.rituals || item.significance || item.guidelines || item.nutritional_value },
  ].filter((s) => typeof s.text === "string" && s.text.trim().length > 0);

  const location = item.city || item.city_name || item.location || item.location_address || item.region || item.division;
  const bestTime = item.best_time || item.best_time_to_visit;

  const faqs = Array.isArray(item.faq) ? item.faq.filter((f) => f?.q && f?.a) : [];
  const relatedLinks = [];
  if (item.city_id) {
    relatedLinks.push({ href: `/cities/${item.city_id}`, label: `Explore ${item.city_id.replace(/-/g, " ")} Travel Guide` });
  }
  if (item.district_id) {
    relatedLinks.push({ href: `/districts/${item.district_id}`, label: `Explore ${item.district_id.replace(/-/g, " ")}` });
  }
  if (Array.isArray(item.related_city_ids)) {
    item.related_city_ids.slice(0, 4).forEach((cid) => {
      relatedLinks.push({ href: `/cities/${cid}`, label: cid.replace(/-/g, " ") });
    });
  }
  if (Array.isArray(item.related_food_ids)) {
    item.related_food_ids.slice(0, 4).forEach((fid) => {
      relatedLinks.push({ href: `/foods/${fid}`, label: fid.replace(/-/g, " ") });
    });
  }
  if (Array.isArray(item.related_festival_ids)) {
    item.related_festival_ids.slice(0, 4).forEach((fid) => {
      relatedLinks.push({ href: `/festivals/${fid}`, label: fid.replace(/-/g, " ") });
    });
  }

  return `
    <main style="max-width:960px;margin:0 auto;padding:2rem 1rem;font-family:Inter,sans-serif;color:#1f2937">
      <nav aria-label="Breadcrumb" style="margin-bottom:1rem;font-size:0.9rem">
        <a href="/">Home</a> &rsaquo; <a href="${escapeHtml(prefix)}">${escapeHtml(backLabel)}</a> &rsaquo; <span>${escapeHtml(heading)}</span>
      </nav>
      <h1>${escapeHtml(heading)}</h1>
      ${location ? `<p><strong>Location:</strong> ${escapeHtml(location)}</p>` : ""}
      ${item.category ? `<p><strong>Category:</strong> ${escapeHtml(item.category)}</p>` : ""}
      ${item.headquarters ? `<p><strong>Headquarters:</strong> ${escapeHtml(item.headquarters)}</p>` : ""}
      ${item.division ? `<p><strong>Division:</strong> ${escapeHtml(item.division)}</p>` : ""}
      ${item.population ? `<p><strong>Population:</strong> ${escapeHtml(Number(item.population).toLocaleString("en-IN"))}</p>` : ""}
      ${item.area_sq_km ? `<p><strong>Area:</strong> ${escapeHtml(Number(item.area_sq_km).toLocaleString("en-IN"))} km&sup2;</p>` : ""}
      ${item.reign_period ? `<p><strong>Reign Period:</strong> ${escapeHtml(item.reign_period)}</p>` : ""}
      ${item.timings ? `<p><strong>Timings:</strong> ${escapeHtml(item.timings)}</p>` : ""}
      ${item.entry_fee ? `<p><strong>Entry Fee:</strong> ${escapeHtml(item.entry_fee)}</p>` : ""}
      ${bestTime ? `<p><strong>Best Time to Visit:</strong> ${escapeHtml(bestTime)}</p>` : ""}
      ${item.pricing ? `<p><strong>Pricing:</strong> ${escapeHtml(item.pricing)}</p>` : ""}
      ${item.travel_tips ? `<p><strong>Travel Tips:</strong> ${escapeHtml(item.travel_tips)}</p>` : ""}
      ${sections.map((s) => `<section><h2>${escapeHtml(s.title)}</h2><p>${escapeHtml(s.text)}</p></section>`).join("\n      ")}
      ${Array.isArray(item.ingredients) && item.ingredients.length ? `<section><h2>Ingredients</h2><ul>${item.ingredients.map((ing) => `<li>${escapeHtml(ing)}</li>`).join("")}</ul></section>` : ""}
      ${Array.isArray(item.recipe) && item.recipe.length ? `<section><h2>Recipe Steps</h2><ol>${item.recipe.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol></section>` : ""}
      ${faqs.length ? `<section><h2>Frequently Asked Questions</h2>${faqs.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join("")}</section>` : ""}
      ${relatedLinks.length ? `<nav aria-label="Related Rajasthan Guides"><h2>Related Guides</h2><ul>${relatedLinks.map((l) => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`).join("")}</ul></nav>` : ""}
    </main>`;
}

function renderListBody(title, description, items, prefix) {
  const links = items
    .filter((it) => it?.id)
    .map((it) => `<li><a href="${escapeHtml(`${prefix}/${it.id}`)}">${escapeHtml(it.title || it.name || it.id)}</a></li>`)
    .join("\n        ");

  return `
    <main style="max-width:1100px;margin:0 auto;padding:2rem 1rem;font-family:Inter,sans-serif;color:#1f2937">
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(description)}</p>
      <ul>
        ${links}
      </ul>
    </main>`;
}

function applySeoToTemplate(template, seo, bodyHtml) {
  const fullTitle = seo.title ? `${seo.title} | ${SITE.name}` : `${SITE.name} — Rajasthan Tourism, Culture & Travel Guide`;
  const desc = seo.description || "Explore Rajasthan — cities, forts, festivals, food, handicrafts & verified local guides.";
  const kw = seo.keywords || "Rajasthan tourism, Rajasthan travel guide, Jaipur Udaipur Jaisalmer";
  const img = seo.image || SITE.defaultImage;
  const pageUrl = seo.url || `${SITE.url}/`;
  const robots = seo.robots || "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  const type = seo.type || "website";

  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(fullTitle)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(desc)}" />`
  );
  html = html.replace(
    /<meta\s+name="keywords"[\s\S]*?\/>/,
    `<meta name="keywords" content="${escapeHtml(kw)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"[\s\S]*?\/>/,
    `<meta name="robots" content="${escapeHtml(robots)}" />`
  );

  // Open Graph & Twitter
  html = html.replace(/<meta\s+property="og:type"[\s\S]*?\/>/, `<meta property="og:type" content="${escapeHtml(type)}" />`);
  html = html.replace(/<meta\s+property="og:url"[\s\S]*?\/>/, `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`);
  html = html.replace(/<meta\s+property="og:title"[\s\S]*?\/>/, `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`);
  html = html.replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${escapeHtml(desc)}" />`);
  html = html.replace(/<meta\s+property="og:image"[\s\S]*?\/>/, `<meta property="og:image" content="${escapeHtml(img)}" />`);

  html = html.replace(/<meta\s+property="twitter:url"[\s\S]*?\/>/, `<meta property="twitter:url" content="${escapeHtml(pageUrl)}" />`);
  html = html.replace(/<meta\s+property="twitter:title"[\s\S]*?\/>/, `<meta property="twitter:title" content="${escapeHtml(fullTitle)}" />`);
  html = html.replace(/<meta\s+property="twitter:description"[\s\S]*?\/>/, `<meta property="twitter:description" content="${escapeHtml(desc)}" />`);
  html = html.replace(/<meta\s+property="twitter:image"[\s\S]*?\/>/, `<meta property="twitter:image" content="${escapeHtml(img)}" />`);

  // Canonical + route JSON-LD before </head>
  const canonicalTag = `    <link rel="canonical" href="${escapeHtml(pageUrl)}" />`;
  const schemaTag = seo.schema
    ? `\n    <script id="dynamic-jsonld-schema" type="application/ld+json">${JSON.stringify(seo.schema)}</script>`
    : "";
  html = html.replace("</head>", `${canonicalTag}${schemaTag}\n  </head>`);

  if (bodyHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}\n    </div>`);
  }

  return html;
}

function writeRoute(routePath, html) {
  const rel = routePath.replace(/^\/+/, "");
  const outDir = rel ? path.join(DIST, rel) : DIST;
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
}

function main() {
  const templatePath = path.join(DIST, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error("dist/index.html not found — run `vite build` first.");
  }
  let template = fs.readFileSync(templatePath, "utf8");

  // Inline the small main CSS bundle to eliminate render-blocking stylesheet request
  template = template.replace(
    /<link\s+rel="stylesheet"[^>]*href="(\/assets\/index-[^"]+\.css)"[^>]*>/g,
    (match, href) => {
      const cssPath = path.join(DIST, href.replace(/^\/+/, ""));
      if (!fs.existsSync(cssPath)) return match;
      const css = fs.readFileSync(cssPath, "utf8");
      return `<style>${css}</style>`;
    }
  );

  const collections = [
    { file: "cities.json", prefix: "/cities", listSeo: LIST_SEO.cities, listLabel: "Cities", build: buildCitySEO },
    { file: "places.json", prefix: "/places", listSeo: LIST_SEO.places, listLabel: "Forts & Palaces", build: buildPlaceSEO },
    { file: "districts.json", prefix: "/districts", listSeo: LIST_SEO.districts, listLabel: "Districts", build: buildDistrictSEO },
    { file: "foods.json", prefix: "/foods", listSeo: LIST_SEO.foods, listLabel: "Rajasthani Cuisine", build: buildFoodSEO },
    { file: "festivals.json", prefix: "/festivals", listSeo: LIST_SEO.festivals, listLabel: "Festivals & Fairs", build: buildFestivalSEO },
    { file: "handicrafts.json", prefix: "/handicrafts", listSeo: LIST_SEO.handicrafts, listLabel: "Handicrafts", build: buildHandicraftSEO },
    { file: "folk_arts.json", prefix: "/folk-arts", listSeo: LIST_SEO.folkArts, listLabel: "Folk Arts & Dances", build: buildFolkArtSEO },
    { file: "folk_music_instruments.json", prefix: "/folk-music", listSeo: LIST_SEO.folkMusic, listLabel: "Folk Music & Instruments", build: buildFolkMusicSEO },
    { file: "attire.json", prefix: "/attire", listSeo: LIST_SEO.attire, listLabel: "Traditional Attire", build: buildAttireSEO },
    { file: "communities_tribes.json", prefix: "/communities", listSeo: LIST_SEO.communities, listLabel: "Communities & Tribes", build: buildCommunitySEO },
    { file: "unique_experiences.json", prefix: "/experiences", listSeo: LIST_SEO.experiences, listLabel: "Unique Experiences", build: buildExperienceSEO },
    { file: "unesco_sites.json", prefix: "/unesco-sites", listSeo: LIST_SEO.unescoSites, listLabel: "UNESCO World Heritage", build: buildUnescoSEO },
    { file: "royal_wedding_venues.json", prefix: "/royal-weddings", listSeo: LIST_SEO.royalWeddings, listLabel: "Royal Wedding Venues", build: buildRoyalWeddingSEO },
    { file: "history_rulers.json", prefix: "/rulers", listSeo: LIST_SEO.historyCulture, listLabel: "History & Rulers", build: buildRulerSEO, skipListPage: true },
    { file: "cultural_etiquette.json", prefix: "/culture", listSeo: LIST_SEO.historyCulture, listLabel: "Cultural Etiquette", build: buildCultureSEO, skipListPage: true },
    { file: "directory_listings.json", prefix: "/directory", listSeo: LIST_SEO.directory, listLabel: "Local Directory", build: buildListingSEO },
  ];

  let count = 0;

  // 1. Homepage (keep #root empty or lightweight nav so loader/hero isn't disrupted, inject canonical)
  const homeNav = `
    <noscript>
      <main>
        <h1>Rajasthan Connect — Rajasthan Tourism, Culture &amp; Travel Guide</h1>
        <p>${escapeHtml(LIST_SEO.home.description)}</p>
        <nav>
          <a href="/cities">Cities</a> | <a href="/places">Forts &amp; Palaces</a> |
          <a href="/districts">Districts</a> | <a href="/foods">Cuisine</a> |
          <a href="/festivals">Festivals</a> | <a href="/handicrafts">Handicrafts</a> |
          <a href="/folk-arts">Folk Arts</a> | <a href="/folk-music">Folk Music</a> |
          <a href="/attire">Attire</a> | <a href="/communities">Communities</a> |
          <a href="/experiences">Experiences</a> | <a href="/unesco-sites">UNESCO Sites</a> |
          <a href="/royal-weddings">Royal Weddings</a> | <a href="/directory">Directory</a>
        </nav>
      </main>
    </noscript>`;
  writeRoute("/", applySeoToTemplate(template, LIST_SEO.home, homeNav));
  count++;

  // 2. Standalone static routes
  const standaloneStatic = [
    { path: "/history-culture", seo: LIST_SEO.historyCulture },
    { path: "/dynasties", seo: LIST_SEO.dynasties },
    { path: "/events", seo: LIST_SEO.events },
    { path: "/languages", seo: LIST_SEO.languages },
    { path: "/planner", seo: LIST_SEO.planner },
    { path: "/ai-assistant", seo: LIST_SEO.aiAssistant },
    { path: "/directory/register", seo: { title: "Register Your Business", description: "List your Rajasthan hotel, tour guide, or artisan workshop in our verified directory.", url: buildUrl("/directory/register") } },
    { path: "/feedback", seo: { title: "Share Feedback", description: "Share your feedback and suggestions for Rajasthan Connect.", url: buildUrl("/feedback") } },
  ];

  for (const s of standaloneStatic) {
    const body = `<main style="max-width:960px;margin:0 auto;padding:2rem 1rem"><h1>${escapeHtml(s.seo.title)}</h1><p>${escapeHtml(s.seo.description)}</p></main>`;
    writeRoute(s.path, applySeoToTemplate(template, s.seo, body));
    count++;
  }

  // 3. Collection list pages + detail pages
  for (const col of collections) {
    const items = loadJson(col.file);
    if (!col.skipListPage) {
      const listHtml = renderListBody(col.listSeo.title, col.listSeo.description, items, col.prefix);
      writeRoute(col.prefix, applySeoToTemplate(template, col.listSeo, listHtml));
      count++;
    }

    for (const item of items) {
      if (!item?.id) continue;
      const seo = col.build(item, item.id);
      const bodyHtml = renderItemBody(item, col.prefix, col.listLabel, col.listLabel);
      writeRoute(`${col.prefix}/${item.id}`, applySeoToTemplate(template, seo, bodyHtml));
      count++;
    }
  }

  console.log(`[prerender] Generated ${count} static HTML pages in dist/`);
}

main();
