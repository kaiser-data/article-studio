# Handoff: editorial calendar cleaned up, Hack Day drafts ready, Thu 19 Nov 2026 (written ~21:30)

Follows `handoffs/HANDOFF-publishing-2026-11-13.md`.

## Goal
The calendar had become noise: 40 open rows, half of them weeks dead. Marty went through all of them on a checkbox page (`aufraeumen-2026-11-19.html`) and decided each one. The calendar now holds only what is meant to go out.

## State right now
- `node scripts/check-calendar.js`: **26 findings, 0 overdue** (was 53). What remains:
  - ~16 × "posted, aber keine live_url". Needs Marty to paste the LinkedIn URLs.
  - ~10 gate or date warnings on rows that are already `skipped` (alt text, length, publishDate). Noise; the checker still gates skipped rows.
  - Kitsune MCP: status review, but the article files don't exist.
- `redaktionsplan.html` rebuilt. Next slot: **Fri 20.11. ~19:00, Hack Day photo post**.
- Committed on branch `cleanup/redaktion-2026-11-19`: calendar, this handoff and the plan page. `articles/` is gitignored, so frontmatter changes live only on disk.

## Decisions from the cleanup (Marty, 19.11.)
- **Posted:** Hack Day "2 days to go", "Tomorrow", "Final call" (rows added); BRM 9.11. WA recap; Reaction Dynamics; Stripe × Supabase (row added, date unknown).
- **Skipped (⛔️ Aufräumen 19.11.):** Hack Day Prizes and Last Call; all open BRM rows from 24.8. to 9.11. (reminders, agendas, recaps, website recaps, consent rollouts); "Frisches Material"; orphan drafts BRM 12.10. event + share and mloda grant feed (⛔️ comment in the article).
- **Pipeline (kept):** mloda impact article (date removed, text is ready), KI unter der Lupe #1 (date removed), Apart Digital Minds (date removed), and the undated queue: FraudMind, meet2invoice (article draft now linked), Kitsune, Agenten & Preise, Nullcard, GLiNER2, Soteria, Sayproof, 9+ hackathons, both mloda Medium pieces, cleandrive, BRM 12.10. website recap. Dated rows that stay: Hack Day photo 20.11., Hack Day recap 23.11., BRM 23.11. series, Science & Startups 1.12.
- New standing rule (memory `past-occasion-posts-skip`): event-bound posts whose occasion has passed get skipped without asking.

## Hack Day drafts (new, status drafting)
- `articles/hackathons/2026-11-20-aibuilders-hackday/photo-of-day/article.md`: short post for Fri evening before demos. Gaps: head counts, one real moment, the photo + alt text.
- `articles/hackathons/2026-11-20-aibuilders-hackday/recap/article.md`: Mon 23.11. 08:00, review Sun 22.11. 20:00. Gaps: winners per track (4 tracks), Mozilla challenge, head counts, Luc + Arthur surnames, photo credit, the ask. The checklist is in the HTML comment at the top.
- Names come from Luma or the judging sheet, never from dictation. Use group photos and no faces without consent.

## Next steps
1. Fri 20.11.: fill the photo post gaps, pick a photo, post ~19:00, then set it to posted and add its URL.
2. Collect winners + full names + photos during judging. That fills the recap.
3. Sun 22.11. 20:00: review the recap and run the gates (`node scripts/measure-post.js`).
4. Whenever there's time: paste the missing LinkedIn URLs and pick the next queue item (mloda impact is the only one with a finished text).
5. BRM 23.11. rows are still in the plan, but Alexandra usually does these herself (memory `brm-alexandra-owns-events`). Confirm with Marty before preparing anything.
