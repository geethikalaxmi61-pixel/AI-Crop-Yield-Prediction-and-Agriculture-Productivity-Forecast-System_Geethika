import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import api from '../services/authService';

const MyDatasets = () => {
  const { user } = useAuth();
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('yieldsense_token');
        const resp = await api.get('/datasets', { headers: { Authorization: `Bearer ${token}` } });
        setDatasets(resp.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('yieldsense_token');
      await api.delete(`/datasets/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setDatasets((cur) => cur.filter((d) => d.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownload = async (id, name) => {
    try {
      const token = localStorage.getItem('yieldsense_token');
      const resp = await api.get(`/datasets/${id}/download`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([resp.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', name || 'dataset');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error('Download failed', err);
    }
  };

  const handlePreprocess = async (id) => {
    // Placeholder: call preprocessing endpoint when available
    try {
      alert('Preprocessing started for dataset ' + id);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-10">
          <div className="rounded-2xl border border-green-100 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">My Datasets</p>
            <h2 className="mt-2 text-3xl font-semibold text-green-900">Uploaded Data</h2>

            {loading ? (
              <p className="mt-4 text-green-700">Loading...</p>
            ) : datasets.length === 0 ? (
              <p className="mt-4 text-green-700">No datasets found.</p>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full table-auto">
                  <thead>
                    <tr className="text-left text-sm text-green-700">
                      <th className="px-4 py-2">Dataset Name</th>
                      <th className="px-4 py-2">Upload Date</th>
                      <th className="px-4 py-2">File Size</th>
                      <th className="px-4 py-2">Status</th>
                      <th className="px-4 py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="mt-2">
                    {datasets.map((ds) => (
                      <tr key={ds.id} className="border-t border-green-100 bg-green-50">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-green-900">{ds.datasetName || ds.originalFileName}</div>
                          <div className="text-sm text-green-700">{ds.originalFileName}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-green-700">{new Date(ds.uploadedAt).toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm text-green-700">{(ds.fileSize / 1024).toFixed(1)} KB</td>
                        <td className="px-4 py-3 text-sm text-green-700">{ds.status}</td>
                        <td className="px-4 py-3 text-sm text-green-700">
                          <div className="flex gap-2">
                            <button onClick={() => handleDownload(ds.id, ds.originalFileName)} className="rounded px-3 py-2 text-sm text-green-700 hover:bg-green-100">View</button>
                            <button onClick={() => handlePreprocess(ds.id)} className="rounded px-3 py-2 text-sm text-blue-700 hover:bg-blue-100">Preprocess</button>
                            <button onClick={() => handleDelete(ds.id)} className="rounded px-3 py-2 text-sm text-red-700 hover:bg-red-100">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default MyDatasets;
