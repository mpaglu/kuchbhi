/**
 * Kuch Bhi — saves a copy of every website request and join form to the
 * "Website log" tab of the Kuch Bhi tracker sheet.
 * Setup steps: see README.md in this folder.
 */
const SHEET_NAME = 'Website log';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const clean = v => String(v == null ? '' : v).slice(0, 2000).replace(/^[=+\-@]/, "'$&"); // stop formula injection
    const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
    sheet.appendRow([
      new Date(),
      clean(d.kind === 'join' ? 'Join' : 'Request'),
      clean(d.service || d.skill),
      clean(d.name),
      clean(d.contact),
      clean(d.details || d.about),
      clean(d.when || d.city),
      clean(d.budget || d.link),
      clean(d.via || 'whatsapp'),
      clean(d.lang === 'ur' ? 'Urdu' : 'English'),
      'New'
    ]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
