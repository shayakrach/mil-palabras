# Mil palabras – project notes

Offline flashcard app for the ~1,000 most common Spanish words. Owner: Shay. Used on his Android phone in Chrome.

## Files
- `index.html` – the whole app (HTML, CSS, JS in one file). Word list is the `RAW` array (`"spanish|english"`, ordered by frequency, exactly 1,000 entries, no duplicates).
- `index.html` also holds `EX`, one simple example sentence per word (`"spanish|english"`, same order as `RAW`, written by Claude in v1.22.0; the Check validates 1,000 entries and that each contains its word).
- `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png` (round icon on a transparent background, purpose `any`), `icon-maskable-192.png`, `icon-maskable-512.png` (full-bleed peach, purpose `maskable`; Android crops it to a circle) – make it installable (PWA) and offline.
- `tools/check.js` + `.github/workflows/check.yml` – the **Check** GitHub Action on every PR and push to `main`: fails if `RAW` isn't exactly 1,000 `spanish|english` entries or has duplicates, the three version numbers disagree, a PR changes app files without a version bump, the inline scripts or `sw.js` don't parse, or `manifest.json` isn't valid JSON. Run it locally with `node tools/check.js --base origin/main` before pushing.
- `sentences/` – the sentence files, kept apart from the app: `index.json` (`{"files":[...]}`) lists them, each file is `{"sentences":[...]}`. Adding a sentence file is not an app change: no version bump. `sentences/starter.json` holds the three starter sentences that used to be built into the HTML.
- `tools/drive-backup-tunnel.gs` – **no longer used since v1.3.0**. The old Google Apps Script tunnel to Drive; kept until Shay approves deleting it (twice).

## Versioning (same scheme as musiclingo)
The app version (`vMAJOR.MINOR.PATCH`, currently **v1.23.1**) lives in three places that must always match:
1. `index.html` `<title>` – `Mil palabras v1.23.1`
2. `index.html` header badge – `<span class="ver">v1.23.1</span>`
3. `sw.js` `VERSION` – `'mp-v1.23.1'` (the cache name; changing it is what makes installed phones fetch the new app)

Bump all three in the same commit, on **every** commit that changes `index.html`, `sw.js`, `manifest.json` or the icons:
- new feature or behaviour change → MINOR (v1.1.0 → v1.2.0)
- small fix or removal → PATCH (v1.2.0 → v1.2.1)
- notes-only commits (`CLAUDE.md`, `README.md`) → no bump, no version in the subject.

Musiclingo once left its cache name unbumped for ~8 releases and phones kept running old code, which is why the cache name is tied to the app version here.

## Hosting (done 2026-12-01)
- Public repo: https://github.com/shayakrach/mil-palabras (branch `main`).
- Live app: https://shayakrach.github.io/mil-palabras/ (GitHub Pages from `main` / root; `.nojekyll` keeps Pages from running Jekyll).
- Shay moves from his old local-file copy by: saving a backup there, opening the live URL in Chrome on Android → ⋮ → Install app, and restoring the backup once in the installed app.
- The address never changes, so merging to `main` updates his installed app and keeps his progress (see Versioning).

## Commits and branches
Follow musiclingo:
- Work on a `claude/<short-topic>` branch, push it, and open a pull request to `main`; Shay merges it.
- Subject: short and imperative, with the new app version in brackets, e.g. `Add audio for sentences (v1.2.0)`.
- Body: what changed, why, and how it was checked (e.g. in the browser), then the `Co-Authored-By` line.

