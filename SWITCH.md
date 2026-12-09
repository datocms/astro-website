# The switch to Cloudflare

The site runs on Cloudflare Workers in two steps:

1. **Now**: the redesign runs on `www-next.datocms.com` (public, in the cache) and `www-draft-next.datocms.com` (drafts). `www.datocms.com` and `www-draft.datocms.com` stay on Fastly and Kubernetes.
2. **At the release**: `www.datocms.com` and `www-draft.datocms.com` go to the Workers. Fastly, cubo and Kubernetes stop.

This file is the procedure of step 2. Delete it after the switch.

## The hosts

The two Workers (`AGENTS.md`, "Deployment") change their hosts at the switch:

| Worker                | Host now                     | Host after the switch   |
| --------------------- | ---------------------------- | ----------------------- |
| `astro-website`       | `www-next.datocms.com`       | `www.datocms.com`       |
| `astro-website-draft` | `www-draft-next.datocms.com` | `www-draft.datocms.com` |

- Draft mode comes from the host of the request: each host that is not `PUBLIC_HOSTNAME` shows the drafts and asks for basic auth (`src/lib/draftMode.ts`). Thus the switch changes `PUBLIC_HOSTNAME`.
- DatoCMS purges the pages by cache tag through `/api/cache-tags-invalidate`. The cron of the public Worker purges the data sources every 10 minutes (`src/lib/dataSource.ts`, the KV `DATA_SOURCES`).
- Workers Builds deploys both Workers from the branch `redesign`. At the switch, the branch becomes `main`.

## Before the switch

Do these steps a few days before. They do not change the current site.

1. **The commits of `main`.** `main` still gets commits (they go to the current site). Before the merge, each of them must be on `redesign`. `git log --oneline redesign..origin/main` lists them; a commit that is already on `redesign` with a different hash (a cherry-pick) is not a problem. Port the others, and do this again just before the switch.
2. **The Fastly VCL.** Export the active version of the Fastly service and read each snippet. The site already does these:
   - The country of the visitor (`client-geo-country`): the Worker now reads `request.cf.country` (`src/worker.ts`).
   - The host (`x-original-host`): the Worker reads the host of the request.
   - Surrogate keys: they are now `Cache-Tag`.
   - The redirect of a path with a slash at the end: `trailingSlash: 'never'` in `astro.config.ts` (a 301).
   - HTTPS and HSTS: the zone.
   - The CORS and the cache of one year of `/fonts/*`: `public/_headers`.
   - Gzip: Cloudflare compresses the responses.

   The service has one more rule, the redirect of the apex: see step 6. Its origin is `www-draft.datocms.com` (the ELB): this is important for the rollback.

   Any other snippet (a redirect, a header, a different origin for a path, a rule for a bot) must move to `astro.config.ts`, `src/middleware.ts` or a zone rule. Do this before the switch.

3. **Turnstile** (done on 2026-12-09). Add `www-draft.datocms.com` to the widget `[website] production` (`0x4AAAAAAErF5qflV0JALrvh`). It already has `www.datocms.com`.
4. **Other apps** (done on 2026-12-09: the fonts, `cookieConsent.js` and the `llms` files give the same status and headers on `www-next`; `llms-txt` has `global_fetch_strictly_public`). The CMS, the dashboard, the status site, `sales-tools`, `try.datocms.com` and the assets worker load `https://www.datocms.com/fonts/`. `public/_headers` gives them CORS. Look for other URLs of `www.datocms.com` that the other repos load (`llms-txt`, `knowledge`), and check them on `www-next`.
5. **A full crawl** (done on 2026-12-09, see "Known issues"). Fetch every URL of the sitemap on `www-next` and compare the status codes with `www`. Compare some `.md` pages with `https://www.datocms.com/<path>.md`.
6. **The apex** (done on 2026-12-09). The record of `datocms.com` is a CNAME to `t.sni.global.fastly.net`, and Fastly sent `datocms.com` to `www.datocms.com` with a 307. Now the Redirect Rule `Apex to www` of the zone (the host `datocms.com`, a 301 to `concat("https://www.datocms.com", http.request.uri.path)`, with the query string) does it, and the record is _Proxied_. Thus Fastly no longer gets the requests of the apex. To check: `curl -sI https://datocms.com/pricing` gives a 301 to `https://www.datocms.com/pricing` with `server: cloudflare`.

## The switch

Use Worker routes, not custom domains. A custom domain makes a new certificate, and the host can fail until Cloudflare issues it. A route uses the certificate that the zone already has, and you can remove a route in one step.

