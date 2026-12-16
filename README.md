# gabrieldealmeida.com

Gabriel De Almeida's personal site: one simple page with his picture and a one-line bio,
"I'm a software engineer and builder." It has no forms, no signup and no database, and it
collects nothing about visitors beyond plain visit counts.

Earlier versions of the site are kept in [`archive/`](archive/):

- `archive/ai-automation/` is the AI automation site (November to December 2026), also the git tag `archive/ai-automation-2026-12-16`.
- `archive/side-hustle-dads/` and `archive/email-signup/` are the site before that, also the git tag `archive/side-hustle-dads-2026-11-19`.

```
public/                   the whole site (this is what gets served)
  index.html              the home page: name, bio, picture
  privacy/                privacy page
  404.html                page not found
  assets/css/landing.css  the look: Cobalt & apricot, Newsreader and Source Sans 3
  assets/img/             the portrait and the share image (og.jpg)
archive/                  earlier versions of the site, kept safe and reusable
server.mjs                the web server (what Railway runs, and the local preview)
railway.json              tells Railway how to start the site and check it is healthy
```

## Try it on your computer

```bash
npm run dev
```

Open http://localhost:8080.

```bash
npm test          # the server, and your brand rules
npm start         # runs the site the way Railway does
npm run check     # before going live: is the share image there?
```

## Go live on Railway

The site is a plain Node server with no dependencies and no settings, so Railway needs no build step and no variables. It runs `npm start` and checks `/health` before sending visitors to a new version, which means a broken deploy won't replace a working one.

1. **Deploy.** Railway deploys when `master` changes. Watch the deploy logs. A good start prints `Site running on port ...`.
2. **Your domain.** If `gabrieldealmeida.com` is already attached to this Railway service, nothing changes.
3. **Check it.** Open the live site and make sure the picture, the name and the bio show, on a phone too.

## Good to know

- **The old quiz address `/test`** still sends people to the home page, so old links don't break.
- **Nothing is cached without asking.** Pages, styles and images are re-checked on every visit (a cheap 304 when unchanged), so a deploy never leaves a visitor with a new page and an old stylesheet. Only fonts are cached for a year. Keep it that way.
- **Analytics: our own Plausible, no cookies.** The pages load Plausible from our own server on Railway (`PLAUSIBLE_ORIGIN` in `server.mjs`, which also sets the security policy that lets it through). It counts visits only.
- **No email, anywhere.** There is no contact address and no form. `test/brand.test.js` fails the build if a form, an email field or a mailto link appears.
- **What the site says is a test.** `test/brand.test.js` fails the build on dashes, hype words, company names, income numbers, and any mention of side hustles or consulting. Run `npm test` after any copy change.

## The look

All of it is in `public/assets/css/landing.css`. The colours are defined once at the top, in `:root`: Cobalt `#203B92`, Ivory `#FFF5E6` and Apricot `#FF9A57` (Davide's palette C), with Newsreader for the name and Source Sans 3 for text. Change a colour there and the whole site follows. The favicon, the app icons and the share image (`public/assets/img/og.jpg`) are pictures, so they need rebuilding if the palette changes.
