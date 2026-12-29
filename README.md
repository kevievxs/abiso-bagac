# Abiso Bagac

An independent, mobile-first weather and official-advisory tracker for Bagac, Bataan. The default theme is dark slate. English, Tagalog and a light theme are available.

## Data

- Open-Meteo weather forecast at 14.6025° N, 120.3886° E. Temperature, apparent temperature, wind and hourly rain probability are model estimates.
- Open-Meteo marine forecast at the nearest sea grid cell. Significant wave height is a model estimate and is not a sailing clearance.
- PAGASA notices from [PAGASA's public CAP feed](https://publicalert.pagasa.dost.gov.ph/feeds/), filtered to Bataan and Bagac using the CAP area names. GitHub Actions uses the verified GlobalSign intermediate in certs/globalsign-r46-ov-tls-ca-2025.pem so Node can validate the host's incomplete certificate chain.
- Optional approved LGU notices from data/local-notices.json or an authorized partner JSON feed.

Weather is sampled at one central Bagac coordinate, and marine conditions come from the nearest model grid cell. The barangay selector checks whether an available notice names that barangay; it does not provide separate weather, flood, road or safety measurements for each barangay. The list includes Bagac's 14 barangays, but the source coverage is not 14 independent local feeds. A barangay with no matching notice is not confirmed clear.

The dashboard never treats missing or stale feed data as an all-clear. The area filter can miss notices described only by polygons or other place names. Check [PAGASA](https://www.pagasa.dost.gov.ph/) and [Bagac MDRRMO](https://www.facebook.com/bagac.mdrrmo) for official instructions. This is an independent project.

Open-Meteo's free API is for eligible non-commercial use and has usage limits. See its [terms and pricing](https://open-meteo.com/en/pricing) and [marine documentation](https://open-meteo.com/en/docs/marine-weather-api). Weather data is credited to Open-Meteo with a CC BY 4.0 link. No API key is required for the free endpoint.

## Quick deployment on Windows

The ZIP contains the project folder, including .github/workflows/update.yml. Extract it first. Install Git and the [GitHub CLI](https://cli.github.com/) if needed. The deploy helper creates a new public repository named abiso-bagac, uploads the project, enables Pages and requests the first update. It stops if the repository already exists.

Open PowerShell in the extracted abiso-bagac folder and run

~~~powershell
.\scripts\deploy.ps1
~~~

The helper may open GitHub sign-in in your browser and connects Git to the GitHub CLI. After it finishes, open the printed Actions link and check the deployment result. Pages will show the public URL in Settings → Pages. The repository is public and its contents will be visible to others.

### GitHub website alternative

1. Create a new public repository named abiso-bagac with an empty main branch.
2. Upload the extracted project contents to the repository root. Include the hidden .github folder and its workflows. If the web uploader omits hidden folders, use the helper above or Git.
3. In Settings → Pages → Build and deployment, choose GitHub Actions.
4. In Actions, select Update Abiso Bagac → Run workflow → main.
5. Open the deployed URL and compare the notices with PAGASA and the local LGU.

### Manual terminal alternative

From a freshly extracted project folder with Git and gh installed, run these PowerShell commands. Replace YOUR_GITHUB_NAME with your GitHub username after signing in.

~~~powershell
gh auth login
git init -b main
git add --all
git commit -m "Initial Abiso Bagac release"
gh repo create abiso-bagac --public --source . --remote origin --push
gh api --method POST repos/YOUR_GITHUB_NAME/abiso-bagac/pages -f build_type=workflow
gh workflow run update.yml --repo YOUR_GITHUB_NAME/abiso-bagac --ref main
gh run list --repo YOUR_GITHUB_NAME/abiso-bagac
~~~

If Git asks for your name or email, complete Git's normal identity setup first. If Pages already exists, select GitHub Actions in Settings → Pages. If the workflow has not appeared yet, wait briefly and retry the final workflow command.

## Automated updates

The update workflow is scheduled at minutes 13 and 43 each hour. It fetches weather, marine data and PAGASA notices, writes data/snapshot.json and the local-file fallback data/snapshot.js, commits them, and deploys the static site to GitHub Pages. It also runs on main-branch changes and can be started manually. GitHub can delay or disable scheduled runs; the schedule is not a guaranteed 30-minute service level. Review the Actions history periodically. The page marks PAGASA advisory status unknown when its last successful feed check is over 90 minutes old; weather and marine readings are treated as stale after 3 hours.

The workflow's Data availability summary reports stale or unavailable sources. A failed source retains its previous data, and the site marks stale data as unavailable. A successful deployment alone does not confirm that every source is working. Check the PAGASA feed availability in the workflow summary.

Optional repository variables

- The PAGASA CAP feed URL is set directly in .github/workflows/update.yml. If the certificate issuer changes, or by its expiry date 2029-06-23, update certs/globalsign-r46-ov-tls-ca-2025.pem from the official GlobalSign listing and verify its fingerprint.
- LOCAL_NOTICES_URL can point to an authorized public JSON array of approved local notices.

Local notice entries require approved, title, sent and url. Use an ISO timestamp with a Philippine offset. Remove obsolete entries when needed.

## Optional integrations

Telegram and Facebook Page notifications are disabled until configured. The existing notification script supports TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID, or FB_PAGE_ID, FB_PAGE_ACCESS_TOKEN and the META_GRAPH_VERSION variable. Only newly detected official notices are sent after a successful deployment. Messenger bulk messaging is not included.

The separate AI drafts workflow can extract contributor-supplied public text or images from data/submissions.json. Set GEMINI_API_KEY and GEMINI_MODEL to enable it. It produces review/drafts.json for human review. AI drafts never become official alerts automatically. AI usage may incur charges.

## Local development

Node.js 22 or newer is required. No package installation is needed.

~~~sh
node scripts/serve.mjs
node --test tests/*.test.mjs
node scripts/update.mjs
node scripts/check-data.mjs
node scripts/build.mjs
~~~

Open http://localhost:4173 for the local site. The build output is _site/. GitHub Pages builds automatically set the repository link from GITHUB_REPOSITORY. On another host, set repositoryUrl in data/site-config.js.

The software is MIT licensed. External data retains its own terms. Run the tests before submitting changes.
