import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { NewOrder } from './pages/NewOrder';
import { OrdersTable } from './components/OrdersTable';
import { Inventory } from './pages/Inventory';
import { Trucks } from './pages/Trucks';
import { Dispatch } from './pages/Dispatch';
import { Tickets } from './pages/Tickets';
import { Track } from './pages/Track';
import { useAuth } from './context/AuthContext';

export default function App() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/new-order" element={<NewOrder />} />
        <Route path="/orders" element={<OrdersTable />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/trucks" element={<Trucks />} />
        <Route path="/dispatch" element={<Dispatch />} />
        <Route path="/tickets" element={<Tickets />} />
        <Route path="/track" element={<Track />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}
