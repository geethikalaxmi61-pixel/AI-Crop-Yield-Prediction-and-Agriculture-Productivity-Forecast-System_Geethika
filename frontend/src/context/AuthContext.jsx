import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('yieldsense_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('yieldsense_user');
    const storedToken = localStorage.getItem('yieldsense_token');

    if (storedUser && storedToken) {
      try {
        const u = JSON.parse(storedUser);
        // normalize role to Title case expected by RoleBasedRoute
        if (u && u.role) {
          const r = String(u.role).toLowerCase();
          u.role = r === 'admin' ? 'Admin' : r === 'researcher' ? 'Researcher' : 'Farmer';
        }
        console.log('AuthProvider: loaded user from storage', u);
        setUser(u);
      } catch (e) {
        console.log('AuthProvider: failed to parse stored user', e);
        setUser(JSON.parse(storedUser));
      }
      setToken(storedToken);
      // set default axios auth header for convenience
      api.defaults.headers.common.Authorization = `Bearer ${storedToken}`;
    }

    setLoading(false);
  }, []);

  const login = (authUser, authToken) => {
    // normalize incoming user role
    if (authUser && authUser.role) {
      const r = String(authUser.role).toLowerCase();
      authUser.role = r === 'admin' ? 'Admin' : r === 'researcher' ? 'Researcher' : 'Farmer';
    }
    console.log('AuthProvider: login setUser', authUser);
    setUser(authUser);
    setToken(authToken);
    localStorage.setItem('yieldsense_user', JSON.stringify(authUser));
    localStorage.setItem('yieldsense_token', authToken);
    // set axios default header
    api.defaults.headers.common.Authorization = `Bearer ${authToken}`;
    console.log('AuthProvider: set axios Authorization header');
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('yieldsense_user');
    localStorage.removeItem('yieldsense_token');
    // remove axios default header
    delete api.defaults.headers.common.Authorization;
  };

  const value = useMemo(() => ({ user, token, loading, login, logout }), [user, token, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
