import { useState } from 'react';
import { GitBranch, Truck } from 'lucide-react';
import { Section, Empty } from '../components/Common.jsx';

export function Dispatch({ orders, recommendations, selectedOrderId, setSelectedOrderId, selectedTruckId, setSelectedTruckId, loadRecommendations, onAssign }) {
  const assignable = orders.filter(o => ['approved','partially_available','submitted'].includes(o.status));
  async function chooseOrder(id) {
    setSelectedOrderId(id);
    setSelectedTruckId(null);
    await loadRecommendations(id);
  }
  return <div className="grid">
    <Section title="Orders needing assignment" icon={<GitBranch size={16}/>}> 
      {assignable.length ? <div className="table-wrap"><table><thead><tr><th>Request</th><th>Site</th><th>Status</th><th>Action</th></tr></thead><tbody>{assignable.map(o => <tr key={o.id}><td><strong>{o.request_id}</strong></td><td>{o.site_address}</td><td>{o.status.replaceAll('_',' ')}</td><td><button className="button small" onClick={() => chooseOrder(o.id)}>Find trucks</button></td></tr>)}</tbody></table></div> : <Empty>All requests are assigned.</Empty>}
    </Section>
    <Section title="Recommended trucks" icon={<Truck size={16}/>} action={selectedOrderId && selectedTruckId ? <button className="button primary" onClick={onAssign}>Confirm assignment</button> : null}> 
      {!selectedOrderId ? <Empty>Select an order first.</Empty> : recommendations.length ? <div className="truck-grid">{recommendations.map(t => <div key={t.id} className={`truck-card ${selectedTruckId === t.id ? 'selected' : ''}`} onClick={() => setSelectedTruckId(t.id)}><strong>{t.truck_code} · {t.driver_name}</strong><p>{t.plate_number}</p><p>Capacity: {t.capacity_m3} m3</p><p>Distance to site: {t.distance_km ?? 'N/A'} km</p><p>Required: {t.required_capacity_m3} m3</p></div>)}</div> : <Empty>No available truck has sufficient capacity for this order.</Empty>}
    </Section>
  </div>;
}
