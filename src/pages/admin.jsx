import React, { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { FaRecycle, FaTrash, FaCheck, FaExclamationTriangle, FaTrophy, FaCalendarCheck, FaChartBar, FaUserShield, FaUsers, FaCog, FaSearch, FaUserPlus, FaUserEdit, FaBan, FaCalendarAlt, FaMapMarkerAlt, FaWeight, FaClock, FaCheckCircle, FaExclamationCircle, FaClipboardList, FaLeaf, FaMedal, FaHome, FaHistory, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Button, Card, CardHeader, CardBody, CardFooter, Badge, StatusProgress, Table, StatCard } from '../components/ui';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.getDashboardStats();
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !stats) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div>
      <h1 className="h2 mb-6">System Overview</h1>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          label="Total Waste Collected" 
          value={`${stats.totalWeight} kg`} 
          icon={<FaWeight />} 
          color="primary" 
        />
        <StatCard 
          label="Segregation Accuracy" 
          value={`${stats.accuracy}%`} 
          icon={<FaCheckCircle />} 
          color="success" 
        />
        <StatCard 
          label="Total Penalties Issued" 
          value={stats.totalPenalties} 
          icon={<FaExclamationCircle />} 
          color="danger" 
        />
        <StatCard 
          label="Total Pickups" 
          value={stats.totalPickups} 
          icon={<FaClipboardList />} 
          color="warning" 
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Reward Configuration (Mock)" />
          <div className="p-6">
            <p className="text-muted mb-4">Adjust the points rewarded per kg of waste based on type.</p>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-[var(--border-color)]">
                <span>Dry Waste</span>
                <span className="font-semibold text-[var(--success-color)]">10 pts/kg</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-[var(--border-color)]">
                <span>Wet Waste</span>
                <span className="font-semibold text-[var(--success-color)]">5 pts/kg</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span>E-Waste</span>
                <span className="font-semibold text-[var(--success-color)]">50 pts/kg</span>
              </div>
            </div>
          </div>
        </Card>
        
        <Card>
          <CardHeader title="Penalty Settings (Mock)" />
          <div className="p-6">
            <p className="text-muted mb-4">Rules for improper segregation.</p>
            <div className="p-4 bg-[var(--danger-light)] text-[var(--danger-hover)] rounded-md border border-[var(--danger-color)]">
              <h4 className="font-semibold mb-2">Current Rule</h4>
              <p className="text-sm">Improperly segregated waste results in a warning, +1 penalty counter, and a deduction of <strong>20 Reward Points</strong>.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await api.getUsers();
        setUsers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const columns = [
    { header: 'ID', accessor: 'id', width: '50px' },
    { header: 'Name', accessor: 'name' },
    { 
      header: 'Role', 
      accessor: 'role',
      render: (row) => (
        <Badge variant={row.role.includes('admin') ? 'primary' : row.role === 'collector' ? 'warning' : 'neutral'}>
          {row.role.replace('_', ' ')}
        </Badge>
      )
    },
    { header: 'Society', accessor: 'societyName' },
    { 
      header: 'Points', 
      accessor: 'points',
      render: (row) => row.role === 'resident' ? <span className="font-semibold text-[var(--success-color)]">{row.points}</span> : '-'
    },
    { 
      header: 'Penalties', 
      accessor: 'penalties',
      render: (row) => {
        if (row.role !== 'resident') return '-';
        return row.penalties > 0 ? <Badge variant="danger">{row.penalties}</Badge> : '0';
      }
    }
  ];

  return (
    <div>
      <h1 className="h2 mb-6">User Management</h1>
      
      <Card>
        <CardHeader title="All Users" />
        {loading ? (
          <div className="p-6 text-center text-muted">Loading users...</div>
        ) : (
          <Table columns={columns} data={users} emptyMessage="No users found." />
        )}
      </Card>
    </div>
  );
};


