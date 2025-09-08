import { Telegraf } from "telegraf";
import fs from "fs";

const DB_FILE = "./database.json";

function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

const activeBots = new Map();

export default async function handler(req, res) {
  const { method, url } = req;

  if (url === "/api/register" && method === "POST") {
    const { username, password } = req.body;
    const db = readDB();

    if (db.users.find(u => u.username === username)) {
      return res.status(400).json({ error: "Username sudah ada" });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    db.users.push({ username, password, verified: false, code });
    writeDB(db);

    return res.json({ success: true, message: "Kode verifikasi dikirim ke bot", code });
  }

  if (url === "/api/login" && method === "POST") {
    const { username, password } = req.body;
    const db = readDB();

    const user = db.users.find(u => u.username === username && u.password === password);
    if (!user) return res.status(400).json({ error: "Login gagal" });

    return res.json({ success: true, user });
  }

  if (url === "/api/add-bot" && method === "POST") {
    const { token } = req.body;
    try {
      if (activeBots.has(token)) {
        return res.json({ success: true, message: "Bot sudah aktif" });
      }

      const bot = new Telegraf(token);
      bot.on("message", ctx => {
        const db = readDB();
        db.chats.push({
          botToken: token,
          from: ctx.from.username || ctx.from.id,
          text: ctx.message.text || "[non-text]",
          date: Date.now()
        });
        writeDB(db);
      });
      bot.launch();

      activeBots.set(token, bot);
      return res.json({ success: true, message: "Bot aktif" });
    } catch (e) {
      return res.status(400).json({ error: "Token tidak valid" });
    }
  }

  return res.status(404).json({ error: "Not found" });
}