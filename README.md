# ImmutableOps website

Static GitHub Pages site with an optional Node API. The root HTML files are generated and committed so they can also be opened directly. Use Node 24.12+ and npm. No runtime packages are needed to serve the pages.

## Edit and verify

- Edit the shared layout and page copy in `src/build.mjs`, services in `src/core.json` and `src/content.mjs`, and questions in `src/assessments.mjs`. The opening animation and company text live in `src/intro.html` and `src/about.html`.
- Edit behaviour, theme and motion in `assets/site/app.js` and `assets/site/site.css`. The outlined SVG wordmarks and circuit emblems are in assets/brand/. Use crimson on light backgrounds and white on dark surfaces. The original PNGs remain in assets/images/. Refresh `assets/site/share.png` if the brand or headline changes.
- Review the six specialist offerings and technology examples before publishing. The four scenarios are fictional. Only add customer logos, quotes or case histories after confirming accuracy and permission. Original assets remain in Git.

```sh
npm ci --ignore-scripts
npm run build
npm test
npx playwright install --only-shell chromium
npm run test:browser
node src/package.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Packaging expects a fresh `dist` directory. Move an existing build aside before repackaging. Visit http://127.0.0.1:8080/ and check the logo reveal, reduced motion, keyboard access, reports, service links and contact flow. Tests use local synthetic data. No live customer requests are submitted.

## Release and rollback

Use GitHub Pages with GitHub Actions as the publishing source. Verify the custom domain immutableops.io, DNS, HTTPS and environment protection before merging. The workflow checks generated files, internal links, API behaviour and Chromium interactions. Only main can deploy. The artifact includes the sitemap pages and their referenced assets, excluding server code, tests and unused files. Keep CNAME unchanged.

After deployment, verify the canonical domain, mobile menu, direct service URLs, sitemap and consultation form. Revert the release commit through a reviewed change and rerun the workflow to roll back. The previous static site requires no database migration.

## Optional booking and analytics service

With `assets/site/config.js` left blank, the form prepares an email for the visitor to send. There are no reservations, tracking calls or external scripts. The assessment tool computes scores locally and creates a plain text report without sending answers to the API.

The optional service is for a single operator using a dedicated appointment schedule. It has no calendar integration, mail delivery, dashboard or automatic reminders. The operator must monitor the inbox, send meeting details and keep offered times free in their calendar. Do not enable it without staffing that process.

1. Use a separate host with TLS, a restricted service account, and an encrypted persistent volume outside any web root. Run from the same release as the website. Only expose the three API routes. Proxy to loopback, overwrite X-Real-IP with the trusted client address, cap request bodies at 4 KB, rate-limit upstream and disable body logging.
2. Set `SITE_ORIGIN=https://immutableops.io` and `INBOX_DB` to an absolute private SQLite file path. Set `SLOTS` to comma-separated future start times in Nairobi time using YYYY-MM-DDTHH:mm. Offer only non-overlapping slots and restart to change availability. Run `node src/api.mjs` under supervision. Node's built-in SQLite interface is experimental in some supported releases.
3. Verify `GET /slots` with the configured Origin. Set `window.immutableApi` in `assets/site/config.js` to the HTTPS API origin without a trailing slash and deploy. Test one synthetic reservation and a competing request. An unavailable API at page load falls back to email. If a submission times out, check the inbox before retrying.
4. Limit database access to authorised operators. Check new requests with `sqlite3 -readonly "$INBOX_DB" 'SELECT reference,datetime(created/1000,"unixepoch"),topic,slot FROM requests ORDER BY created DESC LIMIT 20'`. Read contact details only in the protected operator environment. For daily counts use `SELECT day,page,views FROM totals ORDER BY day DESC;`. Counts are page loads, not unique people. Check service errors, rejected requests, available slots, disk usage and pending enquiries routinely.
5. Set a retention schedule, confirm the privacy notice, test encrypted backups and restore into an isolated location. A unique slot prevents double booking in this database. Removing a reservation reopens the slot if it remains in SLOTS. Remove the time from configuration first when closing it. Reconcile accepted bookings before restoring a backup or moving hosts. Do not run independent replicas.
6. For rollback, clear the public API setting and redeploy the static site. Keep the inbox available to the operator for existing appointments. Stop the public API after clients have switched over.

