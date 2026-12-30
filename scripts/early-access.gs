// Adds every "Book a demo" and "Write to us" enquiry from mehmaaan.in to this Google Sheet.
// Lives in the sheet under Extensions > Apps Script, deployed as a web app
// (Execute as: Me, Who has access: Anyone). Its URL is SHEETS_WEBHOOK in Vercel.
var SHEET_NAME = "Enquiries";
var HEADERS = ["Received (IST)", "Form", "Name", "Phone or email", "Company", "Property or link", "Message"];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse(e.postData.contents);
    lock.waitLock(6000);
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = book.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = book.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADERS);
    }
    var note = body.property === "Note to founders";
    sheet.appendRow([
      new Date(),
      note ? "Write to us" : "Book a demo",
      text(body.name),
      text(body.contact),
      text(body.company),
      note ? "" : text(body.property),
      text(body.message),
    ]);
    return reply({ ok: true });
  } catch (error) {
    return reply({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

// The leading apostrophe keeps what people type as plain text: "+91..." stays a
// phone number and nothing typed into the form can run as a formula.
function text(value) {
  value = String(value || "").slice(0, 2000);
  return value ? "'" + value : "";
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
