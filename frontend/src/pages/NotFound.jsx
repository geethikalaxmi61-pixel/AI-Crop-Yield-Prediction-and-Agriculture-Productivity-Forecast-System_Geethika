import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const NotFound = () => (
  <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
    <Navbar />
    <main className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-6xl font-bold text-green-700">404</p>
      <h2 className="mt-4 text-3xl font-semibold text-green-900">Page Not Found</h2>
      <p className="mt-3 max-w-xl text-green-700">The page you are looking for does not exist or may have moved.</p>
      <Link to="/" className="mt-8 rounded-lg bg-green-700 px-6 py-3 font-medium text-white hover:bg-green-800">
        Return Home
      </Link>
    </main>
    <Footer />
  </div>
);

export default NotFound;
