#!/bin/sh
# The build of a Worker. CLOUDFLARE_ENV selects the Worker (wrangler.jsonc).
# The two Workers of staging-datocms.com read cloudflare.build.staging.env
# first. dotenv does not replace a value that it already has, thus the
# first file wins.
set -e

case "$CLOUDFLARE_ENV" in
  staging | staging-draft) set -- -e cloudflare.build.staging.env ;;
  *) set -- ;;
esac

exec dotenv "$@" -e cloudflare.build.env -- astro build
