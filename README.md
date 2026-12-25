# Live Scoring Golf

A web app for running golf tournaments in Indonesia. The site is in Indonesian (default) and English.

**Status:** the site backbone is being built. Sign-in works. Golf features are not available yet.

## Run it on your computer

You need Node.js 26 and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Before starting, fill in `BETTER_AUTH_SECRET` in `.env.local`. The file explains how.

Then open http://localhost:3000. The first visit asks you to create the first admin.

The database is one file, `data/livetee.db`. It is created and updated automatically when the server starts, and is never saved to Git.

## Change the database structure

Edit `src/server/db/schema.ts`, then run `npm run db:generate` and restart the server. Commit the new files in `drizzle/`.

### Test data (dangerous)

`npm run db:reset-test-data` deletes every tournament with its players, flights and scores, then adds three test events. It asks for confirmation, asks whether to add scores, and saves a copy of the database in `data/` first. Users, roles, the course and the appearance are kept. It refuses to run in production.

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
