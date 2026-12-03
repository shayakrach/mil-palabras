/**
 * Mil palabras – Drive backup tunnel (Google Apps Script web app).
 *
 * The app on GitHub Pages cannot write to Google Drive by itself. This small
 * script runs in Shay's own Google account and saves the backups the app sends
 * into the Drive folder "05 Language Learning/Mil palabras/Backups", where the
 * weekly sentences task reads them.
 *
 * One file per day: mil-palabras-backup-YYYY-MM-DD.json. A later upload on the
 * same day updates that day's file, so the folder doesn't fill up. Nothing is
 * ever deleted.
 *
 * Setup (once, on a computer):
 *  1. script.google.com → New project → name it "Mil palabras backup tunnel".
 *     Replace the code in Code.gs with this whole file and save.
 *  2. Project Settings (gear) → Script properties → add two properties:
 *       KEY        a long random password you make up (the app sends it with
 *                  every upload; wrong key = upload refused)
 *       FOLDER_ID  the ID of the Drive "Backups" folder (the last part of the
 *                  folder's address: drive.google.com/drive/folders/<ID>)
 *  3. Deploy → New deployment → type "Web app".
 *       Execute as: Me
 *       Who has access: Anyone
 *     Deploy, allow the Drive permission it asks for, and copy the Web app URL
 *     (it ends in /exec).
 *  4. In the app on the phone: Backup → Auto-backup to Google Drive → paste the
 *     URL and the KEY → Save. It uploads a first backup straight away.
 *
 * "Anyone" is needed because the app calls it without signing in; the KEY is
 * what keeps strangers out. Keep the URL and KEY out of the public repo.
 * After changing this code: Deploy → Manage deployments → edit → New version,
 * so the same URL keeps working.
 */

var NAME_PATTERN = /^mil-palabras-backup-\d{4}-\d{2}-\d{2}\.json$/;
var MAX_BYTES = 5 * 1024 * 1024;

function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var secret = props.getProperty('KEY');
    var folderId = props.getProperty('FOLDER_ID');
    if (!secret || !folderId) return reply_({ ok: false, error: 'tunnel not set up (KEY or FOLDER_ID missing)' });

    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (req.key !== secret) return reply_({ ok: false, error: 'wrong key' });

    var name = String(req.name || '');
    if (!NAME_PATTERN.test(name)) return reply_({ ok: false, error: 'bad file name' });

    var content = String(req.content || '');
    if (content.length > MAX_BYTES) return reply_({ ok: false, error: 'backup too large' });
    var data = JSON.parse(content);
    if (!data || data.app !== 'milpalabras' || !data.st) return reply_({ ok: false, error: 'not a Mil palabras backup' });

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var folder = DriveApp.getFolderById(folderId);
      var files = folder.getFilesByName(name);
      var file, updated = false;
      if (files.hasNext()) {
        file = files.next();
        file.setContent(content);
        updated = true;
      } else {
        file = folder.createFile(name, content, 'application/json');
      }
    } finally {
      lock.releaseLock();
    }
    return reply_({ ok: true, name: name, updated: updated, appVersion: data.appVersion || '' });
  } catch (err) {
    return reply_({ ok: false, error: String((err && err.message) || err) });
  }
}

/** Opening the URL in a browser just confirms the tunnel is deployed. */
function doGet() {
  return reply_({ ok: true, app: 'mil-palabras-backup-tunnel' });
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
