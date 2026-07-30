import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const items = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/crop-prediction', label: 'Crop Yield Prediction' },
    { to: '/weather', label: 'Weather Analysis' },
    { to: '/soil', label: 'Soil Analysis' },
    { to: '/upload', label: 'Dataset Management' },
    { to: '/analytics', label: 'Analytics' },
    { to: '/recommendations', label: 'AI Recommendations' },
    { to: '/reports', label: 'Reports' },
    { to: '/profile', label: 'Profile' },
    { to: '/settings', label: 'Settings' },
  ];

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-72 flex-shrink-0 border-r border-green-100 bg-white p-6 lg:block">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">YieldSense</p>
          <h2 className="mt-2 text-xl font-semibold text-green-900">{user?.role || 'Guest'} Panel</h2>
        </div>
        <nav className="space-y-2">
          {items.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`block rounded-lg px-4 py-3 text-sm transition ${active ? 'bg-green-700 text-white' : 'text-green-700 hover:bg-green-50'}`}
              >
                {item.label}
              </Link>
            );
          })}

          <button
            onClick={() => logout()}
            className="mt-4 w-full rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 hover:bg-red-100"
          >
            Logout
          </button>
        </nav>
      </aside>

      {/* Mobile horizontal nav */}
      <div className="sticky bottom-0 left-0 right-0 z-40 block border-t border-green-100 bg-white p-2 lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 overflow-x-auto">
          {items.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${active ? 'bg-green-700 text-white' : 'text-green-700 hover:bg-green-50'}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
