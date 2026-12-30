// Adds every "Book a demo" and "Write to us" enquiry from mehmaaan.in to this Google Sheet.
// Lives in the Apps Script project "Mehmaaan website enquiries" (hellomehmaaan account), deployed
// as a web app (Execute as: Me, Who has access: Anyone). Its URL is SHEETS_WEBHOOK in Vercel.
var SHEET_ID = "<id from the Google Sheet's address>";
var SHEET_NAME = "Enquiries";

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse(e.postData.contents);
    lock.waitLock(6000);
    var sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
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