The honeypot, origin validation and short-lived rate limits reduce basic spam. They cannot establish visitor identity. Add email verification before accepting high-demand reservations. The anonymous counter only stores a date, allowlisted path and count. Proxy and provider logs need their own retention controls.

## Search and agent discovery

Run `npm run build` after editing site content. Commit the generated HTML, sitemap, llms.txt, llms-full.txt, services.json and guides together. The JSON catalogue is read-only. It describes services and links to the existing consultation flow. No agent booking API or account access is advertised.

Canonical URLs use the extensionless routes served by immutableops.io. Local previews retain HTML filenames. The production host must resolve /cloud to cloud.html and equivalent routes without returning the homepage. Publish 404.html to avoid generic fallback content. The optional _headers file advertises discovery links on supporting hosts. Static HTML also links these files directly. Preserve the existing public crawler policy unless the business changes its training or search preferences.

After packaging run `node tests/discovery.mjs`. After the release and any cache refresh run `node tests/discovery.mjs --live` from the matching checkout. Inspect content types, redirects and origin routing if it fails. A 200 response alone can hide an HTML fallback. Confirm the sitemap is submitted in the verified webmaster accounts. To roll back, redeploy the prior complete release including its matching metadata.

## Publication settings

Publish only the contents of dist on a static host supporting extensionless URLs. Use the repository workflow or a Cloudflare Pages Git build with Node 24.12+, build command `node src/build.mjs && node src/package.mjs && node tests/discovery.mjs` and output directory `dist`. Select a single production deployment source. A manual static upload does not execute Pages Functions. The repository contains a Pages middleware for explicit Markdown requests on the homepage and 12 service routes. Static uploads retain direct Markdown links.

The packaging step accepts these optional public deployment variables. Set them in GitHub repository variables or the hosting build configuration. Never use private credentials here.

- GOOGLE_SITE_VERIFICATION and BING_SITE_VERIFICATION contain only the public HTML verification token. Verify the property in the corresponding owner account after release and submit https://immutableops.io/sitemap.xml.
- BOOKING_URL is an existing HTTPS public schedule. It adds a direct calendar link without sending form data to the scheduler.
- PUBLIC_API_ORIGIN is the HTTPS origin of the staffed optional API without a trailing slash. Keep it empty for email-only contact. Use a single authoritative booking calendar. Leave SLOTS empty when using an external scheduler.
- The optional API aggregates referral categories by day and landing page. Inspect with `SELECT day,source,SUM(views) FROM referrals GROUP BY day,source ORDER BY day DESC;`. Missing referrers cannot be attributed. No raw referrer or campaign parameters are collected.

The company profile is committed as a public PDF. Regenerate it from the current catalogue using `python3 src/profile.py` with ReportLab installed and review both pages when services change. Client references and individual biographies need explicit approval before publication.

For local agent clients, configure a stdio server with command `node` and the absolute path to `src/mcp.mjs` as its argument. It reads services.json, supports list_services and consultation_link and has no access to enquiries or appointment writes. No remote MCP endpoint is exposed.

After release check `node tests/discovery.mjs --live`, the profile download, a service walkthrough and the contact page. On Pages Functions also check `curl -i -H 'Accept: text/markdown' https://immutableops.io/cloud` and a normal HTML visit. If routing fails, restore the prior deployment including its matching functions and clear cached pages.

## Free tools and product previews

The tools directory links 15 standalone utilities and the four existing self-assessments. Edit field definitions and product descriptions in `src/toolkit.mjs`, markup in `src/tool-pages.mjs` and calculations in `assets/site/tools.js`. Run `npm run build` and commit the regenerated HTML, sitemap and discovery files together. Run `npm test` and `npm run test:browser` before packaging. A change to a formula should include a worked example in `tests/tools.cjs`.

The utilities require JavaScript. They run locally with no authentication or server submission. Input values are examples, not provider quotes. Reports are plain text and registers export CSV. Records live only in page memory, so download before navigating away. Cron previews use UTC. Product previews describe future plans and have no purchase or enrolment flow.
