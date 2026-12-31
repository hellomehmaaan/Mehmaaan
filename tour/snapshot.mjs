// Makes the frozen screens the website tours run on. See tour/README.md.
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "tour-app");
mkdirSync(out, { recursive: true });

let html = readFileSync(join(root, "dashboard", "index.html"), "utf8");
/** Replace text that must exist, so a changed dashboard fails here and not in front of a visitor. */
const swap = (from, to) => {
  if (!html.includes(from)) throw new Error(`dashboard/index.html no longer contains: ${from.slice(0, 90)}`);
  html = html.replaceAll(from, () => to);
};

// Never touch the browser's storage: the tour keeps everything in memory.
const memory = readFileSync(join(root, "tour", "memory-storage.js"), "utf8");
swap("<title>Mehmaaan</title>", `<title>Mehmaaan tour</title>\n<meta name="robots" content="noindex, nofollow">\n<script>${memory}</script>`);
html = html.replace(/<meta name="claude:search"[^>]*>\n?/, "");
swap(":root{color-scheme:light dark;", ":root{color-scheme:light;");

// Same sample host as the Experience Book tour.
swap("Aarya Stays", "Palm Stays");
swap("AaryaGuest", "PalmGuest");
swap("aaryastays.example", "palmstays.example");
swap("name:'Palm Grove Villa'", "name:'Palm Retreat'");
swap("city:'Alibaug',addr:'Survey 221, Nagaon Beach Rd, Alibaug 402201'", "city:'Lonavala',addr:'Tiger Point Rd, Lonavala 410401'");
swap("wifi:'PalmGrove / nagaon221'", "wifi:'PalmRetreat / valley204'");
swap("rules:'Pool open 7 AM–8 PM. Children must be supervised.',welcome:'The palms are ready for you. Complete check-in to skip the paperwork at the gate.',form:'f2'", "rules:'Pool open 7 AM–8 PM. Quiet hours after 10 PM.',welcome:'The hills are ready for you. Check in now and skip the paperwork at the gate.',form:'f1'");
swap("Always books Palm Grove for the long weekend.", "Always books Palm Retreat for the long weekend.");

// Moving between screens must not add entries to the visitor's Back button.
swap("const go=h=>{if('#'+h===location.hash)render();else location.hash=h};", "const go=h=>{if('#'+h===location.hash)render();else location.replace(location.pathname+'#'+h)};");

// Every guest sees the public review button, whatever their rating (dropped from the dashboard in PR 19).
if (html.includes("&&FG.score>=rv.min")) swap("&&FG.score>=rv.min", "");
if (html.includes("<b>Glad you enjoyed it</b>")) swap("<b>Glad you enjoyed it</b>", "<b>Share it with other travellers</b>");

const tail = "render();\n}</script>";
if (html.split(tail).length !== 2) throw new Error("dashboard/index.html: the end of the script changed");
html = html.replace(tail, () => `render();\n${readFileSync(join(root, "tour", "dashboard-bridge.js"), "utf8")}}</script>`);
writeFileSync(join(out, "dashboard.html"), html);

execSync("npx tsc --noEmit && npx vite build --config vite.tour.config.ts", { cwd: join(root, "studio"), stdio: "inherit" });
cpSync(join(root, "studio", "dist-tour", "tour.html"), join(out, "studio.html"));
console.log("Tour screens written to public/tour-app/");
