import { Truck } from 'lucide-react';
import { Section } from '../components/Common.jsx';

export function Trucks({ trucks }) {
  return <Section title="Truck fleet" icon={<Truck size={16}/>}> 
    <div className="table-wrap"><table><thead><tr><th>Truck</th><th>Driver</th><th>Plate</th><th>Capacity</th><th>Location</th><th>Status</th></tr></thead><tbody>{trucks.map(t => <tr key={t.id}><td><strong>{t.truck_code}</strong></td><td>{t.driver_name}<br/><small>{t.driver_phone}</small></td><td>{t.plate_number}</td><td>{t.capacity_m3} m3</td><td>{t.current_latitude}, {t.current_longitude}</td><td>{t.status.replaceAll('_',' ')}</td></tr>)}</tbody></table></div>
  </Section>;
}
