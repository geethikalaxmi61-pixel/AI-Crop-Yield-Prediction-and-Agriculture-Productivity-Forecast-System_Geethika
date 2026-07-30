import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import api from '../services/authService';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [datasets, setDatasets] = useState([]);
  const [stats, setStats] = useState({ total_datasets: 0, total_rows: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) {
        navigate('/login');
        return;
      }

      try {
        const token = localStorage.getItem('yieldsense_token');
        const datasetsResponse = await api.get('/datasets', { headers: { Authorization: `Bearer ${token}` } });
        setDatasets(datasetsResponse.data || []);

        const statsResponse = await api.get('/dashboard', { headers: { Authorization: `Bearer ${token}` } });
        setStats(statsResponse.data || {});
      } catch (error) {
        console.error('Failed to load dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, user]);

  const handleDelete = async (datasetId) => {
    const token = localStorage.getItem('yieldsense_token');
    try {
      await api.delete(`/dataset/${datasetId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDatasets((current) => current.filter((item) => item.id !== datasetId));
    } catch (error) {
      console.error('Failed to delete dataset', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-10">
          <div className="mb-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">
                  {user?.role === 'Admin' ? 'Admin Dashboard' : 'Farmer Dashboard'}
                </p>
                <h2 className="mt-2 text-3xl font-semibold text-green-900">
                  Welcome back, {user?.name || 'User'}
                </h2>
              </div>
              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-800"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-green-900">Total Farms</h3>
                <div className="text-green-500 text-sm">▲ 4.2%</div>
              </div>
              <p className="mt-3 text-3xl font-bold text-green-700">{stats.total_users ?? (user?.role === 'Admin' ? '—' : '—')}</p>
            </div>
            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-green-900">Total Crop Records</h3>
                <div className="text-green-500 text-sm">▲ 2.1%</div>
              </div>
              <p className="mt-3 text-3xl font-bold text-green-700">{stats.total_datasets ?? datasets.length}</p>
            </div>
            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-green-900">Average Predicted Yield</h3>
                <div className="text-green-500 text-sm">± 1.8%</div>
              </div>
              <p className="mt-3 text-3xl font-bold text-green-700">{stats.avg_predicted_yield ?? '—'}</p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-green-900">Recent Uploads</h3>
              {user?.role === 'Admin' ? (
                <span className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-700">Admin View</span>
              ) : (
                <span className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-700">Farmer View</span>
              )}
            </div>
            {loading ? (
              <p className="mt-4 text-green-700">Loading datasets...</p>
            ) : datasets.length === 0 ? (
              <p className="mt-4 text-green-700">No datasets uploaded yet.</p>
            ) : (
              <div className="mt-6 space-y-3">
                {datasets.map((dataset) => (
                  <div key={dataset.id} className="flex flex-col gap-3 rounded-xl border border-green-100 bg-green-50 p-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold text-green-900">{dataset.datasetName || dataset.originalFileName}</p>
                      <p className="text-sm text-green-700">Uploaded by {dataset.userId} · {dataset.fileSize} bytes</p>
                    </div>
                    {user?.role === 'Admin' && (
                      <button
                        onClick={() => handleDelete(dataset.id)}
                        className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                      >
                        Delete Dataset
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Simple Yield Trend chart using recent_activity timestamps when available */}
          <div className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-green-900">Yield Trend</h3>
            <div className="mt-4">
              {stats.recent_activity && stats.recent_activity.length > 0 ? (
                <Line
                  data={{
                    labels: stats.recent_activity.map((a) => new Date(a.uploadedAt).toLocaleDateString()),
                    datasets: [
                      {
                        label: 'Sample Yield',
                        data: stats.recent_activity.map((a, i) => i + 1),
                        borderColor: '#16a34a',
                        backgroundColor: 'rgba(16,163,74,0.1)',
                      },
                    ],
                  }}
                  options={{ maintainAspectRatio: false, responsive: true, plugins: { legend: { display: false } } }}
                  height={200}
                />
              ) : (
                <p className="text-sm text-green-700">No yield trend data available.</p>
              )}
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
