export function Badge({ value }) {
  return <span className={`badge ${String(value || '').toLowerCase()}`}>{String(value || '').replaceAll('_', ' ')}</span>;
}

export function Section({ title, icon, action, children }) {
  return <div className="card">
    <div className="section-header"><h2 className="section-title">{icon}{title}</h2>{action}</div>
    {children}
  </div>;
}

export function Stat({ label, value, sub }) {
  return <div className="card stat"><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-sub">{sub}</div></div>;
}

export function Empty({ children = 'No records yet.' }) {
  return <div className="empty">{children}</div>;
}
