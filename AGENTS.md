# AGENTS.md

"Live Scoring Golf": a web app for running golf tournaments in Indonesia. One organization, many tournaments. Do not build support for multiple organizers.

- Many users are older, so readability and simplicity come first.
- The site admin is a non-technical client, not the developer. They must be able to adjust the look without touching code.
- The site backbone (steps 0 to 6) is finished. Current phase: planning the golf features. Build only the part the owner has approved.
- Going online (the VPS part of step 8) comes later and is handled by a separate agent.

These rules are the owner's. They win over any template convention.

## Rule number one

If an install or import breaks, or anything needs a manual edit, override or workaround to make it work: STOP. Never patch it. Show the owner the error and wait. This applies to every step, always.

## How to work

- Follow the steps below one at a time. After each step run the checks, briefly say what changed and how to test it, then WAIT for approval.
- If a step is big, split it and confirm in between.
- If anything is unclear or has a real trade-off, ask with 2-3 options and a recommendation. Do not guess.
- Do not add features nobody asked for, or rewrite working code without a reason.
- Never put secrets in code. List what is needed in `.env.example`.
- Work inside WSL only. Never use Windows tools or paths.
- Commit under the owner's Git identity (set in this repo). No AI names, co-author lines or "Generated with" lines in commits.
- Edit template components instead of rewriting them. Before removing anything visible or useful (labels, icons, shortcuts, buttons), list it and get the owner's OK.
- Never invent assets. Icons, fonts and images are imported from their official source.

Checks: `npm run check:messages`, `npm run check`, `npm run typecheck`, `npm run build`. Development: `npm run dev`. Node version used: 26.15.1 (nvm).

### Steps

