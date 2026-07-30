import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './src/context/AuthContext';
import ProtectedRoute from './src/components/ProtectedRoute';
import RoleBasedRoute from './src/components/RoleBasedRoute';
import Home from './src/pages/Home';
import Login from './src/pages/Login';
import CreateAccount from './src/pages/CreateAccount';
import AdminLogin from './src/pages/AdminLogin';
import Dashboard from './src/pages/Dashboard';
import Profile from './src/pages/Profile';
import AdminDashboard from './src/pages/AdminDashboard';
import FarmerDashboard from './src/pages/FarmerDashboard';
import UploadDataset from './src/pages/UploadDataset';
import MyDatasets from './src/pages/MyDatasets';
import Preprocessing from './src/pages/Preprocessing';
import CropPrediction from './src/pages/CropPrediction';
import Weather from './src/pages/Weather';
import Soil from './src/pages/Soil';
import Analytics from './src/pages/Analytics';
import Recommendations from './src/pages/Recommendations';
import Reports from './src/pages/Reports';
import Settings from './src/pages/Settings';
import NotFound from './src/pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/create-account" element={<CreateAccount />} />
        <Route path="/admin-login" element={<AdminLogin />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<RoleBasedRoute allowedRoles={['Farmer', 'Admin']} />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/farmer-dashboard" element={<FarmerDashboard />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/upload" element={<UploadDataset />} />
            <Route path="/datasets" element={<MyDatasets />} />
            <Route path="/preprocessing" element={<Preprocessing />} />
            <Route path="/crop-prediction" element={<CropPrediction />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="/soil" element={<Soil />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
