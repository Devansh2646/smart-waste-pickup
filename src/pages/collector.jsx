import React, { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { FaRecycle, FaTrash, FaCheck, FaExclamationTriangle, FaTrophy, FaCalendarCheck, FaChartBar, FaUserShield, FaUsers, FaCog, FaSearch, FaUserPlus, FaUserEdit, FaBan, FaCalendarAlt, FaMapMarkerAlt, FaWeight, FaClock, FaCheckCircle, FaExclamationCircle, FaClipboardList, FaLeaf, FaMedal, FaHome, FaHistory, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Button, Card, CardHeader, CardBody, CardFooter, Badge, StatusProgress, Table, StatCard } from '../components/ui';

export const CollectorDashboard = () => {
  const { user } = useAuth();
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPickup, setSelectedPickup] = useState(null);
  
  // Verification Form State
  const [weight, setWeight] = useState('');
  const [segregationStatus, setSegregationStatus] = useState('Proper');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPickups = async () => {
    setLoading(true);
    try {
      const data = await api.getPickups(user.id, 'collector');
      setPickups(data.sort((a, b) => {
        // Active pickups first
        if (a.status !== 'Completed' && b.status === 'Completed') return -1;
        if (a.status === 'Completed' && b.status !== 'Completed') return 1;
        return b.id - a.id;
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  const handleUpdateStatus = async (pickupId, status) => {
    try {
      await api.updatePickupStatus(pickupId, status);
      fetchPickups();
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.verifyPickup(selectedPickup.id, {
        weight: parseFloat(weight),
        segregationStatus,
        remarks
      });
      setSelectedPickup(null);
      setWeight('');
      setRemarks('');
      setSegregationStatus('Proper');
      fetchPickups();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { header: 'ID', accessor: 'id', width: '50px' },
    { header: 'Date', accessor: 'date' },
    { header: 'Resident', accessor: 'resident' },
    { header: 'Address', accessor: 'address' },
    { 
      header: 'Type', 
      accessor: 'type',
      render: (row) => <Badge variant="neutral">{row.type}</Badge>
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
      header: 'Actions', 
      accessor: 'actions',
      render: (row) => {
        if (row.status === 'Assigned' || row.status === 'Pending') {
          return <Button size="sm" onClick={() => setSelectedPickup(row)}>Mark Picked Up</Button>;
        }
        return <span className="text-muted text-sm">Done</span>;
      }
    }
  ];

  return (
    <div>
      <h1 className="h2 mb-6">Collector Dashboard</h1>
      
      {selectedPickup && (
        <Card className="mb-6" style={{ border: '2px solid var(--primary-color)' }}>
          <CardHeader title={`Verify Pickup #${selectedPickup.id}`} />
          <CardBody>
            <form onSubmit={handleVerify} className="grid md:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  className="form-input" 
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Segregation Status</label>
                <select 
                  className="form-select" 
                  value={segregationStatus}
                  onChange={(e) => setSegregationStatus(e.target.value)}
                >
                  <option value="Proper">Proper Segregation</option>
                  <option value="Improper">Improper Segregation (Penalty)</option>
                </select>
              </div>
              <div className="form-group md:col-span-2">
                <label className="form-label">Remarks</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Optional remarks..."
                />
              </div>
              <div className="md:col-span-2 flex gap-2">
                <Button type="submit" variant="success" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Complete Verification'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setSelectedPickup(null)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader title="Assigned Pickups" />
        {loading ? (
          <div className="p-6 text-center text-muted">Loading pickups...</div>
        ) : (
          <Table columns={columns} data={pickups} emptyMessage="No pickups assigned." />
        )}
      </Card>
    </div>
  );
};


