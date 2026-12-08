# Mil palabras – project notes

Offline flashcard app for the ~1,000 most common Spanish words. Owner: Shay. Used on his Android phone in Chrome.

## Files
- `index.html` – the whole app (HTML, CSS, JS in one file). Word list is the `RAW` array (`"spanish|english"`, ordered by frequency, exactly 1,000 entries, no duplicates).
- `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png` (round icon on a transparent background, purpose `any`), `icon-maskable-192.png`, `icon-maskable-512.png` (full-bleed peach, purpose `maskable`; Android crops it to a circle) – make it installable (PWA) and offline.
- `tools/check.js` + `.github/workflows/check.yml` – the **Check** GitHub Action on every PR and push to `main`: fails if `RAW` isn't exactly 1,000 `spanish|english` entries or has duplicates, the three version numbers disagree, a PR changes app files without a version bump, the inline scripts or `sw.js` don't parse, or `manifest.json` isn't valid JSON. Run it locally with `node tools/check.js --base origin/main` before pushing.
- `tools/drive-backup-tunnel.gs` – **no longer used since v1.3.0** (the app backs up to GitHub instead). The old Google Apps Script tunnel to Drive; kept until Shay approves deleting it (twice).

## Versioning (same scheme as musiclingo)
The app version (`vMAJOR.MINOR.PATCH`, currently **v1.10.0**) lives in three places that must always match:
1. `index.html` `<title>` – `Mil palabras v1.10.0`
2. `index.html` header badge – `<span class="ver">v1.10.0</span>`
3. `sw.js` `VERSION` – `'mp-v1.10.0'` (the cache name; changing it is what makes installed phones fetch the new app)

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
- Layout: the page is only the practice screen – logo + progress, the card, answer buttons, stats and a one-line summary (`Flashcards · ES → EN · Words 1–100  Change`) – plus a round menu button (≡) at the top right of the header (v1.10.0; Shay found the old floating bottom bar not nice), which opens the menu on the last tab used. The menu is a modal `<dialog>` (drops down from the top on phones, centred 600px panel from 640px wide) with three tabs: **Practice** (mode, direction, words, sentence level; also opened by the summary's Change), **Words** (search + list, only rendered while that tab is open), **Backup** (v1.10.0, simplified at Shay's request: one status card – coloured dot, "Backed up · last backup 2 min ago · N sentences" / "Backup didn't work" / "Not backed up" – with one main button, Back up now or Turn on auto-backup (which shows the repo/token form); everything else is folded under "More options": save/restore a backup file or pasted text, load a sentences file, change repo or token, turn off, and Reset under "Start over"; Copy backup and the separate Sentences tab were removed). Esc, the close button or a tap outside closes it and focus returns to the button that opened it; arrow keys switch tabs; practice shortcuts are off while it is open.
- Modes: Flashcards, Multiple choice, Type it, Sentences. Directions: Spanish→English and English→Spanish. Decks of 100.
- Spaced repetition in 6 boxes (gaps 0, 1 min, 5 min, 1 h, 1 day, 30 days). "Learned" = box ≥ 3.
- Multiple choice, last step before learned (v1.6.0): when a word is in box 2 (one right answer from learned), it is asked without the four options – Show answer, then Again / Hard / Knew it, like a flashcard, with a note saying why. Only Knew it makes it learned. Shay asked for this so recognising the answer among four options doesn't count as knowing it.
- Multiple choice, "I needed the options" tick (v1.8.0, flipped from v1.7.0's "I knew it from memory" at Shay's request): a round tick button above the options (key O). Tick it before picking if the answer only came from seeing the options. Right without the tick = knew it (word moves forward); right + tick = "from options" (graded like Hard: the word stays at its step, or goes from new to learning). A note under the card explains this.
- Answer counts per word (v1.7.0) in progress `stat`: `{index: {k: knew, o: from options, w: wrong, d: didn't know}}`. Flashcards/recall: Again = wrong, Hard/Knew it = knew; Type it: right = knew, wrong = wrong; Don't know = didn't know. Sentences aren't counted. Shown under each word in the Words tab; the **Tricky** filter lists words with wrong + didn't know ≥ 2 and more than knew.
- Multiple choice colours: your right pick turns green; a wrong pick turns red and the right answer green; "Don't know" marks the right answer with a saffron outline (not green, which Shay found confusing).
- Hear it: a round speaker icon under the word (no text, `aria-label`), uses the phone's Spanish voice. Next to it an **Auto-play** switch (v1.9.0, key A, saved in UI state as `auto`): on = each card's Spanish is read aloud once by itself – when the card appears if the question is Spanish, otherwise when the answer shows; off = only when you tap the speaker. Turning it on also reads the current word if its Spanish is on screen.
- Correct answer: auto-advance after 0.7 s. Wrong answer or "Don't know": show the correct answer for 4 s, then auto-advance (Next skips the wait). Shay asked for exactly this.
- No suspend feature (Shay asked to remove it).
- Search ranks exact matches first, then whole-word, then partial; ignores accents. Word-list filters: All / New / Learning / Learned / Tricky.
- Progress in `localStorage` key `milpalabras-v1`: `{box, seen, sbox, sseen, sent, stat}` (`sent` = sentences loaded from files). UI state in `milpalabras-v1-ui`.
- Backup section: save backup file (`mil-palabras-backup-YYYY-MM-DD.json`, includes plain `learned` / `learning` word lists and `appVersion`), restore from file or pasted text.
- Auto-backup to GitHub (v1.3.0, replaced the Drive tunnel of v1.2.0): the app writes `progress-current.json` into Shay's **private** repo `shayakrach/mil-palabras-progress` through the GitHub contents API, with a fine-grained token that can only read/write that repo. Each upload is a commit (author `Mil palabras app`, no-reply email), so the repo history keeps every older version. Sent only when progress changed since the last upload: on opening, every 5 min while open, when the app goes to the background, and when the phone comes back online. On a version clash (409/422) it re-reads the file's sha and retries once. The app also loads every new or changed `.json` in the repo's `sentences/` folder by itself (on opening and when back online), without jumping away from the current card. Repo name and token are stored only on the phone in `localStorage` key `milpalabras-v1-github` – never put the token in this public repo or in backup files. The token expires (max a year); renew it at github.com/settings/personal-access-tokens.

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
- Click through the core flows end to end: practise in every mode and direction, Don't know, restore a backup, load sentences, Auto-backup to GitHub, Reset.
- No buttons that do nothing and no broken links.
- Everything works with just a keyboard, with visible focus, and focus is never lost after an action.

## Sentences
- Three built-in sentences between the `SENTENCES START` / `SENTENCES END` markers.
- New sentences come as a file loaded in the app (Backup → More options → Load sentences file, or by themselves from GitHub); the HTML does not change for that. Format: `{"sentences":[{"es","en","level":"easy|medium|hard","words":[]}]}`. Duplicates (same `es`) are skipped. Sentence progress is keyed by the Spanish text.
- Levels: easy = only learned words; medium = mostly learned + 1–2 learning words; hard = more learning words, at most one not-yet-started word, longer/richer grammar.
- Sentence files are made by the weekly scheduled task "Mil palabras – weekly sentences" (Sundays 9:00, on Shay's computer) using the `mil-palabras-sentences` skill: it reads `progress-current.json` from `shayakrach/mil-palabras-progress` and adds `sentences/sentences-YYYY-MM-DD.json` there with `gh`. If the repo has no progress yet it falls back to the old Drive backups in `05 Language Learning/Mil palabras/Backups/`. That part does not need this repo.

## Rules from Shay
- Keep the app offline and a single page.
- Never delete anything without his explicit approval, given twice.
- Number questions when asking him questions.
