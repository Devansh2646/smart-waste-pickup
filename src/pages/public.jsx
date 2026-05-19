import React, { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { FaRecycle, FaTrash, FaCheck, FaExclamationTriangle, FaTrophy, FaCalendarCheck, FaChartBar, FaUserShield, FaUsers, FaCog, FaSearch, FaUserPlus, FaUserEdit, FaBan, FaCalendarAlt, FaMapMarkerAlt, FaWeight, FaClock, FaCheckCircle, FaExclamationCircle, FaClipboardList, FaLeaf, FaMedal, FaHome, FaHistory, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Button, Card, CardHeader, CardBody, CardFooter, Badge, StatusProgress, Table, StatCard } from '../components/ui';

export const Home = () => {
  return (
    <div className="home-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--surface-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success-color)', fontSize: '1.5rem', fontWeight: 'bold' }}>
          <FaRecycle /> SmartWaste
        </div>
        <div>
          <Link to="/login"><Button variant="outline">Log In</Button></Link>
        </div>
      </header>

      <main style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
        <h1 className="h1 mb-4" style={{ maxWidth: '800px', background: 'linear-gradient(to right, var(--success-color), var(--primary-color))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Smart Waste Pickup System
        </h1>
        <p className="text-muted mb-8" style={{ maxWidth: '600px', fontSize: '1.125rem' }}>
          Contributing to Sustainable Development Goals (SDG 11 & 12). Track your waste, ensure proper segregation, earn rewards, and compete on your society's leaderboard.
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', margin: '2rem 0' }}>
          <Link to="/login"><Button size="lg" variant="success">Get Started</Button></Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-12" style={{ maxWidth: '1000px', width: '100%' }}>
          <div className="card p-6" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', color: 'var(--primary-color)', marginBottom: '1rem' }}><FaLeaf /></div>
            <h3 className="h3 mb-2">Track & Segregate</h3>
            <p className="text-muted text-sm">Request pickups and ensure proper segregation of Wet, Dry, and E-waste.</p>
          </div>
          <div className="card p-6" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', color: 'var(--success-color)', marginBottom: '1rem' }}><FaMedal /></div>
            <h3 className="h3 mb-2">Earn Rewards</h3>
            <p className="text-muted text-sm">Get points for proper disposal and redeem them for exciting benefits.</p>
          </div>
          <div className="card p-6" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', color: 'var(--warning-color)', marginBottom: '1rem' }}><FaRecycle /></div>
            <h3 className="h3 mb-2">Society Leaderboard</h3>
            <p className="text-muted text-sm">Compete with your neighbors to become the top recycler in your community.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export const Login = () => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const user = await api.login(username);
      login(user);
      
      // Redirect based on role
      if (user.role === 'resident') navigate('/resident');
      else if (user.role === 'collector') navigate('/collector');
      else navigate('/admin');
    } catch (err) {
      setError(err.message || 'User not found. Try: Alice, Tom, or Grace');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', backgroundColor: 'var(--bg-color)' }}>
      <Card style={{ maxWidth: '400px', width: '100%' }}>
        <CardHeader 
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
              <FaRecycle color="var(--success-color)" /> Login
            </div>
          } 
          style={{ textAlign: 'center', justifyContent: 'center' }} 
        />
        <CardBody>
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Username (Hint: Alice, Tom, or Grace)</label>
              <input 
                type="text" 
                className="form-input" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your name..."
                required
              />
            </div>
            {error && <div style={{ color: 'var(--danger-color)', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</div>}
            <Button type="submit" className="w-full" variant="primary" disabled={loading}>
              {loading ? 'Logging in...' : 'Sign In'}
            </Button>
          </form>
          
          <div className="mt-6 p-4" style={{ backgroundColor: 'var(--surface-hover)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' }}>
            <p className="font-semibold mb-2">Demo Accounts:</p>
            <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-muted)' }}>
              <li><strong>Alice</strong> - Resident</li>
              <li><strong>Tom</strong> - Collector</li>
              <li><strong>Grace</strong> - Admin</li>
            </ul>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export const Unauthorized = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center' }}>
      <h1 className="h1 mb-4 text-danger">401 - Unauthorized</h1>
      <p className="text-muted mb-8">You do not have permission to access this page.</p>
      <Link to="/"><Button>Return Home</Button></Link>
    </div>
  );
};


