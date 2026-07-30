import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const Weather = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-10">
          <h2 className="text-2xl font-semibold text-green-900">Weather Analysis</h2>
          <p className="mt-4 text-green-700">Temperature, rainfall, and forecast visualizations will be shown here.</p>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default Weather;
