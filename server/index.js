const express = require('express');
const cors = require('cors');
const pool = require('./db');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------
// AUTH (Mock login using DB data)
// ---------------------------------------------------------
// Known admin users — checked BEFORE any DB lookup so DB residents never override them
const ADMIN_USERS = [
  { keywords: ['grace', 'grace kim', 'admin'], user: { id: 5, name: 'Grace Kim', role: 'society_admin', societyId: 1, points: 0, penalties: 0 } },
  { keywords: ['system'],                      user: { id: 6, name: 'System Root', role: 'system_admin', societyId: null, points: 0, penalties: 0 } },
];

app.post('/api/login', async (req, res) => {
  const { username } = req.body;
  const lc = username.toLowerCase().trim();
  try {
    // Check admin registry FIRST — prevents DB residents from overriding admin accounts
    const adminMatch = ADMIN_USERS.find(a => a.keywords.some(k => lc === k || lc.includes(k)));
    if (adminMatch) {
      return res.json(adminMatch.user);
    }

    // Check resident
    const [residents] = await pool.query(`
      SELECT r.Resident_ID as id, CONCAT(r.First_Name, ' ', r.Last_Name) as name, 
             'resident' as role, r.Society_ID as societyId, ra.Total_Points as points
      FROM RESIDENT r
      LEFT JOIN REWARD_ACCOUNT ra ON r.Resident_ID = ra.Resident_ID
      WHERE CONCAT(r.First_Name, ' ', r.Last_Name) LIKE ?
    `, [`%${username}%`]);

    if (residents.length > 0) {
      // Get penalties from transactions
      const [penalties] = await pool.query(`
        SELECT COUNT(*) as count FROM POINT_TRANSACTION 
        WHERE Account_ID = (SELECT Account_ID FROM REWARD_ACCOUNT WHERE Resident_ID = ?) 
        AND Points < 0
      `, [residents[0].id]);
      residents[0].penalties = penalties[0].count;
      return res.json(residents[0]);
    }

    // Check collector
    const [collectors] = await pool.query(`
      SELECT Collector_ID as id, CONCAT(First_Name, ' ', Last_Name) as name, 
             'collector' as role, NULL as societyId, 0 as points, 0 as penalties
      FROM COLLECTOR
      WHERE CONCAT(First_Name, ' ', Last_Name) LIKE ?
    `, [`%${username}%`]);

    if (collectors.length > 0) return res.json(collectors[0]);

    res.status(404).json({ error: 'User not found' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
});

// ---------------------------------------------------------
// RESIDENT APIs
// ---------------------------------------------------------
app.post('/api/pickups', async (req, res) => {
  const { residentId, type, date, address } = req.body;
  // Use today's date as fallback if none provided
  const requestDate = date || new Date().toISOString().split('T')[0];
  try {
    // Case-insensitive category lookup (DB has 'E-Waste', frontend may send 'E-waste')
    const [category] = await pool.query(
      'SELECT Category_ID FROM WASTE_CATEGORY WHERE LOWER(Name) = LOWER(?)', [type]
    );
    const catId = category.length > 0 ? category[0].Category_ID : 1;

    const [result] = await pool.query(`
      INSERT INTO PICKUP_REQUEST (Resident_ID, Category_ID, Request_Date, Status)
      VALUES (?, ?, ?, 'Assigned')
    `, [residentId, catId, requestDate]);

    // Directly assign to Collector_ID 1 (Tom Hardy) for demo purposes
    await pool.query(
      'INSERT INTO COLLECTOR_ASSIGNMENT (Request_ID, Collector_ID) VALUES (?, ?)',
      [result.insertId, 1]
    );

    res.json({ id: result.insertId, status: 'Assigned' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
});

// GET pickups (both resident and collector use this route, filtered by role logic)
app.get('/api/pickups', async (req, res) => {
  const { userId, role } = req.query;
  try {
    let query = `
      SELECT pr.Request_ID as id, pr.Resident_ID as residentId,
             DATE_FORMAT(pr.Request_Date, '%Y-%m-%d') as date, pr.Status as status,
             wc.Name as type, CONCAT(r.First_Name, ' ', r.Last_Name) as resident,
             CONCAT('Apt ', r.Apartment_Number, ', ', s.Name) as address,
             vr.Segregation_Status as segregationStatus, vr.Notes as remarks,
             -- We don't have weight in DB currently, mock it or leave null
             NULL as weight
      FROM PICKUP_REQUEST pr
      JOIN RESIDENT r ON pr.Resident_ID = r.Resident_ID
      JOIN SOCIETY s ON r.Society_ID = s.Society_ID
      JOIN WASTE_CATEGORY wc ON pr.Category_ID = wc.Category_ID
      LEFT JOIN VERIFICATION_RECORD vr ON pr.Request_ID = vr.Request_ID
      LEFT JOIN COLLECTOR_ASSIGNMENT ca ON pr.Request_ID = ca.Request_ID
    `;

    const params = [];
    if (role === 'resident') {
      query += ` WHERE pr.Resident_ID = ?`;
      params.push(userId);
    } else if (role === 'collector') {
      query += ` WHERE ca.Collector_ID = ?`;
      params.push(userId);
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/api/leaderboard', async (req, res) => {
  const { societyId } = req.query;
  try {
    let query = `
      SELECT Resident_ID as id, CONCAT(First_Name, ' ', Last_Name) as name, Total_Points as points
      FROM Top_Residents_View
    `;
    const params = [];
    if (societyId && societyId !== 'null') {
       query += ` WHERE Society_Name = (SELECT Name FROM SOCIETY WHERE Society_ID = ?)`;
       params.push(societyId);
    }
    
    const [rows] = await pool.query(query, params);
    
    // Append penalties count
    for (let r of rows) {
      const [pen] = await pool.query(`
        SELECT COUNT(*) as count FROM POINT_TRANSACTION 
        WHERE Account_ID = (SELECT Account_ID FROM REWARD_ACCOUNT WHERE Resident_ID = ?) 
        AND Points < 0
      `, [r.id]);
      r.penalties = pen[0].count;
    }
    
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
});

// ---------------------------------------------------------
// COLLECTOR APIs
// ---------------------------------------------------------
app.put('/api/pickups/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    await pool.query('UPDATE PICKUP_REQUEST SET Status = ? WHERE Request_ID = ?', [status, req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
});

app.post('/api/pickups/:id/verify', async (req, res) => {
  const { weight, segregationStatus, remarks } = req.body;
  try {
    // Calling the stored procedure created earlier
    await pool.query('CALL Process_Verification_Transaction(?, ?, ?)', [req.params.id, segregationStatus, remarks]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Transaction failed or already completed' });
  }
});

// ---------------------------------------------------------
// ADMIN APIs
// ---------------------------------------------------------
app.get('/api/admin/stats', async (req, res) => {
  try {
    const [completed] = await pool.query("SELECT COUNT(*) as count FROM PICKUP_REQUEST WHERE Status = 'Completed'");
    const [proper] = await pool.query("SELECT COUNT(*) as count FROM VERIFICATION_RECORD WHERE Segregation_Status = 'Proper'");
    const [penalties] = await pool.query("SELECT COUNT(*) as count FROM POINT_TRANSACTION WHERE Points < 0");
    const [allReqs] = await pool.query("SELECT COUNT(*) as count FROM PICKUP_REQUEST");
    
    const acc = completed[0].count > 0 ? Math.round((proper[0].count / completed[0].count) * 100) : 0;

    res.json({
      totalWeight: (completed[0].count * 5).toFixed(1), // Mocking weight as 5kg per pickup for now
      accuracy: acc,
      totalPenalties: penalties[0].count,
      totalPickups: allReqs[0].count
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
});

app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT r.Resident_ID as id, CONCAT(r.First_Name, ' ', r.Last_Name) as name, 
             'resident' as role, s.Name as societyName, ra.Total_Points as points
      FROM RESIDENT r
      JOIN SOCIETY s ON r.Society_ID = s.Society_ID
      LEFT JOIN REWARD_ACCOUNT ra ON r.Resident_ID = ra.Resident_ID
    `);
    
    for (let r of rows) {
      const [pen] = await pool.query(`
        SELECT COUNT(*) as count FROM POINT_TRANSACTION 
        WHERE Account_ID = (SELECT Account_ID FROM REWARD_ACCOUNT WHERE Resident_ID = ?) 
        AND Points < 0
      `, [r.id]);
      r.penalties = pen[0].count;
    }
    
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
