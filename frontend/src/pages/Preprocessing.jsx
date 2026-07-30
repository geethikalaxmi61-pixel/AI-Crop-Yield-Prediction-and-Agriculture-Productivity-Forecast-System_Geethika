import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const Preprocessing = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-10">
          <div className="rounded-2xl border border-green-100 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">Data Preprocessing</p>
            <h2 className="mt-2 text-3xl font-semibold text-green-900">Prepare data for modeling</h2>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="rounded-xl bg-green-50 p-6">
                <h3 className="text-lg font-semibold text-green-900">Quick Preprocess</h3>
                <p className="mt-2 text-sm text-green-700">Run automatic cleaning and basic transformations for selected dataset.</p>
                <button className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-800">Start Preprocessing</button>
              </div>

              <div className="rounded-xl bg-green-50 p-6">
                <h3 className="text-lg font-semibold text-green-900">Custom Steps</h3>
                <p className="mt-2 text-sm text-green-700">Select normalization, imputation and feature engineering steps.</p>
                <button className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-800">Configure</button>
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default Preprocessing;
