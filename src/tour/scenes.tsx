import type { Chat } from "./types";

/** The message as it lands on the guest's phone. */
export function ChatScreen({ chat, onOpen }: { chat: Chat; onOpen: () => void }) {
  return (
    <div className="tc">
      <div className="tc-head"><span className="mh-mark">म</span><span><b>{chat.from}</b><small>WhatsApp message to {chat.to}</small></span></div>
      <div className="tc-body">
        <span className="tc-day">Today</span>
        {chat.messages.map((m, i) => (
          <div key={i} className={`tc-msg${m.me ? " me" : ""}`} style={{ animationDelay: `${i * 0.22}s` }}>
            <p>{m.text}</p>
            {m.link ? (
              <button type="button" data-tour-link onClick={onOpen}>
                <b>{m.link.title}</b>
                <span>{m.link.url}</span>
              </button>
            ) : null}
            {!m.link && i === chat.messages.length - 1 ? <span data-tour-link className="tc-mark" onClick={onOpen} /> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The heading font has no rupee sign of its own, so it borrows a lighter one. */
export const rupees = (t: string) => t.split(/(₹)/).map((p, i) => (p === "₹" ? <span key={i} className="tr-rs">₹</span> : p));

export type ReportRow = { title: string; kind: string; amount: number };
const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const GROUPS: [string, string[]][] = [
  ["Rentals and transfers", ["Transport"]],
  ["Experiences and decoration", ["Experience"]],
  ["Meals", ["Food order", "Buffet"]],
  ["Room upgrades", ["Room upgrade"]],
  ["Early, late and laundry", ["Service"]],
  ["Free requests", ["Assistance"]],
];

/** The sample month, added up from the same requests the visitor just saw in the list. */
export function MonthReport({ rows, onNext }: { rows: ReportRow[]; onNext: () => void }) {
  const total = rows.reduce((a, r) => a + r.amount, 0);
  const groups = GROUPS.map(([name, kinds]) => {
    const mine = rows.filter((r) => kinds.includes(r.kind));
    return { name, n: mine.length, sum: mine.reduce((a, r) => a + r.amount, 0) };
  }).filter((g) => g.n);
  const max = Math.max(1, ...groups.map((g) => g.sum));
  return (
    <div className="tr">
      <div className="tr-card" data-tour-report onClick={onNext}>
        <p className="tr-top">This month at Palm Retreat <span>Sample data</span></p>
        <div className="tr-big">
          <p><b>{rows.length}</b>requests</p>
          <p><b>{rupees(inr(total))}</b>extra revenue</p>
        </div>
        <ul>
          {groups.map((g) => (
            <li key={g.name}>
              <span>{g.name}</span>
              <i><b style={{ width: `${(g.sum / max) * 100}%` }} /></i>
              <small>{g.n}</small>
              <strong>{g.sum ? inr(g.sum) : "Free"}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
