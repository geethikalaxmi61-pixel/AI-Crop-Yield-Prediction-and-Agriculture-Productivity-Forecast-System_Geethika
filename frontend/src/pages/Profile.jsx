import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-10">
          <div className="rounded-2xl border border-green-100 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">Profile</p>
            <h2 className="mt-2 text-3xl font-semibold text-green-900">Account Information</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="rounded-xl bg-green-50 p-5">
                <p className="text-sm text-green-700">Full Name</p>
                <p className="mt-2 text-xl font-semibold text-green-900">{user?.name || 'Not available'}</p>
              </div>
              <div className="rounded-xl bg-green-50 p-5">
                <p className="text-sm text-green-700">Email</p>
                <p className="mt-2 text-xl font-semibold text-green-900">{user?.email || 'Not available'}</p>
              </div>
              <div className="rounded-xl bg-green-50 p-5">
                <p className="text-sm text-green-700">Role</p>
                <p className="mt-2 text-xl font-semibold text-green-900">{user?.role || 'Farmer'}</p>
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default Profile;
