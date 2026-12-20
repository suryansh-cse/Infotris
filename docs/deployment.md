# GitHub Pages deployment

The application is built from `apps/web` and published from `apps/web/out` to
<https://suryansh-cse.github.io/Infotris/>.

Next.js uses `output: "export"`, `trailingSlash: true`, and the `/Infotris`
base path. Internal navigation is handled with Next.js links so the project
prefix is applied automatically.

GitHub Pages currently redirects the `github.io` URL to the repository's
configured `infotris.com` domain. The post-build step also mirrors the export
under `out/Infotris` so the `/Infotris` asset and navigation prefix works on
that custom-domain redirect as well as on the project Pages URL.

## GitHub repository setup

1. In **Settings → Pages**, select **GitHub Actions** as the build and
   deployment source.
2. Add the required Firebase repository variables listed in
   [Firebase configuration](firebase.md). Without them, the public pages still
   build but sign-up and sign-in remain disabled.
3. Push to `main` or run **Deploy Infotris to GitHub Pages** manually from the
   Actions tab.

The workflow checks out `main`, installs the locked Node.js dependencies,
runs TypeScript and ESLint checks, builds the static site, uploads only
`apps/web/out`, and deploys the Pages artifact.
