# AlbumRate redesign: handoff for Claude

This folder is a redesign of https://albumrate.netlify.app, built locally against **fake data**.
The job still to do is merging it with the production app. Search the code for `IMPORTANT (MERGE)`.

Confirm with the user before deploying, touching the live database, or running any SQL.

**Scope:** work on the frontend only. The person receiving this owns the backend (database, security rules,
auth settings, voting storage). The backend sections below are notes for that work.

## Layout
| Path | What it is |
|---|---|
| `site/` | The current version. Only this folder gets merged |
| `site/index.html` | New landing page (`landing.css`, `landing.js`, `title.js`) |
| `site/app.html` | The production app, restyled. In production it is `index.html` |
| `site/theme.css` | Shared tokens, header, buttons, footer |
| `site/scorelab.css` | Styles for the score calculator (app page styles are inline in `app.html`) |
| `site/prox.js` | Buttons light up as the pointer approaches. The user does not want them to move |
| `site/glass.js`, `liquid-glass.js` | Header glass. MIT, github.com/deepika-builds/liquid-glass; keep the LICENSE file |
| `site/funnel.js` | Score calculator and the "sign in to vote" card in the app |
| `site/mock-supabase.js` | Fake backend. Do not deploy |
| `site/covers/` | 20 album covers plus `list.js` |

Preview from this folder: `python3 -m http.server 8081 --bind 127.0.0.1 --directory site`

**Palette:** dark gray page, black footer, purple / magenta / blue accents; tokens are in `site/theme.css`.
Buttons light up near the pointer but must not move.

The app code in `app.html` started from a download of the public site. Treat the real production
source as the truth, since it may be newer.

## Connect the real database
1. In `app.html`, replace `<script src="mock-supabase.js"></script>` with:
   ```html
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"></script>
   <script src="config.js"></script>
   ```
2. Use production's `config.js` (URL and publishable key only; never a service_role or secret key).
3. Delete `mock-supabase.js` from what gets deployed.

At the time of writing, the `sb.from(...)` and `sb.auth...` calls in `app.html` matched the downloaded
original. Tables used: `profiles` (id, name), `albums` (user_id, album, artist, best, worst, note,
impact, streak, vibe, song, goose, classic, no_skips, cover), `comments` (id, list_owner, author,
body, created_at), `admins` (user_id). The real schema and row-level security rules have not been seen.

## Merge checklist
- [ ] **Compare first.** Diff production's `index.html` against `app.html` and carry any newer changes into `app.html`.
- [ ] **File names.** Decide: landing at `/` and app at `/app.html` (current design). Links assume this.
- [ ] **Old links.** `/#me`, `/#scoring`, `/#list-...` used to open the app. Add a small script at the top of the landing page that sends those hashes to `app.html`.
- [ ] **Auth emails.** `signUp` passes no redirect, so confirmation links probably go to the Supabase Site URL, which would now be the landing page. Check that setting, or pass `emailRedirectTo` pointing at `app.html`.
- [ ] **`covers/` folder.** The app accepts saved covers of the form `covers/name.jpg`, so production may have its own `covers/` folder. Merge the two; do not overwrite it. Check for name clashes.
- [ ] **Cover rights.** The 20 covers were downloaded from Apple's iTunes search for design work. Get the user's decision on rights before publishing them.
- [ ] **Name.** Header says "AlbumRate", app heading says "Album Rankings". Ask which.
- [ ] Test sign up, sign in, add/edit/delete album, comments, import, cover lookup and story image against a test Supabase project, not production data.

## Voting (not built; backend is the friend's job)
**What the user wants "Album of the Day" to be:** the backend picks a random user's top-ranked album each
day, and visitors rate it and leave an opinion. The current frontend does NOT do this yet: it rotates
through `covers/list.js` by date, with thumbs only and no opinion box.

A thumb stores `{file, vote}` in `sessionStorage.pendingVote` and opens `app.html#me`; `funnel.js`
shows a card, and after sign-in says the vote was not saved. Nothing reaches the database.

## Known gaps
- Scores display "/55" but the song streak allows up to 100.
- The landing header says "Sign up / Sign in" even when signed in.
- Landing copy says lists are readable by anyone; verify against the real security rules.
- Header refraction is Chromium only. Safari, Firefox and a real phone are untested.
- The app's 31 feature checks were run before several restyles, not since.
