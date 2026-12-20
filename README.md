# Infotris

Infotris helps university students understand technical concepts, learn from
mistakes, follow structured trails, and build practical engineering skills.

<<<<<<< HEAD
Linkedin - https://www.linkedin.com/in/suryansh-cse10/

## Profile image uploads

Profile photos and banners are uploaded to Firebase Storage under
`profileImages/{userId}/avatar` and `profileImages/{userId}/banner`. Their
download URLs are saved with the profile in `users/{userId}` in Firestore.
The Storage rules in `storage.rules` restrict uploads and reads to the signed-in
owner and allow JPEG, PNG, WebP, or GIF images up to 5 MB.

After enabling Firebase Storage for the `infotris` project, deploy the rules with:

```sh
firebase deploy --only storage --project infotris
```
=======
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
>>>>>>> 0205075962f39fb1eb107bec2bccf7d56dd0db69