## How the app works
- Look (v1.5.0, inspired by the Bartender Club app Shay showed): cream page (espresso in dark mode) with a faint pattern of line icons, soft white cards with big rounded corners, peach primary buttons with dark text, outlined rust secondary buttons, Oswald uppercase wordmark next to the round app icon. Dark mode follows the phone setting.
- Layout: the page is only the practice screen – logo + progress, the card, answer buttons and, above the card, one **Words / Sentences** switch (v1.20.0; before that two pills with pop-up lists – the mode and words pills are gone, the deck and the sentence level are only in the menu's Settings) – plus a round menu button (≡) at the top right of the header (v1.10.0; Shay found the old floating bottom bar not nice), which opens the menu. The menu (v1.19.0, replaced the tab bar Shay disliked – "it should be a menu") is a modal `<dialog>`, full screen on phones (`100dvh`, so Chrome's address bar never cuts off the bottom – Shay saw it cut), a centred 600px panel from 640px wide. It opens on a home list of four rows (icon, name, one line of what's inside; the Backup row shows the last-backup status): **Settings** (direction, which words, sentence level; called Practice until v1.20.0 – Shay found Practice opening only settings weird), **Words** (search + list, only rendered while open), **Progress**, **Backup**. A row opens its section with a Back button and the section name in the header; Back returns to the list with focus on that row. The backup reminder opens the Backup section directly. Esc, the close button or a tap outside closes it and focus returns to the button that opened it; practice shortcuts are off while it is open.
- Modes (v1.20.0, Shay: "just adaptive"): only **Words** and **Sentences**; no Flashcards / Multiple choice choice. Words picks the card type by the word's step: new or step 1 → multiple choice (four options, then the "Did you know it before you saw the options?" question); step 2 (last before learned) and reviews of learned words → recall flashcard (Show answer, then "How did you do?" with Missed it / Barely / Knew it – renamed in v1.20.1 from Again / Hard / Knew it, which Shay found unclear; the logged results are unchanged: Missed it = wrong, the other two = knew). Word answers log `extra.fmt` = `options`|`recall`. A saved `cards`/`quiz` mode loads as Words; old log rows keep their old `mode` value. Directions: Spanish→English and English→Spanish. Decks of 100.
- Spaced repetition in 6 boxes (gaps 0, 1 min, 5 min, 1 h, 1 day, 30 days). "Learned" = box ≥ 3.
- Multiple choice, last step before learned (v1.6.0): when a word is in box 2 (one right answer from learned), it is asked without the four options – Show answer, then Again / Hard / Knew it, like a flashcard, with a note saying why. Only Knew it makes it learned. Shay asked for this so recognising the answer among four options doesn't count as knowing it.
- Multiple choice, after a right pick (v1.17.0, replaced the "I needed the options" tick of v1.7.0–v1.16.0, which Shay found unclear): since v1.21.0 (Shay found two equal buttons unclear and wanted the automatic move to the next word) the card stays with a big **I knew it** button (word moves forward, counts as knew; key K/1), a 6 s bar that fills left to right (v1.21.1: was a 3 s bar that drained – too fast, Shay wanted the opposite direction and more time) and a small "Not sure, next word" (key O/2). Doing nothing for 6 s counts the same as Not sure: graded like Hard, the word stays at its step (or goes from new to learning), counted as "from options", and the next word comes by itself. Logged as `selfRated` = `knew` / `options` / `timeout`. Wrong picks still auto-advance after 4 s.
- Answer counts per word (v1.7.0) in progress `stat`: `{index: {k: knew, o: from options, w: wrong, d: didn't know}}`. Flashcards/recall: Again = wrong, Hard/Knew it = knew; Don't know = didn't know. Sentences aren't counted. Shown under each word in the Words tab; the **Tricky** filter lists words with wrong + didn't know ≥ 2 and more than knew.
- Multiple choice colours: your right pick turns green; a wrong pick turns red and the right answer green; "Don't know" marks the right answer with a saffron outline (not green, which Shay found confusing).
- Hear it: a round speaker icon under the word, shown on every card in every mode and direction (v1.13.0, Shay asked) (no text, `aria-label`), uses the phone's Spanish voice. In the card's top-right corner a small **Auto** switch (v1.9.0, compact since v1.12.0; the card's top-left shows the word number and a coloured status badge (v1.14.0): New (peach), Learning with 3 dots for the steps to learned (saffron), Learned (green); key A, saved in UI state as `auto`): on = each card's Spanish is read aloud once by itself – when the card appears if the question is Spanish, otherwise when the answer shows; off = only when you tap the speaker. Turning it on also reads the current word if its Spanish is on screen.
- Correct answer: auto-advance after 0.7 s. Wrong answer or "Don't know": show the correct answer for 4 s, then auto-advance (Next skips the wait). Shay asked for exactly this.
- No suspend feature (Shay asked to remove it).
- Search ranks exact matches first, then whole-word, then partial; ignores accents. Word-list filters: All / New / Learning / Learned / Tricky.
- **Progress tab** (v1.15.0): three tiles (learned / learning / new), a streak + answers-today line, a "Words learned" line chart (from `days`), an "Answers, last 14 days" stacked bar chart (from `log`; knew blue, wrong orange, from options aqua, didn't know yellow – validated with the dataviz palette checker, legend with totals, tap a bar for numbers) and a learned/learning bar per deck. Until there are 3 days of real history, each chart shows clearly labelled **sample** data (Shay said made-up data is fine for now); real data replaces it by itself.
- Data for analysis (v1.16.0; Shay wants every behaviour recorded, the way a language-learning researcher would): `st.log` is one row per event, columns in `LOGF` = `time (ms), session, event, dir, mode, deck, item, result, stepBefore, stepAfter, responseMs, sinceLastMs, audioPlays, extra`. Events: `answer` (item = word index or sentence text; result k/o/w/d; responseMs from card shown to answer; sinceLastMs since the item was last seen; audioPlays; extra: grade, revealMs, recall, tick, the wrong option `picked`, the wrong text `typed`), `audio` (speaker tapped), `next_early`, `settings` (mode/dir/deck/level/auto changed), `open`, `hide`, `show`, `backup`, `reset` (older logs may also have `restore`, removed in v1.19.0); reset keeps the log and sentences. Backups are format `v:4` with `logFields`. It's a text file for now; Shay plans a proper database later.
- **Each direction has its own progress** (v1.16.0, Shay asked): `st.dirs.es` (Spanish → English) and `st.dirs.en` (English → Spanish), each `{box, seen, sbox, sseen, stat, days}`; the code reads the current one through `P()`. Switching direction starts from that direction's own progress (English → Spanish started at zero; all progress before v1.16.0 became Spanish → English). The direction is changed only in the menu's Practice tab (the ES → EN pill on the main page was removed: he rarely switches). Backups keep `learned`/`learning` (Spanish → English, for the weekly sentences) plus `byDirection`.
- Progress in `localStorage` key `milpalabras-v1`: `{dirs: {es, en}, sent, log}` (`sent` = sentences loaded from files). UI state in `milpalabras-v1-ui`.
- Backup tab (v1.11.0; Shay found GitHub too complicated, so the app no longer uses it): one status card – green/saffron dot, "Last backup 3 days ago" or "No backup yet", sentence count – and one **Back up** button. It opens Android's share sheet with `mil-palabras-backup-YYYY-MM-DD-HHMM.txt` (the time was added in v1.23.1 so two backups on one day never share a name and Drive can't replace one) (JSON inside; .txt because Chrome won't share .json files) and Shay picks Drive → `05 Language Learning/Mil palabras/Backups/`; without file sharing it downloads the file. The time of the last backup is in `localStorage` key `milpalabras-v1-backup`. When there is progress and no backup for 7 days, a saffron reminder button shows on the practice screen and opens the Backup tab. "More options": load a sentences file, Reset. **No restore in the app** (removed in v1.19.0, Shay's call: he only backs up, and restoring is done by Claude from the Drive backup). The backup includes plain `learned` / `learning` word lists and `appVersion`.
- Auto-backup to GitHub (v1.3.0–v1.10.0) was removed in v1.11.0. Shay's private repo `shayakrach/mil-palabras-progress` and the token saved on his phone (`milpalabras-v1-github`) were left as they are (he chose to keep them); nothing reads or writes them any more except the weekly task's one-off fallback.
- New sentences (v1.11.0): on opening and when back online the app fetches `sentences/index.json` and every listed file it hasn't loaded yet (names kept in `milpalabras-v1-sentfiles`), adds them to progress, and stays on the current card. After a reset it loads them all again (duplicates skipped). `sw.js` never caches `sentences/`.

## Quality bar (Shay's checklist – check every change against it)
On mobile
- No sideways scrolling and nothing spilling off the screen, at 375px and with text at 200%.
- The menu is the mobile navigation; keep the practice screen to about one phone screen.
- Every button and field at least 44px tall.
- The layout stays intact when the text is enlarged (check with 200% zoom at 375px).

Every state
- Loading, empty and error states each get a proper message (e.g. "No words here", "Uploading…", upload failures).
- Every button has hover (mouse only), pressed and disabled looks; buttons are disabled while their action runs.
- Form errors appear right under the field (`fieldErr(id,msg)` + `aria-invalid`), plus submitting, success and failure messages.
- Modals, tab switches and the card change have short transitions, turned off for prefers-reduced-motion.

Use it like a real user
- Click through the core flows end to end: practise in every mode and direction, Don't know, open each menu section and go back, load sentences, Back up (share to Drive), Reset.
- No buttons that do nothing and no broken links.
- Everything works with just a keyboard, with visible focus, and focus is never lost after an action.

## Sentences
- Forgiving lapses (v1.23.0, decided with Shay: "2 and step 2"): a miss (Missed it / Don't know / wrong) on a learned word (step ≥ 3) is a lapse, counted per word in `lapse` (per direction). Before the limit it stays learned at step 3 and is due again in about an hour; at the limit (`lapseX`, default 2, set in Settings → Forgive misses, 1–5, kept in UI state) it goes back to Learning at **step 2** (recall, no options) and the count resets. The count also resets after a right answer at step ≥ 4 (a gap of a day or more) made without a clue. Logged: answer rows get `extra.lapse` / `extra.demoted`, plus an event `demote` (item = word index, `extra.lapses`, `extra.limit`); `settings` rows include `lapseX`. Words only, not sentences.
- The clue box shows only the sentence (no explanation text); the right-pick note with a clue is just "Right!".
- The header shows what you are practising (v1.22.1, Shay: "I will feel blind"): with a batch of 100 words chosen in Settings the sub line reads `Only words 101–200 (batch 2 of 10)` and the count/meter are for that batch; with a sentence level it reads `Sentence practice · Easy · N sentences` and counts that level. The daily snapshots for the Progress charts still use all words.
- Word clue (v1.22.0, Shay: "a question mark… it means I needed a clue"): words (not sentences) have a round **?** button next to the speaker (key H) that opens the word's example sentence from `EX` in a small box on the card (Spanish with the word in bold; the English translation only after the answer, and in English → Spanish the English sentence is the clue). Opening it **before** answering = a clue was used: the word's step can rise to 2 at most, never to learned (`rec()` caps it at `max(2, step before)`); a right option pick then skips the "I knew it" question and shows that it stays at its step; a clue counts in `stat[i].c`, the log row has `extra.hint:1`, and the first open logs event `hint` (item = word index, `fmt` options|recall). Opening it after the answer is free.
- The three stat tiles (new / learning / learned) under the card were removed in v1.21.0 (Shay: they told him nothing the header didn't). The header now reads `41 / 1000 learned · 93 learning` (sentences in Sentences mode); the full numbers are in Progress.
- Review after a miss (v1.20.0, Shay is data driven): when a sentence is answered Don't know or Missed it, the answer shows and a panel asks "What tripped you up?" – tap the Spanish words (and/or "The structure"), then Save or Skip. Logged as event `sentence_review` (item = sentence ID, result `problem`/`none`/`skip`, extra `words`, `ids` = word indices found in the 1,000 list, `structure`), and counted per word in `sprob` (per direction; `*` = structure); the Progress tab's Sentences card lists the top 5.
- Sentence IDs (v1.18.0): each sentence gets a fixed ID `S1`, `S2`, … when it arrives (stored in `st.sent[].id`; older ones numbered in order on load). The card corner shows `S12 · Easy`; log rows use the ID as `item`; answer counts per sentence are in `sstat` (by ID) and a daily sentence snapshot in `sdays`, both per direction.
- Sentences mode looks different (v1.18.0, Shay asked to be aware he's in sentences): aqua card border, meter and mode pill, the header reads "Sentence practice · N sentences" and "x / N sentences learned". The Progress tab has a Sentences card (learned / learning per level and the knew / wrong / didn't-know totals).
- No sentences are built into the HTML any more (since v1.11.0); they all come from `sentences/`.
- New sentences arrive by themselves once a sentence file is on `main` (or Backup → More options → Load sentences file). Format: `{"sentences":[{"es","en","level":"easy|medium|hard","words":[]}]}`. Duplicates (same `es`) are skipped. Sentence progress is keyed by the Spanish text.
- Levels: easy = only learned words; medium = mostly learned + 1–2 learning words; hard = more learning words, at most one not-yet-started word, longer/richer grammar.
- Sentence files are made by the weekly scheduled task "Mil palabras – weekly sentences" (Sundays 9:00, on Shay's computer) using the `mil-palabras-sentences` skill: it reads Shay's newest backup in Drive `05 Language Learning/Mil palabras/Backups/`, writes `sentences/sentences-YYYY-MM-DD.json`, adds it to `sentences/index.json` on a `claude/sentences-YYYY-MM-DD` branch (in a separate git worktree) and opens a pull request; Shay merges it.

## Rules from Shay
- Keep the app offline and a single page.
- Never delete anything without his explicit approval, given twice.
- Number questions when asking him questions.
