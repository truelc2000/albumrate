# AlbumRate


To look at it, from this folder run:
  python3 -m http.server 8081 --bind 127.0.0.1 --directory site
then open http://127.0.0.1:8081

It runs on FAKE data (site/mock-supabase.js). It is not connected to your database.

Before putting it live:
- Follow CLAUDE.md ("Connect the real database" and "Merge checklist"). Do not just upload this folder
  over your site: app.html would replace your app and still use fake data.
- Album of the Day is a placeholder. It rotates through the sample covers and votes are not saved.
  The idea: pick a random user's top album each day and let people rate it and leave an opinion.
- The album covers in site/covers were downloaded from Apple's iTunes search for design work.
  Check you have the right to use them before publishing.
- site/liquid-glass.js is MIT licensed; keep its LICENSE file.
