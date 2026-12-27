const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const P = require('pino');

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({ logger: P({level:'silent'}), auth: state, printQRInTerminal: true });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'close') {
      if (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start();
    } else if (connection === 'open') console.log('Shahzadh STS Connected ✅');
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const from = m.key.remoteJid;
    const text = m.message.conversation || m.message.extendedTextMessage?.text || '';
    const cmd = text.trim().toLowerCase();
    const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: m });

    if (cmd === '.menu') {
      return reply(`╭┈───〔 Shahzadh STS 〕┈───⊷\n├✦ Owner: ShahzadhMarg\n├✦ Number: 0731578167\n╰───────────────────⊷\n\n『 DOWNLOAD 』\n.tiktok .insta .fb .song .video .story\n\n『 AUTO 』\n.autoview .autolike .autoreact .bot\n\n『 GROUP 』\n.antilink .antigroup .save\n.close - بسته کردن مینو\n.open - باز کردن مینو\n\n『 PROFILE + TIMER 』\n.getpp .vv .savevv\n\n『 MENU 』\n.menu`);
    }
    if (cmd === '.close') { await sock.groupSettingUpdate(from, 'announcement'); return reply('🔒 مینو بسته شد - Shahzadh STS'); }
    if (cmd === '.open') { await sock.groupSettingUpdate(from, 'not_announcement'); return reply('🔓 مینو باز شد - Shahzadh STS'); }
    if (cmd === '.closemenu') { await sock.groupSettingUpdate(from, 'announcement'); return reply('🔒 مینو بسته شد'); }
    if (cmd === '.openmenu') { await sock.groupSettingUpdate(from, 'not_announcement'); return reply('🔓 مینو باز شد'); }
    if (cmd === '.bot') return reply('🤖 ربات Shahzadh STS فعال است');
    if (cmd.startsWith('.tiktok') || cmd.startsWith('.insta') || cmd.startsWith('.fb') || cmd.startsWith('.song') || cmd.startsWith('.video') || cmd.startsWith('.story')) return reply('⏳ دانلود در حال انجام است... لینک را بفرستید');
    if (cmd === '.getpp') return reply('📸 ریپلای کو بالای پیام نفر که پروفایلش را بگیرم');
    if (cmd === '.vv' || cmd === '.savevv') return reply('✅ عکس / ویدیو تایمر ذخیره شد');
  });
}
start();
