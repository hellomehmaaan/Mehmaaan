/** Studio for the website tours (tour/README.md). The product itself starts from main.tsx. */
import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { HANDOFF_KEY, StoreProvider, useStore } from './store'
import { fromTemplate, seed } from './data/seed'
import { uid } from './lib'
import type { AppState, GuestRequest } from './types'

type Tour = 'welcome' | 'experience-book'
type Row = [guest: string, room: string, kind: GuestRequest['kind'], title: string, detail: string, amount: number]

/** The rest of the sample month: 26 requests, ₹29,200. With the visitor's own ₹1,800 scooter rental: 27 and ₹31,000. */
const MONTH: Row[] = [
  ['Kabir Malhotra', '101', 'Room upgrade', 'Valley View Suite', '1 night · from Garden Room', 2500],
  ['Tara Joshi', '103', 'Room upgrade', 'Valley View Suite', '1 night · from Garden Room', 2500],
  ['Aarav Mehta', '102', 'Transport', 'Pune Airport to Palm Retreat', 'Transfer · 3 guests', 2800],
  ['Ishita Rao', '104', 'Transport', 'Scooter rental', '2 days · delivered to the stay', 1200],
  ['Dev Patel', '101', 'Transport', 'Scooter rental', '1 day · guest picks up', 600],
  ['Priya Nair', '105', 'Transport', 'Motorbike rental', '1 day · delivered to the stay', 1400],
  ['Rohan Desai', '102', 'Transport', 'Lonavala Station pickup', 'Transfer · 2 guests', 500],
  ['Meera Iyer', '103', 'Experience', 'Birthday decoration', 'Balloons, cake table and fairy lights', 2000],
  ['Arjun Kapoor', '105', 'Experience', 'Birthday decoration', 'Balloons, cake table and fairy lights', 2000],
  ['Sana Qureshi', '104', 'Experience', 'Tiger Point sunrise trek', '2 guests · 6:00 AM', 1600],
  ['Vikram Singh', '101', 'Experience', 'Tiger Point sunrise trek', '2 guests · 6:00 AM', 1600],
  ['Neha Kulkarni', '102', 'Experience', 'Bonfire evening', '4 guests · 8:00 PM', 1500],
  ['Fatima Sheikh', '103', 'Experience', 'Bonfire evening', '4 guests · 8:00 PM', 1500],
  ['Aditya Rane', '104', 'Food order', '4 items · Home kitchen', 'Chicken biryani ×2, Masala chai ×2', 1220],
  ['Kabir Malhotra', '101', 'Food order', '3 items · Home kitchen', 'Paneer butter masala, Dal tadka & rice, Masala chai', 830],
  ['Tara Joshi', '103', 'Food order', '4 items · Home kitchen', 'Kanda poha ×2, Masala chai ×2', 620],
  ['Aarav Mehta', '102', 'Food order', '3 items · Home kitchen', 'Chicken biryani, Dal tadka & rice, Masala chai', 930],
  ['Ishita Rao', '104', 'Food order', '3 items · Home kitchen', 'Masala omelette ×2, Masala chai', 610],
  ['Dev Patel', '101', 'Food order', '2 items · Home kitchen', 'Paneer butter masala, Jeera rice', 580],
  ['Priya Nair', '105', 'Food order', '3 items · Home kitchen', 'Vada pav ×2, Masala chai', 410],
  ['Neha Kulkarni', '102', 'Service', 'Late checkout', 'Until 2:00 PM', 1000],
  ['Rohan Desai', '102', 'Service', 'Early check-in', 'From 10:00 AM', 1000],
  ['Aditya Rane', '104', 'Service', 'Laundry', '6 pieces · same day', 300],
  ['Sana Qureshi', '104', 'Assistance', 'Extra towels', 'As soon as possible', 0],
  ['Meera Iyer', '103', 'Assistance', 'Luggage help', 'Today 11 AM', 0],
  ['Fatima Sheikh', '103', 'Assistance', 'Drinking water', 'As soon as possible', 0],
]

function start(tour: Tour): AppState {
  const s = seed() as AppState
  s.requests = []
  if (tour === 'welcome') return s
  const p = fromTemplate('boutique', 'Palm Heights', 'Mahabaleshwar, Maharashtra')
  p.label = 'Palm Stays · Boutique hotel'; p.published = { at: Date.now() - 9 * 864e5, version: 1 }; p.changedSincePublish = false
  return { ...s, portals: [p], currentId: p.id, properties: s.properties!.map(x => ({ ...x, portalId: p.id })) }
}

function Bridge() {
  const { state, set } = useStore()
  useEffect(() => {
    const go = (r: string) => { if (location.hash.slice(1) !== r) location.replace(location.pathname + '#' + r) }
    Object.assign(window, { __tour: {
      state, go,
      reset: (t: Tour) => { set(s => { Object.keys(s).forEach(k => delete (s as unknown as Record<string, unknown>)[k]); Object.assign(s, start(t)) }) },
      /** Opens the portal as this guest. */
      asGuest: (g: Record<string, unknown>) => { localStorage.setItem(HANDOFF_KEY, JSON.stringify(g)); go('guest') },
      month: () => set(s => {
        const day = 864e5, now = Date.now()
        s.requests.forEach(r => { r.status = 'Completed'; r.paid = true; r.method = 'UPI' })
        s.requests.push(...MONTH.map(([guest, room, kind, title, detail, amount], i): GuestRequest => ({
          id: uid('r'), portalId: s.currentId, at: now - (0.4 + i * 1.08) * day, guest, room, property: 'Palm Retreat', kind, title, detail, amount,
          status: 'Completed', paid: amount > 0, method: amount > 0 ? (i % 3 ? 'UPI' : 'Card') : undefined, log: [[now - (0.4 + i * 1.08) * day, 'Request raised']] })))
      }),
    } })
  }, [state, set])
  return null
}

createRoot(document.getElementById('root')!).render(<StoreProvider><Bridge /><App /></StoreProvider>)
