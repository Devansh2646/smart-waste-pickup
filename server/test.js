const mysql = require('mysql2/promise'); 
async function test() { 
  try { 
    const pool = mysql.createPool({ host: 'localhost', user: 'root', password: 'Soundeffect72', database: 'waste_management' }); 
    const username = 'alice'; 
    const [residents] = await pool.query(`SELECT r.Resident_ID as id, CONCAT(r.First_Name, ' ', r.Last_Name) as name, 'resident' as role, r.Society_ID as societyId, ra.Total_Points as points FROM RESIDENT r LEFT JOIN REWARD_ACCOUNT ra ON r.Resident_ID = ra.Resident_ID WHERE CONCAT(r.First_Name, ' ', r.Last_Name) LIKE ?`, [`%${username}%`]); 
    console.log('Residents:', residents); 
    if (residents.length > 0) { 
      const [penalties] = await pool.query(`SELECT COUNT(*) as count FROM POINT_TRANSACTION WHERE Account_ID = (SELECT Account_ID FROM REWARD_ACCOUNT WHERE Resident_ID = ?) AND Points < 0`, [residents[0].id]); 
      console.log('Penalties:', penalties); 
    } 
    process.exit(0); 
  } catch(e) { 
    console.error('DB Error:', e); 
    process.exit(1); 
  } 
} 
test();
