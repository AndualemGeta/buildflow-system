import { MapPin } from 'lucide-react';
import { Section, Empty } from '../components/Common.jsx';
import { OrdersTable } from '../components/OrdersTable.jsx';

export function Track({ orders }) {
  const active = orders.filter(o => ['truck_assigned','loading','dispatched','in_transit','arrived_site'].includes(o.status));
  return <Section title="Active delivery tracking" icon={<MapPin size={16}/>}> 
    {active.length ? <OrdersTable orders={active} /> : <Empty>No active deliveries to track.</Empty>}
  </Section>;
}
