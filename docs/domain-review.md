# ScaleaStay domain changes for separate review

This PR does not update a zone or change production. The application preview can only verify the files the origin produces. Take a new snapshot of zone settings, redirect rules and the complete live robots response before a release.

## HTTP

[One disabled rule](https-redirect.json) is ready for Cloudflare's zone-level `http_request_dynamic_redirect` phase. Add it as a single rule in the existing ruleset after review. Preserve all unrelated rules. Check existing redirect order and certificates first. The filter only matches plain HTTP on the apex and www. It preserves the host, path and query.

After approval, verify both hosts with a nested language URL and multiple campaign parameters. Expect 301 to the same host over HTTPS. Confirm no loops on HTTPS and no effect on other hostnames. Roll back by disabling only this rule.

[Single Redirects reference](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-api/)

## Crawler policy

The public response has a managed Google-Extended disallow before the approved origin allow. Vite now serves the existing `public/robots.txt` as the sole source. The build does not modify the effective managed policy.

Prefer a targeted exception if the zone supports one. Check whether a separate crawler access policy would still block the intended use. Keep all other crawler policies and protections in place.

If a targeted override is unavailable, the following offline command prepares a reviewed alternative from a fresh captured response. It removes only the isolated conflicting group and keeps the notice, the wildcard content signal and the other crawler groups.

```sh
node scripts/prepare-robots.mjs < live-robots.txt > candidate-robots.txt
```

Compare the two files. Abort if any other access changes or any other hostname depends on managed synchronization. Only after explicit domain approval, deploy the reviewed candidate first as `public/robots.txt`. Verify its origin response before turning off the conflicting managed addition. Do not disable unrelated bot protections. Maintain the migrated rules manually thereafter.

Verify the final body on both hosts. Expect exactly one Google-Extended group with the existing owner exception, OAI-SearchBot allowed, the existing restrictions for every other crawler, and the same sitemap. If verification fails, restore the previous managed setting first and then the original origin file.

[Cloudflare managed robots.txt](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/)
