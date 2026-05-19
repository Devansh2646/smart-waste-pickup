const http = require('http');

// Helper to make HTTP requests
function request(method, path, body = null) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path,
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (d) => data += d);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch(e) { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on('error', (e) => resolve({ status: 0, body: { error: e.message } }));
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function pass(msg) { console.log(`  ✅ PASS: ${msg}`); }
function fail(msg) { console.log(`  ❌ FAIL: ${msg}`); }
function section(msg) { console.log(`\n📋 ${msg}`); }

async function run() {
  console.log('=== Smart Waste Pickup - Full API Simulation ===\n');

  // 1. LOGIN - Resident
  section('1. Login as Alice (Resident)');
  const alice = await request('POST', '/api/login', { username: 'Alice' });
  if (alice.status === 200 && alice.body.role === 'resident') {
    pass(`Alice logged in | role=${alice.body.role} | societyId=${alice.body.societyId} | points=${alice.body.points}`);
  } else { fail(`Alice login failed | status=${alice.status} | ${JSON.stringify(alice.body)}`); }

  // 2. LOGIN - Collector
  section('2. Login as Tom (Collector)');
  const tom = await request('POST', '/api/login', { username: 'Tom' });
  if (tom.status === 200 && tom.body.role === 'collector') {
    pass(`Tom logged in | role=${tom.body.role} | id=${tom.body.id}`);
  } else { fail(`Tom login failed | status=${tom.status} | ${JSON.stringify(tom.body)}`); }

  // 3. LOGIN - Eve (admin)
  section('3. Login as Eve (Admin)');
  const eve = await request('POST', '/api/login', { username: 'Eve' });
  if (eve.status === 200) {
    pass(`Eve logged in | role=${eve.body.role}`);
  } else { fail(`Eve login failed | status=${eve.status} | ${JSON.stringify(eve.body)}`); }

  // 4. LOGIN - unknown user
  section('4. Login with unknown user (should return 404)');
  const unknown = await request('POST', '/api/login', { username: 'xyzunknown123' });
  if (unknown.status === 404) {
    pass(`Unknown user correctly rejected with 404`);
  } else { fail(`Expected 404 but got ${unknown.status} | ${JSON.stringify(unknown.body)}`); }

  // 5. Create Pickup (Resident)
  section('5. Create Pickup Request as Alice');
  const pickup = await request('POST', '/api/pickups', {
    residentId: alice.body.id,
    categoryId: 1,
    notes: 'Simulation test pickup'
  });
  let pickupId = null;
  if (pickup.status === 200 || pickup.status === 201) {
    pickupId = pickup.body.id || pickup.body.insertId;
    pass(`Pickup created | id=${pickupId}`);
  } else { fail(`Pickup creation failed | status=${pickup.status} | ${JSON.stringify(pickup.body)}`); }

  // 6. Get Alice's pickups
  section('6. Get Alice\'s Pickups');
  const alicePickups = await request('GET', `/api/pickups?userId=${alice.body.id}&role=resident`);
  if (alicePickups.status === 200 && Array.isArray(alicePickups.body)) {
    pass(`Got ${alicePickups.body.length} pickups for Alice`);
  } else { fail(`Get pickups failed | status=${alicePickups.status} | ${JSON.stringify(alicePickups.body)}`); }

  // 7. Get Tom's (Collector) pickups
  section('7. Get Tom\'s Assigned Pickups');
  const tomPickups = await request('GET', `/api/pickups?userId=${tom.body.id}&role=collector`);
  if (tomPickups.status === 200 && Array.isArray(tomPickups.body)) {
    pass(`Got ${tomPickups.body.length} pickups for Tom`);
  } else { fail(`Get collector pickups failed | status=${tomPickups.status} | ${JSON.stringify(tomPickups.body)}`); }

  // 8. Update Pickup Status
  if (pickupId) {
    section('8. Update Pickup Status to Assigned');
    const statusUpdate = await request('PUT', `/api/pickups/${pickupId}/status`, { status: 'Assigned' });
    if (statusUpdate.status === 200 && statusUpdate.body.success) {
      pass(`Status updated to Assigned`);
    } else { fail(`Status update failed | status=${statusUpdate.status} | ${JSON.stringify(statusUpdate.body)}`); }

    // 9. Verify Pickup (calls stored procedure + triggers)
    section('9. Verify Pickup (calls DB stored procedure + triggers)');
    const verify = await request('POST', `/api/pickups/${pickupId}/verify`, {
      weight: 3.5,
      segregationStatus: 'Proper',
      remarks: 'Simulation - proper segregation'
    });
    if (verify.status === 200 && verify.body.success) {
      pass(`Verification successful → triggers should have awarded points to Alice!`);
    } else { fail(`Verification failed | status=${verify.status} | ${JSON.stringify(verify.body)}`); }
  }

  // 10. Leaderboard
  section('10. Get Leaderboard');
  const leaderboard = await request('GET', `/api/leaderboard?societyId=${alice.body.societyId}`);
  if (leaderboard.status === 200 && Array.isArray(leaderboard.body)) {
    pass(`Got ${leaderboard.body.length} leaderboard entries`);
  } else { fail(`Leaderboard failed | status=${leaderboard.status} | ${JSON.stringify(leaderboard.body)}`); }

  // 11. Admin Stats
  section('11. Get Admin Dashboard Stats');
  const stats = await request('GET', '/api/admin/stats');
  if (stats.status === 200 && stats.body.totalPickups !== undefined) {
    pass(`Admin stats OK | totalPickups=${stats.body.totalPickups} | accuracy=${stats.body.accuracy}% | penalties=${stats.body.totalPenalties}`);
  } else { fail(`Admin stats failed | status=${stats.status} | ${JSON.stringify(stats.body)}`); }

  // 12. Get Users (Admin)
  section('12. Get All Users (Admin)');
  const users = await request('GET', '/api/users');
  if (users.status === 200 && Array.isArray(users.body)) {
    pass(`Got ${users.body.length} users`);
  } else { fail(`Get users failed | status=${users.status} | ${JSON.stringify(users.body)}`); }

  console.log('\n=== Simulation Complete ===');
}

run();
