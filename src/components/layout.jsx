import React, { useState } from 'react';
import { Outlet, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { FaBars, FaRecycle, FaHome, FaHistory, FaTrophy, FaClipboardList, FaUsers, FaChartBar, FaSignOutAlt, FaExclamationTriangle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui';

export const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getInitials = (name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  const residentLinks = [
    { to: '/resident', icon: <FaHome />, label: 'Dashboard' },
    { to: '/resident/history', icon: <FaHistory />, label: 'My Pickups' },
    { to: '/resident/leaderboard', icon: <FaTrophy />, label: 'Leaderboard' },
    { to: '/resident/penalties', icon: <FaExclamationTriangle />, label: 'Penalties' },
  ];

  const collectorLinks = [
    { to: '/collector', icon: <FaClipboardList />, label: 'Assigned Pickups' },
  ];

  const adminLinks = [
    { to: '/admin', icon: <FaChartBar />, label: 'Dashboard' },
    { to: '/admin/users', icon: <FaUsers />, label: 'User Management' },
  ];

  let links = [];
  if (user?.role === 'resident') links = residentLinks;
  else if (user?.role === 'collector') links = collectorLinks;
  else if (user?.role === 'society_admin' || user?.role === 'system_admin') links = adminLinks;

  return (
    <>
      <div className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <FaRecycle className="sidebar-logo" />
          <div className="sidebar-title">Smart Waste<br/>System</div>
        </div>
        
        {user && (
          <div className="sidebar-user">
            <div className="sidebar-avatar">{getInitials(user.name)}</div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{user.name}</span>
              <span className="sidebar-user-role">{user.role.replace('_', ' ')}</span>
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink 
              key={link.to} 
              to={link.to} 
              className={({isActive}) => isActive ? "nav-item active" : "nav-item"}
              end
            >
              <span className="nav-icon">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Button variant="ghost" className="w-full justify-center text-muted" onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </Button>
        </div>
      </div>
      
      {isOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={toggleSidebar}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 5
          }}
        />
      )}
    </>
  );
};

export const MainLayout = ({ allowedRoles }) => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return (
    <div className="app-container">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="main-content">
        <div className="mobile-header">
          <Button variant="ghost" onClick={() => setSidebarOpen(true)}>
            <FaBars size={24} />
          </Button>
          <h2>Smart Waste System</h2>
        </div>
        
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
