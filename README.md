# Abiso Bagac

An independent, mobile-first weather and official-advisory tracker for Bagac, Bataan.

**Live site:** [abisobagac.pages.dev](https://abisobagac.pages.dev/) · **[Project record](project.html)** · **[Public repository](https://github.com/lakbaysignal27/abiso-bagac)**

Abiso Bagac is a community effort, not an official emergency service. Follow PAGASA and LGU instructions in an emergency.

## Data and coverage

- **Weather:** Open-Meteo forecast for central Bagac at 14.6025° N, 120.3886° E. Temperature, apparent temperature, wind and chance of rain are model estimates.
- **Sea:** Open-Meteo marine forecast from the nearest sea grid cell. Wave height is a model estimate, not a sailing clearance.
- **Advisories:** PAGASA's public CAP feed, filtered for Bataan and Bagac. Optional LGU notices can be added in `data/local-notices.json` or through an authorized partner JSON feed.
- **Barangays:** The quick-check searches available advisory notices for the selected barangay name. It does not have 14 separate weather, flood, road or safety feeds. No matching notice does not mean the barangay is clear.

The name-based check may miss notices that use only map polygons or different place names. Missing or outdated source data is marked **unknown**. Check [PAGASA](https://www.pagasa.dost.gov.ph/), [Bagac MDRRMO](https://www.facebook.com/bagac.mdrrmo) and [Bataan PDRRMO](https://bataan.gov.ph/departments/provincial-disaster-risk-reduction-and-management-office/) for official instructions.

Open-Meteo offers a free API for eligible non-commercial use within its limits. Review its [pricing and terms](https://open-meteo.com/en/pricing) and [marine API documentation](https://open-meteo.com/en/docs/marine-weather-api). Weather data is credited under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The current free endpoints do not require an API key.

## Public website and project record

The public website is available at [abisobagac.pages.dev](https://abisobagac.pages.dev/). The [project record](project.html) describes the public development history and links to selected commits. Dates follow the repository version history.

GitHub Actions checks the data, runs the project checks and refreshes the published snapshot about every 30 minutes. The website checks for newer snapshots in the background and updates without a full-page reload. GitHub may delay scheduled runs, so updates do not have guaranteed response times. A successful workflow does not mean every source was reachable.

PAGASA data is marked **unknown** when its last successful check is more than 90 minutes old. Weather and marine data are marked **stale** after three hours. Workflow summaries include each source's state and last successful check.

## Contributing

Use **Report an Issue** on the site or [open a GitHub issue](https://github.com/lakbaysignal27/abiso-bagac/issues) to suggest a correction or share a public source. Do not include personal information. This project is not an emergency service. Any proposed change to an official notice should include its public source and issue time.

## Optional integrations

Telegram and Facebook Page notifications stay disabled until their secrets are configured. The notification script supports `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`, or `FB_PAGE_ID`, `FB_PAGE_ACCESS_TOKEN` and `META_GRAPH_VERSION`. Bulk Messenger messaging is not included.

The optional AI-drafts workflow can process contributor-provided public text or images listed in `data/submissions.json`. Configure `GEMINI_API_KEY` and `GEMINI_MODEL` to enable it. AI output is a draft for human review and never becomes an official alert automatically. AI usage may incur a charge.

## Local development

Node.js 22 or newer is required. No package installation is needed.

```sh
node scripts/serve.mjs
```

Open [http://localhost:4173](http://localhost:4173) to view the local site. The build output is `_site/`. The build reads the repository link from `GITHUB_REPOSITORY`; on another host, set `repositoryUrl` in `data/site-config.js`.

The software is MIT licensed. External data keeps its own terms and attribution. Do not commit API tokens, personal data or private reports.
