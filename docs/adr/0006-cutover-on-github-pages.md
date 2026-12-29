# Cutover stays on GitHub Pages

ADR-0003 sent Cutover to Vercel because, it held, a GitHub user site could not be served at `adibahsan.dev`. It can: the domain has been the Pages custom domain since April 2026, behind Cloudflare, with `adibahsan.github.io` redirecting to it. So the 3D Portfolio is served from where the domain already points, with no DNS change, no second host and no redirect stub. ADR-0003 stands on which app is served; this replaces it on where.

## Consequences

- A push to `master` tests, builds and publishes `portfolio-3d/`. `portfolio-react/` is no longer built.
- The custom domain depends on a `CNAME` file in what is published. It lives in `portfolio-3d/public/`, and the workflow refuses to deploy without it.
- To roll back, revert the commit on `master`.
- The Live Portfolio's Google Analytics is not carried over, as the Reskin spec asks. Its Search Console verification is.
- Moving to Vercel later stays possible: it is a static build.