0. Clone the template, install, run it, remove the demo pages
1. AGENTS.md and languages (/id and /en)
2. App shell: adjust the template's sidebar and mobile menu, add the command menu if it is missing
3. Database, auth, first-user admin
4. Personal settings (build after step 5, owner's order: Users, then Roles, then Personal settings)
5. Users and Roles pages, including the forced password change (reuse the template's tables, kept in git at commit `8d7b52e`)
6. Tampilan page
7. Cadangan data page (moved: build it last, after the golf features)
8. Final check: mobile, both languages, permissions, all presets, backup then restore, production build, deploy to the VPS

## Stack

Use the latest stable versions. Check official docs, not memory. Prefer releases at least 7 days old.

- Next.js App Router, TypeScript strict, Tailwind CSS, npm
- shadcn/ui for all UI, including Sidebar, Command (cmdk), Sonner, Skeleton
- next-intl, React Hook Form + Zod
- Better Auth with its admin plugin, email + password
- SQLite (better-sqlite3) + Drizzle ORM, one database file on our own VPS. No Supabase, Vercel or other hosted backend services
- SQLite setup: WAL mode, foreign keys on, a busy timeout, short write transactions, versioned Drizzle migrations
- Lucide icons (`lucide-react`; `lucide-static` only for the browser tab icon; flags come from the template's `src/styles/flag-icons/flags.css`). Motion only where CSS transitions are not enough

Ask before adding any other dependency. Keep running costs as close to zero as possible.

## Hosting (our own VPS)

- Docker Compose with two services: the Next.js app (standalone output) and Caddy for automatic HTTPS. Run exactly one app instance, because SQLite and live updates depend on it. If the VPS already runs a web server, use that instead of Caddy.
- Before the first deploy, ask for the VPS operating system, RAM, disk, domain, and what else runs on it. Do not assume it is empty, and never change other sites on it.
- The database file must never be inside the public folder or reachable by URL.
- The database file and uploads live in a persistent volume on the VPS's local disk, so a redeploy never deletes them.
- Do not build on the VPS if RAM is low. Build the image elsewhere and pull it.
- Add a health check, automatic restart, log size limits, and a short README deploy and rollback guide.
- Local development needs only Node.js and npm, with a local SQLite file ignored by git. No Docker needed.

## Code rules

1. Reuse first: check existing components, then shadcn/ui, and only then create one.
2. Any UI pattern used twice becomes a shared component: PageHeader, DataTable, FormField, EmptyState, ConfirmDialog, SubmitButton.
3. No custom CSS files or classes, except theme variables in `globals.css`. Use Tailwind utilities mainly for layout. Put visual styles in component variants, not repeated class strings.
4. Use semantic colors only (`bg-primary`, `text-muted-foreground`). No hardcoded colors.
5. Never draw SVGs or generate images. Import icons from Lucide. For photos or backgrounds, suggest professional, licensed free sources and let the owner choose.
6. Keep files small, names clear and pages thin. No dead code.
7. Define navigation once in `src/config/navigation.ts`. Sidebar, mobile menu, command menu and role permissions all read from it.

Conventions: `@/` import aliases, Biome formatting, no `any`. Pages are Server Components; interactive parts go in the route's `_components/` folder. Inspect a component in `src/components/ui/` before using it (shadcn `radix-nova` style).

## Languages

- URLs use /en and /id. Default is id, whatever the browser language. A saved choice (cookie) wins.
- Text lives in `messages/en.json` and `messages/id.json`, grouped by page or feature.
- The owner controls translations manually: no auto-translation service or library.
- No hardcoded UI text, including errors, toasts and metadata. Never mix languages on one page.
- Keys are type-checked (`src/global.ts`), and `npm run check:messages` fails if the two files have different keys.
- The language switcher keeps the user on the same page.
- Use `Link`, `useRouter`, `usePathname` and `redirect` from `@/i18n/navigation`, not from `next`.

## Auth and roles

- Only a few admins and staff have accounts. Spectators never need to log in.
- Sign in, sign out, protected routes. No public sign-up.
- First run: if there are no users yet, show a one-time "create first admin" page. After that it is closed for good, on the server too.
- The first account is always admin, safe against two simultaneous requests. Later accounts are created by an admin on the Users page, with "user" as the default role.
- Users page (admin only): add, deactivate and search users, change their role, set a temporary password that must be changed at next sign-in. More than one admin is allowed.
- Roles page (admin only): create roles and tick which pages each role can view. For now, permissions only control page viewing.
- Check permissions on the server for every protected page and action. Hiding a menu link is not security.
- Always keep at least one admin. Admin access cannot be removed from the Users, Roles, Tampilan and Cadangan data pages.

How it works in the code:
- Every protected page calls `requirePageAccess(pageId)` from `src/server/session.ts`. Every protected server action must check access the same way.
- To add a page: add it to `src/config/navigation.ts` and it appears in the menu, the search and the Roles page. Set `adminOnly` for pages that no other role may ever open.
- `src/app/api/auth/[...all]/route.ts` exposes only sign-in and sign-out. Do other account actions in checked server actions.
- `src/server/db/auth-schema.ts` is generated by `npx auth@<better-auth version> generate --config src/server/auth.ts --output src/server/db/auth-schema.ts`. Do not edit it by hand.
- Migrations in `drizzle/` run when the server starts (`src/instrumentation.ts`).

## Personal settings

- For accounts: profile, password, language.
- Light/dark/system mode and text size, for themselves only. The admin can turn off these two.
- Visitors without an account can also change language, light/dark mode and text size from the header. Save these in a cookie.

## Appearance page "Tampilan" (admin only, applies to the whole site)

Shown first:
- 3 presets as large preview cards:
  - Standar (default): 100% text, default spacing
  - Mudah Dibaca: 125% text, spacious, high contrast, reduced animation. Note: "Disarankan jika banyak pengguna berusia lanjut"
  - Ringkas: 100% text, compact spacing
- Site name, logo, primary color (named palette plus custom hex, golf green as default)

Under a collapsed "Pengaturan lanjutan" section, grouped in cards:
- Brand: dark mode logo, favicon, font (5 highly readable fonts), corner style
- Layout: collapsible sidebar, content width, breadcrumbs on/off, footer text and links
- Readability: text size (100/110/125/140%), density (compact/default/spacious) for menus, forms and tables, high contrast on/off, animation (normal/reduced/off)
- Whether users may change their own light/dark mode and text size

A preset fills in the settings, and the admin can still change each one. Do not add other options.

Behavior:
- Live preview before saving: beside the form on desktop, behind a "Lihat pratinjau" button on mobile. Nothing changes for others until "Simpan".
- Sticky bar with Simpan and Batal while there are unsaved changes, and a warning before leaving the page.
- "Reset ke default" with confirmation.
- A one-line explanation under each field, in plain words. No terms like SPA, rem, CSS or radius.
- Every select shows its real current value.
- Choose readable button text color automatically, and warn if a color has poor contrast (WCAG AA).
- Success, warning, danger and info colors are fixed, so their meaning is always clear.

Technical:
- One typed settings object with safe defaults, validated with Zod, stored in the database, easy to extend later.
- Apply it through CSS variables and data attributes on `<html>`, rendered on the server so the wrong theme never flashes.
- Components read those variables. No per-component if/else for settings.
- Text size scales the root font size, so use rem-based sizes. Never disable browser zoom.
- No custom CSS field: it can break the site and is a security risk.
- Check admin permission on the server when saving. Validate uploaded file type and size. Do not accept SVG uploads.

How it works in the code:
- A custom main color gets its dark mode version automatically (same hue, brighter), or the admin chooses one. This is an owner request on top of the list above.
- People can only override `theme_mode` and `text_size` (`PERSONAL_KEYS`), and only while "allowPersonalDisplay" is on.
- Settings, defaults and presets are in `src/lib/appearance/settings.ts`. `html-attributes.ts` turns them into attributes and variables on `<html>`, and `globals.css` defines what those do.
- Use `--control-height`, `--cell-padding`, `--field-gap` and `--card-padding` instead of fixed heights, so the spacing setting works everywhere.
- The live preview is a frame showing `/appearance-preview`, so unsaved settings never touch the real page.
- Uploaded images are stored in the database (`image` table) and served by `/api/images/[id]`.
- Test every visual change in light and dark mode, on desktop and at 360px, with the "Mudah Dibaca" preset too.

## Data backup page "Cadangan data" (admin only)

Owner decision (wins over the list below): build this page last, after the golf features. The file holds golf data (tournaments, players, scores), not appearance or preference settings. Confirm the exact contents with the owner before building.

- "Unduh cadangan" downloads one JSON file with all app data (small images such as logos embedded): appearance settings, uploaded images, roles, page permissions, users' names, emails and roles. It has a format version and creation date.
- Never include passwords, sessions, tokens or secrets. Warn that the file holds personal data and must be kept private.
- "Pulihkan cadangan" restores from that file:
  1. Check file type, size, format version and contents on the server. Reject bad files with a clear message, and change nothing.
  2. Show a preview: backup date, and how many records will be added, changed or removed.
  3. Automatically save a backup of the current data first, and let the admin download it.
  4. Ask the admin to type a confirmation word.
  5. Restore in one database transaction: all of it succeeds, or nothing changes.
- The admin's JSON file is the main backup, so it must also be able to rebuild a fresh, empty site.
- A restore never deletes login accounts, changes passwords, or removes the last admin. Match users by email. Missing users are created without a password, and the admin gives them a temporary one from the Users page.
- Show "Cadangan terakhir: X hari lalu", with a gentle reminder to admins when it is older than 7 days.
- Record who made or restored a backup, and when.
- Each data type registers its own export and import in one shared place, so tournaments, players and scores can be added later without rewriting this page.

## UX

- Mobile-first: check at 360, 768 and 1280px. The sidebar becomes a drawer on mobile.
- Layouts must not break at 140% text on a 360px screen.
- Body text at least 16px, helper text at least 14px, both with WCAG AA contrast.
- Touch targets at least 44px. Do not rely on hover on touch screens.
- Every interactive element has hover, pressed, focus, disabled and loading states.
- Skeletons for loading, toasts for results, clear empty and error states.
- Ctrl/Cmd+K opens the command menu: pages the user can access, light/dark mode, language. Add a visible search button for mobile.
- Keyboard accessible, and respects reduced motion.
- Reference screenshots, if the owner attaches any, show the settings page of a past project. Use them only for the idea; do not copy the branding or add options that are not in this file.

## Golf decisions (from the owner)

- The app is sold per golf course: one installation is one course with many tournaments. Never build a list of courses.
- Course name, time zone (WIB, WITA, WIT), holes, tees and local rules are on the Lapangan page (`src/server/course.ts`). Use `getTimeZone()` for dates and times.
- The course has only par per hole and tee names. The owner decided that stroke index and distances are NOT used, also not for match play. Never add them back, even though the mind map lists them.
- Without a stroke index, a handicap can only be taken off a total, never spread over holes. Ask the owner how net Stableford and match play should work before building them.
- Handicap, tee and playing group belong to the player.
- A tournament must copy the holes when it starts, so later changes to the course never change old results.
- The course always has 18 holes. An event can last more than one day, so it has one or more rounds.
- Players and spectators see scores as public visitors, without signing in. Players never get accounts.
- Each event is either individual or scramble. Individual: one score per player per hole. Scramble: one score per team per hole. An entry on the leaderboard is one player or one team.
- "Best ball", "foursome" and "worst ball" are only an optional label on a scramble event, shown for information. They never change the scoring. The owner decided this, so do not add rules for them.
- System 36 is only for individual events.
- Tournaments are in `src/lib/tournament/` (options and form rules) and `src/server/tournaments.ts`. Rounds and divisions keep their id when an event is edited, so players and scores can point to them. When scores exist, removing a round or division, or going back to draft, needs an extra check.
- Players belong to one tournament (`src/server/players.ts`). Pasting from Excel is in `src/lib/player/import.ts` and is checked again on the server. Handicap ranges use the handicap rounded to a whole number (12.5 becomes 13), and +2 is stored as -2.
- In a scramble, players with the same team name form a team, and the team has one division.
- Playing groups belong to one round (`src/server/groups.ts`, automatic grouping in `src/lib/group/generate.ts`). A player is in at most one group per round, a group has at most 4 players, and a scramble team always stays together. Making or copying groups replaces all groups of that round, so it is blocked once that round has scores.
- Scores are entered by signed-in people whose role has the "Input skor" page. No QR codes or private links for score entry. The owner wants this kept simple.
- Scores are in the `score` table, one row per hole for a player or a scramble team, with who entered it last (`src/server/score-entry.ts`). They can only be entered while an event is running. `hasScores` in `src/server/scores.ts` stops other edits from removing entered scores: use it for every new action that could.
- Scores that could not be sent stay on the open page only, not after closing it.
- The public leaderboard is at `/leaderboard` (no sign-in, drafts hidden). `src/lib/leaderboard/calculate.ts` works out scores and `rank.ts` is the only place that decides the order. The server shares one calculation for 10 seconds, and open pages refresh every 20 seconds.
- Assumptions the owner's brother still has to confirm: System 36 has no maximum handicap; System 36 is worked out per round; net only counts complete rounds and takes the rounded handicap off once per round; a scramble has gross scores only; the leaderboard is ranked by nett (owner: THRU, GROSS and NETT side by side, no toggle), and people still playing have no position yet; once an event is finished, people who did not complete every round have no position.
- Visitors who open the site without signing in go to the leaderboard. Signed-in staff go to the dashboard.
- Ties for prizes: each event chooses how to break them (playoff, comparing the last 9/6/3/1 holes, lower handicap, or shared). Playoff is the default. The app only suggests; the Technical Delegate makes the final decision and can always choose the winner by hand. Record who decided, and when.
- "Technical Delegate" is a normal role made on the Roles page, not a role fixed in the code. It gets its power from access to the page where winners are decided.
- Validasi (`/dashboard/validation`): a card is compared with the paper card, corrected and locked (`src/server/validation.ts`). Locked scores cannot change. Winners (`src/server/winners.ts`, tie rules in `src/lib/leaderboard/awards.ts`) can only be confirmed when the event is finished and every complete card is locked. While winners are confirmed, cards cannot be unlocked. Signatures stay on the paper card.
- Assumptions to confirm: prizes are Best Gross for everyone plus three places per division (nett, or gross in a scramble), and one person may win in more than one category. Comparing the last holes for nett takes off the same share of the handicap.
- Playoff holes are not recorded yet: the Technical Delegate only chooses the winner.
- A playoff is stored as extra holes for the tied players or teams, separate from the round scores, so it can be shown on the leaderboard and TV screens later.
- Divisions: each event chooses between a handicap known beforehand and the System 36 result.

## Product goal (from the owner's mind map)

- Before the event: course setup (par, tee, local rules); players and pairing (handicap, division/category, tee time, shotgun start); formats (stroke play, System 36, Stableford, match play, playoff).
- Live score input: by phone, QR code or a tablet kiosk in the scoring area; score per hole, GIR/putts, penalties/OB; works offline, with paper cards as backup.
- Checking and officiating: compare digital scores with paper cards, signature and score lock; best gross and net; nearest to pin and longest drive.
- Display: live leaderboard, clubhouse TV, cut line; tournament logo, sponsor banners, white label; shareable link, hole-in-one alert.

## Later phases (context only, do not build now)

Tournament setup, live score input on phones, leaderboard, clubhouse TV display, score validation, sponsor branding, importing a player list from Excel or CSV.

### TV screens

- "Layar TV" page in the sidebar: permitted roles create screens. Each has a public, view-only link (/tv/CODE) and a QR code. No navbar cast button.
- The TV link is landscape only, for TVs, laptops and tablets. On phones it shows a short message and a button to the normal mobile leaderboard. On a tablet held upright it asks the user to rotate. Portrait mode may come later.
- Detect phones by touch input plus a short side under 600px, not by width alone, because some TV browsers report a small screen.
- The control page is separate and must work well on phones.
- Remote control from a phone: play, pause, next, previous, seconds per slide, slide order, focus on one slide, short announcement, connection status.
- "Buat link baru" replaces the link. The old one stops at once, including on screens already showing it.
- "Intermezzo" panic button: always visible, one tap, no confirmation. Instantly covers one or all screens with full-screen sponsor content, already loaded on the TV. It looks like a normal break, never an error. Scores keep updating behind it. Returning shows a preview first, then asks for confirmation.
- Optional with Intermezzo: also freeze the public leaderboard at its last correct state.
- Use Server-Sent Events for live updates to TV screens and the control page, and normal requests for control actions. No separate WebSocket server unless there is a proven need. Make sure the web server does not buffer these connections.
- The public leaderboard on phones refreshes from a cached page every 15-30 seconds, so many spectators do not overload the VPS.
- The database stores each screen's current state, not only commands, so a TV recovers after a refresh or lost connection.

### Golf data

- Structure: optional series > tournament > one or more rounds > playing groups (up to 4 players) > scores per hole.
- A typical event: 1 day, about 150 players, par 72, System 36, shotgun start, groups named 1A, 1B, 1C.
- Divisions and handicap categories are separate from playing groups. The owner decided: on the site a playing group is called "Flight", and a division is never called that. In the code it stays `playingGroup`.
- Tied players share a position (T4, T4, T4, then 7). Ranking comes from one shared function, so every page shows the same order.
- Award names include their division. An event shows "Live" only while it is running.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
