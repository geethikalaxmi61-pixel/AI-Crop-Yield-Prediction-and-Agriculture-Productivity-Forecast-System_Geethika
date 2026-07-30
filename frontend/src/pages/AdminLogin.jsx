import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/authService';

const AdminLogin = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await loginUser(form);
      const authUser = response.data.user;
      const token = response.data.access_token;

      if (authUser.role !== 'Admin') {
        setToast({ message: 'Admin credentials required', type: 'error' });
        return;
      }

      login(authUser, token);
      setToast({ message: 'Admin login successful', type: 'success' });
      setTimeout(() => navigate('/admin-dashboard'), 500);
    } catch (error) {
      setToast({ message: error.response?.data?.detail || 'Admin login failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Navbar />
      <main className="mx-auto flex max-w-5xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-2xl border border-green-100 bg-white p-8 shadow-xl">
          <h2 className="text-3xl font-semibold text-green-900">Admin Login</h2>
          <p className="mt-2 text-sm text-green-700">Secure access for administrators.</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-green-800">Email Address</label>
              <input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-lg border border-green-200 px-3 py-3 outline-none" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-green-800">Password</label>
              <input type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full rounded-lg border border-green-200 px-3 py-3 outline-none" />
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-lg bg-green-700 px-4 py-3 font-medium text-white hover:bg-green-800 disabled:opacity-70">
              {loading ? 'Signing In...' : 'Admin Login'}
            </button>
          </form>
          <p className="mt-6 text-sm text-green-700">
            <Link to="/login" className="font-semibold text-green-800">Back to farmer login</Link>
          </p>
        </div>
      </main>
      <Footer />
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
};

export default AdminLogin;
