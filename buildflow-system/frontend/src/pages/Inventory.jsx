import { Package } from 'lucide-react';
import { Section } from '../components/Common.jsx';

export function Inventory({ inventory }) {
  return <Section title="Inventory levels" icon={<Package size={16}/>}> 
    <div className="table-wrap"><table><thead><tr><th>Material</th><th>Pickup location</th><th>Available</th><th>Reserved</th><th>Stock level</th></tr></thead><tbody>{inventory.map(item => {
      const total = Number(item.available_quantity) + Number(item.reserved_quantity);
      const width = Math.min(100, Math.max(5, Math.round(total / 600 * 100)));
      return <tr key={item.id}><td><strong>{item.material_name}</strong></td><td>{item.pickup_location}</td><td>{item.available_quantity} {item.unit}</td><td>{item.reserved_quantity} {item.unit}</td><td><div className="progress"><span style={{width:`${width}%`}} /></div></td></tr>;
    })}</tbody></table></div>
  </Section>;
}
