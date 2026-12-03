# Mil palabras

Offline flashcards for the ~1,000 most common Spanish words. Single-page app, installable on Android (Chrome → ⋮ → Install app).

Progress is stored only on the device (localStorage). Use the Backup section in the app to save or restore it.

New sentences are added by loading a sentences file in the app (Sentences → Load sentences file); the app itself doesn't need to change for that.

Optional: the app can upload a backup to Google Drive by itself (Backup → Auto-backup to Google Drive). It needs a small Google Apps Script in your own account; see `tools/drive-backup-tunnel.gs` for the setup.
