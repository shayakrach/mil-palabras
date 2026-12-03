/**
 * NO LONGER USED since app v1.3.0: the app now backs up to the private GitHub repo
 * shayakrach/mil-palabras-progress instead. Kept until Shay approves deleting it.
 *
 * Mil palabras – Drive backup tunnel (Google Apps Script web app).
 *
 * The app on GitHub Pages cannot write to Google Drive by itself. This small
 * script runs in Shay's own Google account and saves the backups the app sends
 * into the Drive folder "05 Language Learning/Mil palabras/Backups", where the
 * weekly sentences task reads them.
 *
 * Two kinds of file:
 *  - Dated backups, one per day, in Backups/: mil-palabras-backup-YYYY-MM-DD.json.
 *    A later upload on the same day updates that day's file, so the folder
 *    doesn't fill up. These are what the weekly sentences task reads.
 *  - One always-current copy, mil-palabras-progress-current.json, in the folder
 *    that contains Backups/ (i.e. "Mil palabras/"). Every upload overwrites it,
 *    so the latest progress is always in the same place, easy to find and
 *    extract. It sits outside Backups/ on purpose so it never counts as a
 *    backup. Set the optional CURRENT_FOLDER_ID property to keep it elsewhere.
 * Nothing is ever deleted.
 *
 * Setup (once, on a computer):
 *  1. script.google.com → New project → name it "Mil palabras backup tunnel".
 *     Replace the code in Code.gs with this whole file and save.
 *  2. Project Settings (gear) → Script properties → add two properties:
 *       KEY        a long random password you make up (the app sends it with
 *                  every upload; wrong key = upload refused)
 *       FOLDER_ID  the ID of the Drive "Backups" folder (the last part of the
 *                  folder's address: drive.google.com/drive/folders/<ID>)
 *     Optional: CURRENT_FOLDER_ID, the folder for the always-current file
 *     (default: the folder that contains Backups).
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
var CURRENT_NAME = 'mil-palabras-progress-current.json';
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
      var updated = writeFile_(folder, name, content);
      // The always-current copy. A failure here must not fail the dated backup above.
      var current = '';
      try {
        var currentId = props.getProperty('CURRENT_FOLDER_ID');
        var parents = folder.getParents();
        var currentFolder = currentId ? DriveApp.getFolderById(currentId) : (parents.hasNext() ? parents.next() : null);
        if (currentFolder) { writeFile_(currentFolder, CURRENT_NAME, content); current = CURRENT_NAME; }
      } catch (err2) {
        current = 'failed: ' + String((err2 && err2.message) || err2);
      }
    } finally {
      lock.releaseLock();
    }
    return reply_({ ok: true, name: name, updated: updated, current: current, appVersion: data.appVersion || '' });
  } catch (err) {
    return reply_({ ok: false, error: String((err && err.message) || err) });
  }
}

/** Opening the URL in a browser just confirms the tunnel is deployed. */
function doGet() {
  return reply_({ ok: true, app: 'mil-palabras-backup-tunnel' });
}

/** Updates the file with this name in the folder, or creates it. Returns true if it already existed. */
function writeFile_(folder, name, content) {
  var files = folder.getFilesByName(name);
  if (files.hasNext()) {
    files.next().setContent(content);
    return true;
  }
  folder.createFile(name, content, 'application/json');
  return false;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
