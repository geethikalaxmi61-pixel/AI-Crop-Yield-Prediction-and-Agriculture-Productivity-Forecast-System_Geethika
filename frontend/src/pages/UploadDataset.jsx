import { useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import api from '../services/authService';

const UploadDataset = () => {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [datasetName, setDatasetName] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const dropRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setMessage('Please choose a CSV or XLSX file');
    setLoading(true);
    setMessage('');
    try {
      const token = localStorage.getItem('yieldsense_token');
      const form = new FormData();
      form.append('file', file);
      if (datasetName) form.append('datasetName', datasetName);
      const resp = await api.post('/upload', form, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setMessage(`Uploaded: ${resp.data.originalFileName}`);
      setFile(null);
      setDatasetName('');
      setProgress(0);
    } catch (err) {
      console.error(err);
      setMessage('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const f = e.dataTransfer.files?.[0];
    if (f) setFile(f);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-10">
          <div className="rounded-2xl border border-green-100 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">Upload Dataset</p>
            <h2 className="mt-2 text-3xl font-semibold text-green-900">Upload CSV / XLSX</h2>

            <form onSubmit={handleSubmit} className="mt-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Dataset name (optional)"
                  value={datasetName}
                  onChange={(e) => setDatasetName(e.target.value)}
                  className="rounded-md border border-green-100 p-2"
                />

                <div
                  ref={dropRef}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  className="flex h-28 items-center justify-center rounded-md border-2 border-dashed border-green-200 bg-green-50 p-4 text-center"
                >
                  <div>
                    <p className="text-sm text-green-700">Drag & drop CSV or XLSX here</p>
                    <p className="mt-2 text-xs text-green-500">or click to choose a file</p>
                    <input
                      type="file"
                      accept=".csv,.xlsx"
                      onChange={(e) => setFile(e.target.files[0])}
                      className="mt-2 block w-full cursor-pointer bg-transparent"
                    />
                    {file && <p className="mt-2 text-sm text-green-900">Selected: {file.name}</p>}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-800"
                >
                  {loading ? 'Uploading...' : 'Upload'}
                </button>

                <div className="flex-1">
                  <div className="h-2 w-full rounded bg-green-100">
                    <div className="h-2 rounded bg-green-600" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="mt-1 text-sm text-green-700">{message || (progress ? `${progress}%` : '')}</p>
                </div>
              </div>
            </form>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default UploadDataset;
