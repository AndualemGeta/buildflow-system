import { Badge } from './Common.jsx';

export function OrdersTable({ orders = [], onCheckInventory, onGenerateInvoice }) {
  if (!orders.length) return <div className="empty">No orders found.</div>;
  return <div className="table-wrap"><table>
    <thead><tr><th>Request ID</th><th>Contractor</th><th>Site</th><th>Materials</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>{orders.map(order => <tr key={order.id}>
      <td><strong>{order.request_id}</strong></td>
      <td>{order.company_name || '-'}</td>
      <td>{order.site_address}</td>
      <td>{(order.items || []).map(item => `${Number(item.requested_quantity)} ${item.unit} ${item.material}`).join(', ')}</td>
      <td><Badge value={order.status} /></td>
      <td style={{display:'flex', gap:8, flexWrap:'wrap'}}>
        {onCheckInventory && ['submitted','validated','partially_available'].includes(order.status) && <button className="button small" onClick={() => onCheckInventory(order.id)}>Check inventory</button>}
        {onGenerateInvoice && ['delivered','contractor_confirmed'].includes(order.status) && <button className="button small" onClick={() => onGenerateInvoice(order.id)}>Generate invoice</button>}
      </td>
    </tr>)}</tbody>
  </table></div>;
}
