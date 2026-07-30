import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Toast from '../components/Toast';
import { registerUser } from '../services/authService';

const CreateAccount = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'Farmer' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.password !== form.confirmPassword) {
      setToast({ message: 'Passwords do not match', type: 'error' });
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        name: form.name,
        email: form.email,
        password: form.password,
        role: 'Farmer',
      });
      setToast({ message: 'Account created successfully', type: 'success' });
      setTimeout(() => navigate('/login'), 600);
    } catch (error) {
      setToast({ message: error.response?.data?.detail || 'Registration failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Navbar />
      <main className="mx-auto flex max-w-5xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full max-w-xl rounded-2xl border border-green-100 bg-white p-8 shadow-xl">
          <h2 className="text-3xl font-semibold text-green-900">Create Account</h2>
          <p className="mt-2 text-sm text-green-700">Create a farmer account to access YieldSense AI.</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-green-800">Full Name</label>
              <input type="text" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="w-full rounded-lg border border-green-200 px-3 py-3 outline-none" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-green-800">Email Address</label>
              <input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-lg border border-green-200 px-3 py-3 outline-none" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-green-800">Password</label>
              <input type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full rounded-lg border border-green-200 px-3 py-3 outline-none" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-green-800">Confirm Password</label>
              <input type="password" required value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} className="w-full rounded-lg border border-green-200 px-3 py-3 outline-none" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-green-800">Role</label>
              <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} className="w-full rounded-lg border border-green-200 px-3 py-3 outline-none">
                <option value="Farmer">Farmer</option>
              </select>
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-lg bg-green-700 px-4 py-3 font-medium text-white hover:bg-green-800 disabled:opacity-70">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
          <p className="mt-6 text-sm text-green-700">
            Already have an account? <Link to="/login" className="font-semibold text-green-800">Login</Link>
          </p>
        </div>
      </main>
      <Footer />
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
};

export default CreateAccount;
