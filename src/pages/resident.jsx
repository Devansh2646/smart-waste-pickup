import React, { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { FaRecycle, FaTrash, FaCheck, FaExclamationTriangle, FaTrophy, FaCalendarCheck, FaChartBar, FaUserShield, FaUsers, FaCog, FaSearch, FaUserPlus, FaUserEdit, FaBan, FaCalendarAlt, FaMapMarkerAlt, FaWeight, FaClock, FaCheckCircle, FaExclamationCircle, FaClipboardList, FaLeaf, FaMedal, FaHome, FaHistory, FaSignOutAlt, FaTruck } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Button, Card, CardHeader, CardBody, CardFooter, Badge, StatusProgress, Table, StatCard } from '../components/ui';

export const Leaderboard = () => {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaders = async () => {
      try {
        const data = await api.getLeaderboard(user.societyId);
        setLeaders(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaders();
  }, [user.societyId]);

  const columns = [
    { 
      header: 'Rank', 
      accessor: 'rank',
      render: (row) => {
        let icon = null;
        if (row.rank === 1) icon = <FaMedal color="#fbbf24" size={20} />;
        else if (row.rank === 2) icon = <FaMedal color="#94a3b8" size={20} />;
        else if (row.rank === 3) icon = <FaMedal color="#b45309" size={20} />;
        return <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}>{row.rank} {icon}</div>;
      }
    },
    { header: 'Name', accessor: 'name' },
    { 
      header: 'Points', 
      accessor: 'points',
      render: (row) => <Badge variant="success">{row.points} pts</Badge>
    },
    { 
      header: 'Penalties', 
      accessor: 'penalties',
      render: (row) => row.penalties > 0 ? <Badge variant="danger">{row.penalties}</Badge> : '-'
    }
  ];

  const rankedData = leaders.map((leader, index) => ({ ...leader, rank: index + 1 }));

  return (
    <div>
      <h1 className="h2 mb-6">Society Leaderboard</h1>
      
      <Card>
        <CardHeader title="Top Recyclers This Month" />
        {loading ? (
          <div className="p-6 text-center text-muted">Loading leaderboard...</div>
        ) : (
          <Table columns={columns} data={rankedData} emptyMessage="No data available." />
        )}
      </Card>
    </div>
  );
};

