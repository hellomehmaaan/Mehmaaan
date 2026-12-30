import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const HEADERS = ["Submitted at", "Name", "Contact", "Company name", "Property name / link", "Message"];

export function registrationFrom(body) {
  const name = String(body?.name || "").trim();
  const contact = String(body?.contact || "").trim();
  const company = String(body?.company || "").trim();
  const property = String(body?.property || "").trim();
  const message = String(body?.message || "").trim();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const digits = contact.replace(/\D/g, "");
  const phone = digits.length === 10 || (digits.length === 12 && digits.startsWith("91"));
  // "Write to the founders" notes are a message only: no name or contact needed.
  if (property === "Note to founders") {
    if (message.length < 3) return { error: "Write a few words first." };
    return { row: { submittedAt: new Date().toISOString(), name: name || "Anonymous", contact, company, property, message } };
  }
  if (name.length < 2) return { error: "Add your name." };
  if (!email && !phone) return { error: "Add a phone number or email so we can reach you." };
  return {
    row: {
      submittedAt: new Date().toISOString(),
      name,
      contact,
      company,
      property,
      message,
    },
  };
}

const TIMEOUT_MS = 8000;

async function saveToSupabase(url, key, r) {
  const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/early_access`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({
      name: r.name.slice(0, 200),
      // The table refuses an empty contact, and "Write to us" notes don't ask for one.
      contact: r.contact.slice(0, 200) || "Not given",
      company: r.company.slice(0, 200),
      property: r.property.slice(0, 500),
      message: r.message.slice(0, 2000),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Supabase answered ${response.status}`);
}

// The Google Sheet's Apps Script (scripts/early-access.gs) adds the row. It answers
// 200 with an HTML page when it fails, so only its own {"ok":true} counts as saved.
async function saveToSheet(webhook, r) {
  const response = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(r),
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const answer = await response.json().catch(() => null);
  if (!response.ok || answer?.ok !== true) throw new Error(`Google Sheet answered ${response.status}`);
}

// Every enquiry goes to both the database and the Google Sheet. The visitor only sees
// an error when neither could save it, so one of them being down never loses a lead.
export async function saveEarlyAccess(body) {
  const parsed = registrationFrom(body);
  if (parsed.error) return { ok: false, error: parsed.error };
  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SHEETS_WEBHOOK } = process.env;
  const saves = [];
  if (SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY) saves.push(saveToSupabase(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, parsed.row));
  if (SHEETS_WEBHOOK) saves.push(saveToSheet(SHEETS_WEBHOOK, parsed.row));
  if (saves.length) {
    const results = await Promise.allSettled(saves);
    for (const result of results) {
      if (result.status === "rejected") console.error("Enquiry save failed:", result.reason?.message);
    }
    if (results.some((result) => result.status === "fulfilled")) return { ok: true };
    return { ok: false, error: "We couldn’t save that. Please try again." };
  }
  if (process.env.VERCEL) return { ok: false, error: "We couldn’t save that right now. Please try again in a moment." };
  const file = join(process.cwd(), "data", "early-access.jsonl");
  await mkdir(join(process.cwd(), "data"), { recursive: true });
  await appendFile(file, `${JSON.stringify(parsed.row)}\n`);
  return { ok: true };
}

export { HEADERS };
