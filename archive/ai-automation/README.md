# The AI automation site (November to December 2026)

This is the whole public site as it was before it became a simple landing page: the
"Put AI to work. Get your time back." home page for businesses, the Automation Ladder, the
four rules, the story, the FAQ and the Instagram buttons, in the Cobalt & apricot palette.

- `public/` is the site exactly as it was served, so it can be put back by copying it over `public/`.
- `tests/` are the brand and server tests that went with it.
- `site-README.md` is the README from that version.
- The same version is the git tag `archive/ai-automation-2026-12-16`.

To bring it back:

```bash
git checkout archive/ai-automation-2026-12-16 -- public test README.md scripts/check-ready.mjs
```
