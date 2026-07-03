import { Package, Truck, ClipboardList, Gauge, Inbox, MapPin, Radio, ReceiptText, Building2, UserCog, Users, Factory, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout({ children }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const navItems = {
    contractor: [
      { path: '/', label: 'Dashboard', icon: Gauge },
      { path: '/new-order', label: 'New Order', icon: Plus },
      { path: '/orders', label: 'My Orders', icon: ClipboardList },
      { path: '/track', label: 'Track Delivery', icon: MapPin },
    ],
    supplier: [
      { path: '/', label: 'Dashboard', icon: Gauge },
      { path: '/orders', label: 'Requests', icon: Inbox },
      { path: '/inventory', label: 'Inventory', icon: Package },
      { path: '/trucks', label: 'Truck Fleet', icon: Truck },
    ],
    dispatcher: [
      { path: '/', label: 'Dashboard', icon: Gauge },
      { path: '/dispatch', label: 'Assign Trucks', icon: Radio },
      { path: '/tickets', label: 'Job Tickets', icon: ReceiptText },
    ],
    driver: [
      { path: '/', label: 'Dashboard', icon: Gauge },
      { path: '/tickets', label: 'My Jobs', icon: ReceiptText },
    ]
  };

  const nav = navItems[user?.role] || [];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Building2 size={20} /></div>
          <div><div className="brand-title">BuildFlow</div><div className="brand-subtitle">{user?.role}</div></div>
        </div>
        <div className="nav-list" style={{marginTop: '20px'}}>
          {nav.map(item => (
            <Link key={item.path} to={item.path} className={`nav-item ${pathname === item.path ? 'active' : ''}`}>
              <item.icon size={17} />{item.label}
            </Link>
          ))}
          <button className="nav-item" onClick={logout} style={{marginTop: 'auto', width: '100%'}}>Logout</button>
        </div>
      </aside>
      <main className="main">
        <section className="content">{children}</section>
      </main>
    </div>
  );
}
