import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const FarmerDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-10">
          <div className="mb-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">Farmer Dashboard</p>
            <h2 className="mt-2 text-3xl font-semibold text-green-900">Welcome, {user?.name || 'Farmer'}</h2>
            <p className="mt-2 text-green-700">Track farm records, upload datasets, and manage your agricultural activity.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-green-900">View Profile</h3>
              <p className="mt-2 text-sm text-green-700">Review your account details and role.</p>
              <Link to="/profile" className="mt-4 inline-block text-sm font-semibold text-green-700">Open Profile →</Link>
            </div>
            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-green-900">Upload Farm Details</h3>
              <p className="mt-2 text-sm text-green-700">Add land, crop, and operational information.</p>
            </div>
            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-green-900">Upload Crop Dataset</h3>
              <p className="mt-2 text-sm text-green-700">Send CSV data for the agricultural workspace.</p>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default FarmerDashboard;
