import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Public
import { Home, Login, Unauthorized } from './pages/public';

// Layout
import { MainLayout } from './components/layout';

// Resident
import { ResidentDashboard, PickupHistory, Leaderboard, Penalties } from './pages/resident';

// Collector
import { CollectorDashboard } from './pages/collector';

// Admin
import { AdminDashboard, UserManagement } from './pages/admin';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Resident Routes */}
          <Route path="/resident" element={<MainLayout allowedRoles={['resident']} />}>
            <Route index element={<ResidentDashboard />} />
            <Route path="history" element={<PickupHistory />} />
            <Route path="leaderboard" element={<Leaderboard />} />
            <Route path="penalties" element={<Penalties />} />
          </Route>

          {/* Collector Routes */}
          <Route path="/collector" element={<MainLayout allowedRoles={['collector']} />}>
            <Route index element={<CollectorDashboard />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={<MainLayout allowedRoles={['society_admin', 'system_admin']} />}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
          </Route>

          {/* Catch All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
