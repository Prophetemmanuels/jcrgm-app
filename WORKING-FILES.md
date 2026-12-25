# JCRGM — Working Files Register (remember these)

Canonical working copies live in the workspace ROOT (`/home/user/`).
Files in `uploads/` are the user's original uploads — superseded by the root copies.
Always update the root copies, keep this register current, and regenerate
`JCRGM-Working-Files.zip` whenever a working file changes or is added.
Keep all files in the SAME folder when deploying (index.html links to the
tab pages by filename; tab pages link back to `index.html`).

Last updated: 25 Dec 2026

## Working files (received, updated, deliverable)

1. **index.html** — Main screen (home). Tiles link out to portal tab pages;
   in-page tabs: Event Music Manager, Official Document Stamper,
   Transport & Logistics Desk (Request / Guide / Board), Tithes section,
   Sunday programme section. Every in-page tab has "← Back to Main Screen".
   Marks portal-tile clicks (`jcrgm-from-index`) so tab pages can return here.
2. **crossover.html** — Allnight & Crossover programmes. New Year theme/scripture entered in the "Enter the New Year Theme & Scripture" panel now syncs to ALL phones via the same Supabase table as Church Management (`jcrgm_mgmt_records`, collection `crossoverNewYearTheme`, record_id = crossover year): Save publishes; other phones fetch on load and every ~20s while open (also on reconnect/tab visible); last-write-wins by `_updatedAt`; unsaved typing is never overwritten; localStorage stays as the offline copy and older local-only saves migrate up automatically.
   Manual New Year theme + scripture entry (saved in browser), scripture
   reference auto-fills the KJV quote, 1-minute alert at 23:58:50,
   midnight countdown popup highlights theme/scripture,
   Second Preaching title in the Crossover programme
   (“<saved theme> in the New Year”) follows the saved theme too —
   live on typing/Save, on sync from another phone, and baked into
   downloads (fixed 25 Dec 2026: it was hard-coded text stuck on the
   “Empowered for Greater Works” default),
   NOW highlight by DATE + TIME (25 Dec 2026): the programme item live
   at the current date/time is highlighted with a ▶ NOW badge —
   Crossover only inside 31 Dec 19:30 → 1 Jan 05:00 (auto-opens that
   programme on the night and scrolls the live item into view once);
   Allnight follows the overnight 19:30–05:00 window on any date
   (no fixed date on the page); re-checks on tab refocus/visible;
   downloaded programmes strip the live badge and re-highlight
   themselves when opened at the right date/time; programme order adjusted 25 Dec 2026 — 20:10 Intercession, 20:40 Praise & Worship
   (description written for praise & worship time), 21:10 Prayer Band leading
   repentance prayers with the heading “Corporate Repentance & Cleansing” left
   the same, 21:30 Individual/Group Ministrations & Presentations, 21:50–22:10
   Scripture Reading & Introduction of the Word, 22:10–23:30 First Preaching
   (badge and description adjusted to 1h20), 23:30 Mass Prayers as Church
   (“Prayerline” removed from the Phase 3 heading), 00:50 Offering & Praise,
   02:00–02:20 Word Charge preparing for main preaching, 02:20–04:35 Bishop
   Ministering (saved-theme span on its title), 04:35–04:45 Prayerline &
   Anointing Session, 04:45–05:00 Victory Praise then programme done
   (Allnight programme untouched),
   floating ← Back to Main Screen button.
3. **Church Calendar.html** — Liturgical & Public Calendar.
   Women Sunday / Youth Sunday separated (Youth moves to the next Sunday
   on a clash), floating ← Back to Main Screen button.
4. **JCRGM_Church_Management_Prayer_Center.html** — Church Management &
   Prayer Center (linked from the "Church Management" tile in index.html).
   Added 22 Dec 2026 (user-uploaded). Floating/existing
   "← Back to the list" is internal; added a gold
   "← Back to Main Screen" button in the sticky topbar (always visible).
5. **jcrgm-back-button.js** — Drop-in floating ← Back to Main Screen button
   for portal tab pages: add `<script src="jcrgm-back-button.js"></script>`
   just before `</body>`. Keep beside index.html.

## Download pack

- **JCRGM-Working-Files.zip** — contains EVERYTHING: the 4 HTML files above + jcrgm-back-button.js + this register (WORKING-FILES.md).
  Regenerate after every change to any working file.

## Portal pages linked from index.html — NOT yet received (no working copy yet)

These are linked in index.html but have not been uploaded, so they cannot be
edited or included in the pack until the user sends them (or the drop-in
`jcrgm-back-button.js` line above is added to each by hand):

- membership.html, membership_admin.html, join-jcrgm.html, images.html
  (View Members)
- JCRGM_Church_Constitution.html
- visitors-welcome.html
- jcrgm-support-team.html
- jcrgm_ministry_attire.html, ministry-workers.html
- JCRGM_Service_Schedule_Router.html, Prophets Office.html
- JCRGM_Bible_Institution.html, JCRGM LIBRARY.html
- JCRGM_Complete_Biblical_Prophetic_Training_Guide.html
- prophets_daily_prayer.html, master-study/index.html, full_bible_plan.html
- fasting-programme.html, prayer.html, ministry-growth.html

## Rules for future work

- Treat the root copies above as THE working files; never edit the
  `uploads/` originals in place.
- Every tab page must have a working ← Back to Main Screen function.
- After editing any working file: syntax-check it, update its notes above,
  and rebuild JCRGM-Working-Files.zip.
