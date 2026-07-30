import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Home = () => (
  <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
    <Navbar />
    <main className="mx-auto flex max-w-7xl flex-col items-center px-4 py-20 text-center sm:px-6 lg:px-8">
      <span className="rounded-full border border-green-200 bg-white px-4 py-2 text-sm font-medium text-green-700 shadow-sm">
        Agriculture Intelligence Platform
      </span>
      <h1 className="mt-6 text-4xl font-bold tracking-tight text-green-900 sm:text-6xl">
        YieldSense AI for modern farming
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-green-700">
        Manage farm data, upload crop datasets, and monitor your agricultural workflows from a secure and responsive dashboard.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link to="/create-account" className="rounded-lg bg-green-700 px-6 py-3 font-medium text-white shadow hover:bg-green-800">
          Create Account
        </Link>
        <Link to="/login" className="rounded-lg border border-green-300 px-6 py-3 font-medium text-green-800 hover:bg-green-50">
          Sign In
        </Link>
      </div>
    </main>
    <Footer />
  </div>
);

export default Home;
