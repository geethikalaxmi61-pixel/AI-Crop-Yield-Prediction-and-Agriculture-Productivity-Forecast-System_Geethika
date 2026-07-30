import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="border-b border-green-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3 text-xl font-semibold text-green-800">
            <img src="/logo192.png" alt="logo" className="h-8 w-8 rounded" />
            <span>YieldSense AI</span>
          </Link>
          <div className="hidden md:block">
            <input type="search" placeholder="Search farms, datasets..." className="w-80 rounded-lg border border-green-100 px-3 py-2 text-sm outline-none" />
          </div>
        </div>
        <nav className="flex items-center gap-4 text-sm text-green-700">
          {!user ? (
            <>
              <Link to="/" className="hover:text-green-900">Home</Link>
              <Link to="/login" className="hover:text-green-900">Login</Link>
              <Link to="/create-account" className="hover:text-green-900">Create Account</Link>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <Link to={user.role === 'Admin' ? '/admin-dashboard' : '/farmer-dashboard'} className="hover:text-green-900">
                  Dashboard
                </Link>
                <div className="hidden sm:block rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">{user?.role}</div>
                <div className="text-sm text-green-700">{new Date().toLocaleString()}</div>
              </div>
              <Link to="/profile" className="hover:text-green-900">Profile</Link>
              <button onClick={handleLogout} className="rounded bg-green-700 px-3 py-2 text-white hover:bg-green-800">
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
