# Abiso Bagac

An independent, mobile-first weather and official-advisory tracker for Bagac, Bataan.

**Live site:** [abisobagac.pages.dev](https://abisobagac.pages.dev/) · **[Project record](project.html)** · **[Public repository](https://github.com/kevievxs/abiso-bagac)**

Abiso Bagac is a community project, not an official emergency service. Follow PAGASA and LGU instructions during emergencies.

## Data and coverage

- **Weather:** Open-Meteo forecast at 14.6025° N, 120.3886° E. Temperature, apparent temperature, wind and rain chance are model estimates for central Bagac.
- **Sea:** Open-Meteo marine forecast from the nearest sea grid cell. Wave height is a model estimate and is not a sailing clearance.
- **Advisories:** PAGASA's public CAP feed, filtered using Bataan and Bagac place names. Optional approved LGU notices can be added from data/local-notices.json or an authorized partner JSON feed.
- **Barangays:** The quick-check searches available notices for the selected barangay name. It does not provide 14 independent weather, flood, road or safety feeds. No matching notice is not an all-clear.

The area filter can miss notices that use only polygons or other place names. Missing or stale data is shown as unknown. Check [PAGASA](https://www.pagasa.dost.gov.ph/), [Bagac MDRRMO](https://www.facebook.com/bagac.mdrrmo) and [Bataan PDRRMO](https://bataan.gov.ph/departments/provincial-disaster-risk-reduction-and-management-office/) for official instructions.

Open-Meteo's free API is available for eligible non-commercial use under its limits. See [pricing and terms](https://open-meteo.com/en/pricing) and the [marine API documentation](https://open-meteo.com/en/docs/marine-weather-api). Weather data is credited to Open-Meteo with a CC BY 4.0 link. No API key is required for the current free endpoints.

## Public site and project record

The public site is served at [abisobagac.pages.dev](https://abisobagac.pages.dev/). The [project record](project.html) summarizes the public development history and links to representative commits. Dates follow the repository history.

The GitHub Actions workflow refreshes the public snapshot about every 30 minutes, runs the data checks and tests, and publishes a GitHub Pages build. While the page is open, the browser checks for newer snapshots and refreshes the display without a full page reload. GitHub may delay scheduled runs, so this is not a guaranteed service level. A successful deployment does not prove that every data source is available.

PAGASA data is marked unknown when its last successful check is more than 90 minutes old. Weather and marine data are treated as stale after 3 hours. The workflow summary reports each source's availability and age.

## Contributing

Use **Report an Issue** on the site or [open a repository issue](https://github.com/kevievxs/abiso-bagac/issues) for corrections and source links. Do not post personal information or rely on this project for emergency instructions. Changes to official notices should include a public source link and the notice's issue time.

## Optional integrations

Telegram and Facebook Page notifications are disabled until their secrets are configured. The notification script supports TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID, or FB_PAGE_ID, FB_PAGE_ACCESS_TOKEN and META_GRAPH_VERSION. Messenger bulk messaging is not included.

The optional AI-drafts workflow can extract contributor-supplied public text or images from data/submissions.json. Set GEMINI_API_KEY and GEMINI_MODEL to enable it. It creates drafts for human review; AI output never becomes an official alert automatically. AI usage may incur charges.

## Local development

Node.js 22 or newer is required. No package installation is needed.

~~~sh
node scripts/serve.mjs
node --test tests/*.test.mjs
node scripts/update.mjs
node scripts/check-data.mjs
node scripts/build.mjs
~~~

Open http://localhost:4173 for the local site. The build output is _site/. The build sets the repository link from GITHUB_REPOSITORY; on another host, set repositoryUrl in data/site-config.js.

The software is MIT licensed. External data keeps its own terms and attribution. Do not commit API tokens, personal data or private reports.
