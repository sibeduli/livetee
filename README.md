# Live Scoring Golf

A web app for running golf tournaments in Indonesia. The site is in Indonesian (default) and English.

**Status:** the site backbone is being built. Sign-in and golf features are not available yet.

## Run it on your computer

You need Node.js 26 and npm.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Change the text

All text is in `messages/id.json` and `messages/en.json`. Both files must have the same keys. Check with:

```bash
npm run check:messages
```

## Check before committing

```bash
npm run check:messages
npm run check
npm run typecheck
npm run build
```

## Project rules

The rules and build steps are in [AGENTS.md](AGENTS.md).

## Credits

- Based on [next-shadcn-admin-dashboard](https://github.com/arhamkhnz/next-shadcn-admin-dashboard) by Mohammed Arham Khan, under the [MIT License](LICENSE)
- Icons by [Lucide](https://lucide.dev), ISC License
