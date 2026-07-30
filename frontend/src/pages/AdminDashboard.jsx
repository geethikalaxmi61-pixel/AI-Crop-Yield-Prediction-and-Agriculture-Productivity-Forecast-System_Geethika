import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();

  const cards = [
    { title: 'Total Users', value: '0' },
    { title: 'Total Farmers', value: '0' },
    { title: 'Total Uploaded Datasets', value: '0' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-10">
          <div className="mb-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">Admin Dashboard</p>
            <h2 className="mt-2 text-3xl font-semibold text-green-900">Welcome, {user?.name || 'Admin'}</h2>
            <p className="mt-2 text-green-700">Manage users, review uploads, and monitor the YieldSense AI workspace.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {cards.map((card) => (
              <div key={card.title} className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-green-900">{card.title}</h3>
                <p className="mt-3 text-3xl font-bold text-green-700">{card.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-green-900">Manage Farmers</h3>
              <p className="mt-2 text-sm text-green-700">Review and oversee farmer accounts.</p>
            </div>
            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-green-900">View Uploaded Datasets</h3>
              <p className="mt-2 text-sm text-green-700">Review uploaded dataset records and activity.</p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <Link to="/profile" className="text-sm font-semibold text-green-700">Go to Profile →</Link>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