1. **Proxy the DNS records.** In the zone `datocms.com`, set `www` (CNAME `t.sni.global.fastly.net`) and `www-draft` (CNAME to the ELB `dato-production-website-astro-al-…elb.amazonaws.com`) to _Proxied_. The traffic then goes Cloudflare → Fastly / ELB, as before. Check that `www` and `www-draft` still work. Fastly must accept the requests from Cloudflare: if it gives 4xx or 5xx, set the records back to _DNS only_ and look at the Fastly config before you continue.
2. **Change the config** on `redesign`:
   - `cloudflare.build.env`: `PUBLIC_HOSTNAME=www.datocms.com`.
   - `wrangler.jsonc`, in the top level and in `env.draft`: `DEPLOYMENT_DESTINATION: "production"` and `DRAFT_MODE_HOSTNAME: "www-draft.datocms.com"`.
   - `wrangler.jsonc`, the routes:
     ```jsonc
     // astro-website
     "routes": [
       { "pattern": "www-next.datocms.com", "custom_domain": true },
       { "pattern": "www.datocms.com/*", "zone_name": "datocms.com" },
     ],
     // env.draft
     "routes": [
       { "pattern": "www-draft-next.datocms.com", "custom_domain": true },
       { "pattern": "www-draft.datocms.com/*", "zone_name": "datocms.com" },
     ],
     ```
     Keep the `-next` hosts until the end of the switch. They show the drafts now (they are not `PUBLIC_HOSTNAME`), thus they ask for basic auth.
3. **Merge and deploy.** In both Workers, set the branch of Workers Builds to `main` (Settings → Build). Then merge `redesign` into `main` and push: Workers Builds deploys both Workers (or deploy by hand, `AGENTS.md`, "Deployment"). From this moment, the Workers answer `www` and `www-draft`. The merge removes the `Dockerfile`, `cubo.json5` and the deploy workflows, thus the push does not deploy Kubernetes.
4. **Check**, at once:
   - `curl -sI https://www.datocms.com/pricing` two times: `cf-cache-status: MISS`, then `HIT`. No `x-robots-tag`.
   - `https://www.datocms.com/robots.txt` allows the crawlers, and the sitemap has `https://www.datocms.com/` URLs.
   - `https://www-draft.datocms.com/` gives 401 without auth, and the page with `?token=`.
   - `https://www.datocms.com/landing-pages/cookieConsent.js` starts with `/* c:<your country>,`.
   - A form (newsletter), and an item in Rollbar with the environment `production`.
   - A change of a record in DatoCMS: the page changes in a few seconds (the webhook `cache-tags invalidation - production`, id 28374, now reaches the Worker).
   - The webhook `normalize structured text` (id 29590) also calls `www.datocms.com`: in its log in DatoCMS, the calls after the switch give 200.
   - The Web Previews (frontend `Production`) and the SEO analysis plugin, which call `www-draft.datocms.com`.
   - The images: an `/_image` URL from the HTML of the home loads on `www`.
   - `https://www-draft.datocms.com/dev/emoji-pass`: each row says `ok` (the emoji pass uses the `HTMLRewriter` of the Workers runtime).

## Rollback

Remove the two `/*` routes: in the dashboard (Worker → Settings → Domains & Routes), or deploy the config of before. Always remove the two routes together. The origin of Fastly is `www-draft.datocms.com`: if the route of `www-draft` stays, Fastly gets the pages of the draft Worker, and `www` shows the drafts or a 401. `www` and `www-draft` then go again to Fastly and the ELB, through the proxied records. Then set the records to _DNS only_ if you want the traffic of before exactly.

Keep Fastly and the Kubernetes deployment running for at least one week after the switch, so that a rollback stays possible. They do not need the files of this branch: the deployment that runs stays. This branch has no `Dockerfile`, `cubo.json5` or deploy workflows. To deploy Kubernetes again, use a commit of `main` from before the merge.

## After the switch

When the Workers have served the site for a week with no problem:

- **DatoCMS**:
  - Delete the webhook `cache-tags invalidation - www-next on Cloudflare` (id 36364).
  - Delete the webhook `cache-tags invalidation - staging` (id 29397) when the staging site stops.
  - Remove the frontend `Next (Cloudflare)` from the Web Previews plugin.
- **Cloudflare**:
  - Remove the `-next` routes from `wrangler.jsonc`, and the `-next` hosts from the Turnstile widget.
  - Optional: make the `/*` routes custom domains, so that the DNS records do not point to Fastly and the ELB any more.
- **Fastly**: first check that `https://datocms.com/` gets its 301 from Cloudflare, not from Fastly (no `server: Varnish`, see "Before the switch", step 6). Then deactivate the service of `www.datocms.com`.
- **The privacy texts**: they say that Fastly serves the site. Change the section "Fastly" of `src/documents/gdpr.md` to Cloudflare, and change the service "Fastly CDN" in the iubenda policy (in the iubenda dashboard; `src/documents/privacy.json` is a copy of it).
- **AWS and cubo**: stop the cubo app (production, staging1, staging2) and the ELB.
- **GitHub**: delete the branches `production`, `staging1` and `staging2`, and the repository secrets of the cubo deploy.
- **This repository**: delete this file.

## Known issues

- During the first crawl, 4 of 1,987 uncached renders failed with the error "The Workers runtime canceled this request because it detected that your Worker's code had hung". The same pages worked at the next request. Then a test of 300 uncached renders, 24 in parallel, had no failure. The cause is not known. The crawl of 2026-12-09 had 7 failures in 1,992 uncached renders (500), and each page worked at the next request. Look for the cause in the logs of the Worker (Observability) before the switch.
- The Slack invite gives `inviter_email_not_verified`. This is a problem of the Slack account, not of the Worker.