export const Penalties = () => {
  const { user } = useAuth();
  const [penaltyPickups, setPenaltyPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPenalties = async () => {
      try {
        const data = await api.getPickups(user.id, 'resident');
        // Filter for completed pickups with improper segregation
        const improper = data.filter(p => p.status === 'Completed' && p.segregationStatus === 'Improper');
        setPenaltyPickups(improper.sort((a, b) => b.id - a.id));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPenalties();
  }, [user.id]);

  const columns = [
    { header: 'Pickup ID', accessor: 'id', width: '80px' },
    { header: 'Date', accessor: 'date' },
    { 
      header: 'Waste Type', 
      accessor: 'type',
      render: (row) => <Badge variant="neutral">{row.type}</Badge>
    },
    { 
      header: 'Reason / Remarks', 
      accessor: 'remarks',
      render: (row) => <span className="text-muted">{row.remarks || 'Improper segregation'}</span>
    },
    { 
      header: 'Penalty', 
      accessor: 'penalty',
      render: () => <Badge variant="danger">-20 Points</Badge>
    }
  ];

  return (
    <div>
      <h1 className="h2 mb-6">My Penalties</h1>
      
      <div className="mb-6 p-4 rounded-md" style={{ backgroundColor: 'var(--danger-light)', color: 'var(--danger-hover)', border: '1px solid var(--danger-color)' }}>
        <strong>Current Total Warning/Penalties:</strong> {user.penalties}
      </div>

      <Card>
        <CardHeader title="Penalty History" />
        {loading ? (
          <div className="p-6 text-center text-muted">Loading penalties...</div>
        ) : (
          <Table columns={columns} data={penaltyPickups} emptyMessage="Great job! You have no penalties." />
        )}
      </Card>
    </div>
  );
};

export const PickupHistory = () => {
  const { user } = useAuth();
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPickups = async () => {
      try {
        const data = await api.getPickups(user.id, 'resident');
        setPickups(data.sort((a, b) => b.id - a.id));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPickups();
  }, [user.id]);

  const columns = [
    { header: 'ID', accessor: 'id', width: '50px' },
    { header: 'Date', accessor: 'date' },
    { 
      header: 'Type', 
      accessor: 'type',
      render: (row) => (
        <Badge variant={row.type === 'E-waste' ? 'warning' : row.type === 'Wet' ? 'success' : 'primary'}>
          {row.type}
        </Badge>
      )
    },
    { 
      header: 'Status', 
      accessor: 'status',
      render: (row) => {
        let v = 'neutral';
        if (row.status === 'Completed') v = 'success';
        if (row.status === 'Picked Up') v = 'primary';
        return <Badge variant={v}>{row.status}</Badge>;
      }
    },
    { 
      header: 'Segregation', 
      accessor: 'segregationStatus',
      render: (row) => row.segregationStatus ? (
        <Badge variant={row.segregationStatus === 'Proper' ? 'success' : 'danger'}>
          {row.segregationStatus}
        </Badge>
      ) : '-'
    },
    { 
      header: 'Weight (kg)', 
      accessor: 'weight',
      render: (row) => row.weight || '-'
    }
  ];

  return (
    <div>
      <h1 className="h2 mb-6">Pickup History</h1>
      
      {pickups.length > 0 && pickups[0].status !== 'Completed' && (
        <Card className="mb-6">
          <CardHeader title={`Active Request #${pickups[0].id}`} />
          <CardBody>
            <StatusProgress 
              steps={[
                { id: 'Assigned', label: 'Requested' },
                { id: 'Picked Up', label: 'Collected' },
                { id: 'Completed', label: 'Verified' }
              ]} 
              currentStep={pickups[0].status} 
            />
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader title="All Requests" />
        {loading ? (
          <div className="p-6 text-center text-muted">Loading history...</div>
        ) : (
          <Table columns={columns} data={pickups} emptyMessage="No pickups found." />
        )}
      </Card>
    </div>
  );
};

export const ResidentDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [formData, setFormData] = useState({
    type: 'Dry',
    date: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createPickup({
        residentId: user.id,
        ...formData
      });
      setSuccessMsg('Pickup requested successfully!');
      setFormData({ type: 'Dry', date: '' });
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="h2 mb-6">Welcome, {user.name}</h1>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatCard 
          label="Reward Points" 
          value={user.points} 
          icon={<FaMedal />} 
          color="success" 
        />
        <StatCard 
          label="Warning/Penalties" 
          value={user.penalties} 
          icon={<FaExclamationTriangle />} 
          color="danger" 
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Request a Pickup" />
          <CardBody>
            {successMsg && (
              <div className="mb-4 p-3 rounded-md" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success-hover)', border: '1px solid var(--success-color)' }}>
                {successMsg}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Waste Type</label>
                <select 
                  className="form-select" 
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                >
                  <option value="Dry">Dry Waste</option>
                  <option value="Wet">Wet Waste</option>
                  <option value="E-waste">E-Waste</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Date</label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  required
                />
              </div>
              <Button type="submit" variant="primary" disabled={loading} className="w-full mt-4">
                <FaTruck /> {loading ? 'Submitting...' : 'Request Pickup'}
              </Button>
            </form>
          </CardBody>
        </Card>
        
        <Card>
          <CardHeader title="Quick Guidelines" />
          <CardBody>
            <ul style={{ listStylePosition: 'inside', color: 'var(--text-muted)', lineHeight: '1.8' }}>
              <li><strong style={{ color: 'var(--text-main)' }}>Dry Waste:</strong> Paper, plastics, metal, glass. Should be clean.</li>
              <li><strong style={{ color: 'var(--text-main)' }}>Wet Waste:</strong> Kitchen waste, food leftovers, garden waste.</li>
              <li><strong style={{ color: 'var(--text-main)' }}>E-Waste:</strong> Old electronics, batteries, wires. (High Reward points)</li>
            </ul>
            <div className="mt-6 p-4 rounded-md" style={{ backgroundColor: 'var(--danger-light)', color: 'var(--danger-hover)' }}>
              <strong>Note:</strong> Improper segregation will lead to penalties and point deductions.
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};


