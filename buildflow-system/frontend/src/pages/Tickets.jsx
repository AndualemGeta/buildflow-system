import { ReceiptText } from 'lucide-react';
import { Section, Empty } from '../components/Common.jsx';

export function Tickets({ tickets, onStatus }) {
  return <Section title="Job tickets" icon={<ReceiptText size={16}/>}> 
    {tickets.length ? <div className="table-wrap"><table><thead><tr><th>Ticket</th><th>Request</th><th>Truck</th><th>Pickup instructions</th><th>Status</th><th>Actions</th></tr></thead><tbody>{tickets.map(t => <tr key={t.id}><td><strong>{t.ticket_number}</strong></td><td>{t.request_id}</td><td>{t.truck_code} · {t.driver_name}</td><td>{t.pickup_instructions}</td><td>{t.status.replaceAll('_',' ')}</td><td style={{display:'flex', gap:8, flexWrap:'wrap'}}><button className="button small" onClick={() => onStatus(t.id, 'loading')}>Loading</button><button className="button small" onClick={() => onStatus(t.id, 'dispatched')}>Dispatch</button><button className="button small" onClick={() => onStatus(t.id, 'completed')}>Complete</button></td></tr>)}</tbody></table></div> : <Empty>No job tickets issued yet.</Empty>}
  </Section>;
}
