const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@itsliaaa/baileys");

const P = require("pino");
const qrcode = require("qrcode-terminal");

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./auth_info");

  const sock = makeWASocket({
    auth: state,
    logger: P({ level: "silent" }),
    printQRInTerminal: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log("\n==============================");
      console.log("       HASi-MD V4 QR CODE");
      console.log("==============================\n");

      qrcode.generate(qr, { small: true });
    }

    if (connection === "open") {
      console.log("\n✅ HASi-MD V4 CONNECTED!");
      console.log("🤖 Bot is online.");
    }

    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !==
        DisconnectReason.loggedOut;

      console.log("❌ Connection closed.");

      if (shouldReconnect) {
        console.log("🔄 Reconnecting...");
        startBot();
      } else {
        console.log("⚠️ WhatsApp logged out.");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];

    if (!msg.message || msg.key.fromMe) return;

    const jid = msg.key.remoteJid;

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    if (text.toLowerCase() === ".ping") {
      await sock.sendMessage(jid, {
        text: "🏓 HASi-MD V4 Online!"
      });
    }
  });
}

startBot().catch((error) => {
  console.error("Bot Error:", error);
});
