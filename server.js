// server.js — backend for Al Rayyan Girls Hostel website
// Simple JSON-file "database" so there is nothing extra to install or configure.

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, "data", "db.json");

// ---- CHANGE THIS before you put the site online ----
const ADMIN_PASSWORD = "hostel2026";
// ------------------------------------------------------

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---------- tiny helper "database" functions ----------
function readDB() {
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw);
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ---------- API: rooms ----------
app.get("/api/rooms", (req, res) => {
  const db = readDB();
  res.json(db.rooms);
});

// ---------- API: submit a booking inquiry ----------
app.post("/api/inquiry", (req, res) => {
  const { name, phone, email, roomId, message } = req.body;

  if (!name || !phone || !roomId) {
    return res.status(400).json({ error: "Name, phone and room type are required." });
  }

  const db = readDB();
  const room = db.rooms.find((r) => r.id === roomId);
  if (!room) {
    return res.status(400).json({ error: "That room type does not exist." });
  }

  const inquiry = {
    id: Date.now().toString(),
    name,
    phone,
    email: email || "",
    roomId,
    roomName: room.name,
    message: message || "",
    status: "new",
    createdAt: new Date().toISOString()
  };

  db.inquiries.unshift(inquiry);
  writeDB(db);

  res.status(201).json({ success: true, inquiry });
});

// ---------- Admin auth middleware ----------
function checkAdminPassword(req, res, next) {
  const password = req.headers["x-admin-password"];
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Wrong admin password." });
  }
  next();
}

// ---------- API: admin views all inquiries ----------
app.get("/api/admin/inquiries", checkAdminPassword, (req, res) => {
  const db = readDB();
  res.json(db.inquiries);
});

// ---------- API: admin updates inquiry status (new / contacted / confirmed) ----------
app.post("/api/admin/inquiries/:id/status", checkAdminPassword, (req, res) => {
  const { status } = req.body;
  const db = readDB();
  const inquiry = db.inquiries.find((i) => i.id === req.params.id);
  if (!inquiry) return res.status(404).json({ error: "Inquiry not found." });

  inquiry.status = status;
  writeDB(db);
  res.json({ success: true, inquiry });
});

// ---------- API: admin updates seats left for a room ----------
app.post("/api/admin/rooms/:id/seats", checkAdminPassword, (req, res) => {
  const { seatsLeft } = req.body;
  const db = readDB();
  const room = db.rooms.find((r) => r.id === req.params.id);
  if (!room) return res.status(404).json({ error: "Room not found." });

  room.seatsLeft = Number(seatsLeft);
  writeDB(db);
  res.json({ success: true, room });
});

app.listen(PORT, () => {
  console.log(`Al Rayyan Hostel website running -> http://localhost:${PORT}`);
  console.log(`Admin panel                     -> http://localhost:${PORT}/admin.html`);
});
