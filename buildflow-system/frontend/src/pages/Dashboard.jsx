import { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { Section, Stat } from '../components/Common';

export function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    apiClient.get('/reports/summary').then(setData);
  }, []);

  if (!data) return <div>Loading...</div>;

  return (
    <div className="grid">
      <div className="stats">
        <Stat label="Total Revenue" value={`$${data.revenue.total_revenue}`} />
        <Stat label="Total Orders" value={data.orders.reduce((acc, curr) => acc + curr.count, 0)} />
      </div>
      <Section title="Fleet Snapshot">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Status</th><th>Count</th></tr></thead>
            <tbody>{data.trucks.map(t => <tr key={t.status}><td>{t.status}</td><td>{t.count}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
