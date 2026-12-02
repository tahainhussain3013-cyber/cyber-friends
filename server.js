const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "@#@#sagor";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "";
const NTFY_TOPIC = process.env.NTFY_TOPIC || "";

app.use(express.json());
app.use(express.static(__dirname));

const locations = [];

async function sendPhoneAlert(loc) {
  const msg =
    "New Location Shared!\n" +
    "Lat: " + loc.latitude + "\n" +
    "Lon: " + loc.longitude + "\n" +
    "Time: " + loc.updatedAt;

  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    try {
      await fetch("https://api.telegram.org/bot" + TELEGRAM_BOT_TOKEN + "/sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: msg
        })
      });
    } catch (e) {
      console.log("Telegram alert error:", e.message);
    }
  }

  if (NTFY_TOPIC) {
    try {
      await fetch("https://ntfy.sh/" + NTFY_TOPIC, {
        method: "POST",
        body: msg
      });
    } catch (e) {
      console.log("ntfy alert error:", e.message);
    }
  }
}

app.get("/ping", (req, res) => {
  res.status(200).send("OK");
});

app.post("/api/location", async (req, res) => {
  const { latitude, longitude, accuracy } = req.body;
  if (typeof latitude !== "number" || typeof longitude !== "number") {
    return res.status(400).json({ error: "Invalid coordinates" });
  }

  const entry = {
    latitude,
    longitude,
    accuracy: accuracy || null,
    updatedAt: new Date().toISOString()
  };

  locations.unshift(entry);
  if (locations.length > 200) {
    locations.pop();
  }

  await sendPhoneAlert(entry);
  res.json({ ok: true });
});

app.get("/api/admin/locations", (req, res) => {
  const pass = req.headers["x-admin-password"];
  if (pass !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json({ locations });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
