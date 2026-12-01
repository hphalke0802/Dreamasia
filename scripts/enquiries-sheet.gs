/**
 * Dreamasia website enquiries -> Google Sheet, one tab per page.
 *
 * Lives in the "Dreamasia website enquiries" spreadsheet (Extensions > Apps
 * Script). The website's enquiry forms (app/_ui/EnquiryForm.js) post each
 * submission here as JSON: { page, via, fields: [[header, value], ...] }.
 * The row goes on the tab named after the page; a field with no column yet
 * gets one added at the end, so changing a form never loses data.
 *
 * Deploy: Deploy > New deployment > type "Web app", Execute as "Me", Who has
 * access "Anyone". Copy the web app URL (ends in /exec) into
 * ENQUIRY_SHEET_URL in app/_data/park.js, then rebuild the site.
 * After editing this script, use Deploy > Manage deployments > Edit > New
 * version, so the same URL keeps working.
 */

const TABS = ['Home', 'Water Park', 'Adventure Park', 'Amusement Park', 'Stays', 'Weddings', 'Corporates', 'Offers', 'Contact Us'];
const DATE_FORMAT = 'dd mmm yyyy, h:mm am/pm';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.botcheck) return reply_(); // spam honeypot was filled in

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const tab = TABS.indexOf(data.page) >= 0 ? data.page : 'Other';
    const sheet = ss.getSheetByName(tab) || ss.insertSheet(tab);

    // Clean the fields: at most 30, short keys, capped values.
    const fields = (Array.isArray(data.fields) ? data.fields : [])
      .slice(0, 30)
      .filter((pair) => Array.isArray(pair) && pair.length === 2)
      .map(([k, v]) => [String(k).slice(0, 80), String(v).slice(0, 2000)]);
    const values = {};
    fields.forEach(([k, v]) => (values[k] = v));

    // Header row: keep what is there, add any new field at the end.
    let headers = sheet.getLastColumn() > 0 ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String) : [];
    if (!headers.length || !headers[0]) headers = ['Submitted at', 'Sent via'];
    fields.forEach(([k]) => {
      if (headers.indexOf(k) < 0) headers.push(k);
    });
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    if (sheet.getFrozenRows() < 1) sheet.setFrozenRows(1);

    const row = headers.map((h) => {
      if (h === 'Submitted at') return new Date();
      if (h === 'Sent via') return String(data.via || '');
      return values[h] !== undefined ? values[h] : '';
    });

    const r = sheet.getLastRow() + 1;
    const range = sheet.getRange(r, 1, 1, headers.length);
    // Mobile stays text, so numbers keep their + and leading zeros.
    range.setNumberFormats([headers.map((h) => (h === 'Submitted at' ? DATE_FORMAT : h === 'Mobile' ? '@' : 'General'))]);
    range.setValues([row]);
    return reply_();
  } catch (err) {
    return reply_(String(err));
  } finally {
    lock.releaseLock();
  }
}

/** Visiting the URL in a browser shows this, which confirms the deployment works. */
function doGet() {
  return reply_();
}

function reply_(error) {
  return ContentService.createTextOutput(JSON.stringify(error ? { ok: false, error } : { ok: true })).setMimeType(
    ContentService.MimeType.JSON
  );
}
