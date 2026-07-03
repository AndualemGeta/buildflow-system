import { useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import { Section } from '../components/Common.jsx';

export function NewOrder({ materials, contractors, onCreate }) {
  const firstMaterial = materials[0]?.id || '';
  const contractorId = contractors[0]?.id || '';
  const [form, setForm] = useState({
    contractor_id: contractorId,
    site_address: 'Bole Sub-city, Addis Ababa',
    site_latitude: 9.0157,
    site_longitude: 38.7636,
    site_contact_name: 'Dawit Haile',
    site_contact_phone: '+251911000001',
    preferred_delivery_start: '2026-05-28T07:00:00+03:00',
    preferred_delivery_end: '2026-05-28T12:00:00+03:00',
    notes: '',
    material_id: firstMaterial,
    requested_quantity: 30,
  });

  useMemo(() => {
    if (!form.material_id && firstMaterial) setForm(prev => ({ ...prev, material_id: firstMaterial }));
    if (!form.contractor_id && contractorId) setForm(prev => ({ ...prev, contractor_id: contractorId }));
  }, [firstMaterial, contractorId]);

  function set(name, value) { setForm(prev => ({ ...prev, [name]: value })); }
  function submit(e) {
    e.preventDefault();
    onCreate({
      contractor_id: form.contractor_id,
      site_address: form.site_address,
      site_latitude: Number(form.site_latitude),
      site_longitude: Number(form.site_longitude),
      site_contact_name: form.site_contact_name,
      site_contact_phone: form.site_contact_phone,
      preferred_delivery_start: form.preferred_delivery_start,
      preferred_delivery_end: form.preferred_delivery_end,
      notes: form.notes,
      items: [{ material_id: form.material_id, requested_quantity: Number(form.requested_quantity) }],
    });
  }

  return <Section title="Create delivery request" icon={<Send size={16}/>}> 
    <form className="form" onSubmit={submit}>
      <div className="notice">This follows the workflow: contractor submits material details, site location, contact person, and delivery window.</div>
      <div className="field"><label>Contractor</label><select value={form.contractor_id} onChange={e => set('contractor_id', e.target.value)}>{contractors.map(c => <option value={c.id} key={c.id}>{c.company_name}</option>)}</select></div>
      <div className="form-row"><div className="field"><label>Site address</label><input value={form.site_address} onChange={e => set('site_address', e.target.value)} /></div><div className="field"><label>Site contact</label><input value={form.site_contact_name} onChange={e => set('site_contact_name', e.target.value)} /></div></div>
      <div className="form-row"><div className="field"><label>Latitude</label><input type="number" step="0.000001" value={form.site_latitude} onChange={e => set('site_latitude', e.target.value)} /></div><div className="field"><label>Longitude</label><input type="number" step="0.000001" value={form.site_longitude} onChange={e => set('site_longitude', e.target.value)} /></div></div>
      <div className="form-row"><div className="field"><label>Material</label><select value={form.material_id} onChange={e => set('material_id', e.target.value)}>{materials.map(m => <option value={m.id} key={m.id}>{m.name}</option>)}</select></div><div className="field"><label>Quantity (m3)</label><input type="number" min="1" value={form.requested_quantity} onChange={e => set('requested_quantity', e.target.value)} /></div></div>
      <div className="form-row"><div className="field"><label>Delivery start</label><input value={form.preferred_delivery_start} onChange={e => set('preferred_delivery_start', e.target.value)} /></div><div className="field"><label>Delivery end</label><input value={form.preferred_delivery_end} onChange={e => set('preferred_delivery_end', e.target.value)} /></div></div>
      <div className="field"><label>Notes</label><textarea value={form.notes} onChange={e => set('notes', e.target.value)} /></div>
      <button className="button primary" style={{justifySelf:'start'}}><Send size={16}/>Submit order</button>
    </form>
  </Section>;
}
