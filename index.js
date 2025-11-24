// ============= BOT WHATSAPP COMPLETO (VERSÃO FULL PREMIUM) ============= // Dependências: npm install @whiskeysockets/baileys qrcode-terminal fs // Arquivo: index.js

const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } = require("@whiskeysockets/baileys");

const fs = require("fs"); const qrcode = require("qrcode-terminal");

// ==================== BANCO DE DADOS ==================== if (!fs.existsSync("./database")) fs.mkdirSync("./database"); if (!fs.existsSync("./database/db.json")) fs.writeFileSync("./database/db.json", JSON.stringify({ users: {}, strikes: {}, config: { functions: true, vip: [] } }, null, 2));

let db = JSON.parse(fs.readFileSync("./database/db.json"));

function saveDB() { fs.writeFileSync("./database/db.json", JSON.stringify(db, null, 2)); } setInterval(saveDB, 5000);

// ==================== ECONOMIA E XP ==================== function addXP(id, amount) { if (!db.users[id]) db.users[id] = { xp: 0, coins: 0 }; db.users[id].xp += amount; db.users[id].coins += amount * 2; saveDB(); } function isVIP(id) { return db.config.vip.includes(id); }

// ==================== ANTI-FAKE ==================== async function antiFake(conn, jid, participant) { if (!participant.startsWith("55")) { await conn.groupParticipantsUpdate(jid, [participant], "remove"); conn.sendMessage(jid, { text: 🚫 Número não permitido: @${participant.split("@")[0]}, mentions: [participant] }); } }

// ==================== ANTI-LINK ==================== async function antiLink(conn, msg) { const texto = msg.body || ""; const sender = msg.sender; if (/(http|https):///gi.test(texto)) { if (!db.strikes[sender]) db.strikes[sender] = 0; db.strikes[sender]++; await conn.sendMessage(msg.from, { text: ⚠️ @${sender.split("@")[0]} enviou link! (${db.strikes[sender]}/3), mentions: [sender] }); if (db.strikes[sender] >= 3) { await conn.groupParticipantsUpdate(msg.from, [sender], "remove"); } saveDB(); } }

// ==================== ANTI-PALAVRÃO ==================== const palavroes = ["fdp", "vsfd", "puta", "caralho", "porn", "xvideos", "xnxx"]; async function antiPalavrao(conn, msg) { const texto = msg.body?.toLowerCase() || ""; if (palavroes.some(p => texto.includes(p))) { await conn.sendMessage(msg.from, { text: 🚫 Evite palavrões, @${msg.sender.split("@")[0]}, mentions: [msg.sender] }); } }

// ==================== ANTI-SPAM ==================== const spamControl = {}; function antiSpam(conn, msg) { const sender = msg.sender; const texto = msg.body; if (!spamControl[sender]) spamControl[sender] = { last: "", count: 0 }; if (spamControl[sender].last === texto) { spamControl[sender].count++; if (spamControl[sender].count >= 6) { conn.sendMessage(msg.from, { text: ⚠️ Pare de floodar, @${sender.split("@")[0]}, mentions: [sender] }); } } else { spamControl[sender].count = 0; } spamControl[sender].last = texto; }

// ==================== MARCAR TODOS ==================== async function marcarTodos(conn, jid, frase = "📢 Chamada geral!") { const meta = await conn.groupMetadata(jid); const membros = meta.participants.map(x => x.id); const texto = frase + "\n\n" + membros.map(x => @${x.split("@")[0]}).join(" "); conn.sendMessage(jid, { text: texto, mentions: membros }); }

// ==================== MENU ==================== function menu(conn, jid) { conn.sendMessage(jid, { text: 📋 MENU COMPLETO DO BOT\n\n• !marcar — marcar todos\n• !vip @user — adicionar VIP\n• !ativar — ligar funções\n• !desativar — desligar funções\n• Anti-link ✓\n• Anti-spam ✓\n• Anti-palavrão ✓\n• Anti-fake ✓\n• Economia ✓\n• Níveis ✓, buttons: [ { buttonId: "!marcar", buttonText: { displayText: "Marcar Todos" }, type: 1 }, { buttonId: "!ativar", buttonText: { displayText: "Ativar Tudo" }, type: 1 }, { buttonId: "!desativar", buttonText: { displayText: "Desativar Tudo" }, type: 1 } ], headerType: 1 }); }
