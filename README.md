# Infotris

Infotris helps university students understand technical concepts, learn from
mistakes, follow structured trails, and build practical engineering skills.

**Learn · Build · Grow**

The active website is the Next.js application in [`apps/web`](apps/web/). It is
exported as a static site and deployed to GitHub Pages at
<https://suryansh-cse.github.io/Infotris/>.

## Local development

```powershell
cd apps/web
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Set the Firebase web configuration values in `.env.local` before testing
authentication. See [Firebase setup](docs/firebase.md).

## Checks

```powershell
npm run typecheck
npm run lint
npm run build
```

The production build writes the static website to `apps/web/out`.

## Deployment

Changes to `main` run [the GitHub Pages workflow](.github/workflows/static.yml).
The workflow builds only `apps/web`, uploads `apps/web/out`, and deploys that
artifact. Configure the repository's Pages source as **GitHub Actions** and add
the Firebase repository variables described in [Firebase setup](docs/firebase.md).

## Existing Firebase Storage policy

The repository retains `firebase.json` and `storage.rules` for existing profile
image data. The current static application does not include profile editing or
image-upload routes; the retained rules restrict access to a signed-in owner.
Review the Firebase project before changing or deploying those rules.
