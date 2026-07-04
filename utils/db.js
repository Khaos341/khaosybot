const fs = require("fs");
const path = require("path");

const DB_DIR = path.join(__dirname, "..", "data");
const DB_PATH = path.join(DB_DIR, "database.json");

function ensureDB() {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify({ users: {} }, null, 2), "utf8");
    }
  } catch (err) {
    console.error("[DB] Veritabanı oluşturulurken hata:", err);
  }
}

function readDB() {
  ensureDB();
  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed.users) parsed.users = {};
    return parsed;
  } catch (err) {
    console.error("[DB] Okuma hatası, veritabanı sıfırlanıyor:", err);
    const fresh = { users: {} };
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(fresh, null, 2), "utf8");
    } catch (writeErr) {
      console.error("[DB] Sıfırlama sırasında yazma hatası:", writeErr);
    }
    return fresh;
  }
}

function writeDB(data) {
  ensureDB();
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("[DB] Yazma hatası:", err);
  }
}

function defaultUser() {
  return { points: 0, lastGive: 0, lastDaily: 0 };
}

function getUser(userId) {
  const db = readDB();
  if (!db.users[userId]) {
    db.users[userId] = defaultUser();
    writeDB(db);
  }
  return db.users[userId];
}

function updateUser(userId, updates) {
  const db = readDB();
  if (!db.users[userId]) db.users[userId] = defaultUser();
  db.users[userId] = { ...db.users[userId], ...updates };
  writeDB(db);
  return db.users[userId];
}

function addPoints(userId, amount) {
  const db = readDB();
  if (!db.users[userId]) db.users[userId] = defaultUser();
  db.users[userId].points = Math.max(0, db.users[userId].points + amount);
  writeDB(db);
  return db.users[userId].points;
}

function getAllUsers() {
  const db = readDB();
  return db.users;
}

module.exports = {
  readDB,
  writeDB,
  getUser,
  updateUser,
  addPoints,
  getAllUsers,
  DB_PATH,
};
