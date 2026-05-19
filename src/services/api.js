const handleResponse = async (res) => {
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.details || error.error || 'API Request failed');
  }
  return res.json();
};

export const api = {
  // Auth
  login: async (username) => {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username })
    });
    return handleResponse(res);
  },

  // Resident APIs
  createPickup: async (pickupData) => {
    const res = await fetch('/api/pickups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pickupData)
    });
    return handleResponse(res);
  },

  getPickups: async (userId, role) => {
    const res = await fetch(`/api/pickups?userId=${userId}&role=${role}`);
    return handleResponse(res);
  },

  getLeaderboard: async (societyId) => {
    const res = await fetch(`/api/leaderboard?societyId=${societyId}`);
    return handleResponse(res);
  },

  // Collector APIs
  verifyPickup: async (pickupId, verificationData) => {
    const res = await fetch(`/api/pickups/${pickupId}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(verificationData)
    });
    return handleResponse(res);
  },
  
  updatePickupStatus: async (pickupId, status) => {
     const res = await fetch(`/api/pickups/${pickupId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return handleResponse(res);
  },

  // Admin APIs
  getDashboardStats: async () => {
    const res = await fetch('/api/admin/stats');
    return handleResponse(res);
  },

  getUsers: async () => {
    const res = await fetch('/api/users');
    return handleResponse(res);
  }
};
