const express = require('express');
const app = express();

app.use(express.json());
app.use(express.static(__dirname));

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '@#@#sagor';
let activeUsersLocation = {};

app.post('/api/update-location', (req, res) => {
  const { email, latitude, longitude, time } = req.body;
  if (!email || !latitude || !longitude) {
    return res.status(400).json({ success: false });
  }
  activeUsersLocation[email] = {
    email,
    latitude,
    longitude,
    lastUpdated: time || new Date().toLocaleTimeString()
  };
  res.json({ success: true });
});

app.post('/api/admin/locations', (req, res) => {
  const inputPass = (req.body.password || '').trim();
  if (inputPass !== ADMIN_PASSWORD) {
    return res.status(401).json({ authorized: false, message: 'ভুল অ্যাডমিন পাসওয়ার্ড!' });
  }
  res.json({
    authorized: true,
    locations: Object.values(activeUsersLocation)
  });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
