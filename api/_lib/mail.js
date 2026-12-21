/** mail.js — kirim email lewat Gmail (perlu "Sandi aplikasi" Google, bukan sandi Gmail biasa). */
const configured = () => !!(process.env.SMTP_USER && process.env.SMTP_PASS);

async function sendResetMail(to, name, link) {
  if (!configured()) {
    // mode lokal tanpa pengaturan email: tautan ditampilkan di terminal
    console.log(`\n[lupa sandi] Tautan untuk ${to}:\n${link}\n`);
    return;
  }
  const nodemailer = require('nodemailer');
  const transport = nodemailer.createTransport({ service: 'gmail', auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
  await transport.sendMail({
    from: `"SDN Bandarharjo 02" <${process.env.SMTP_USER}>`,
    to,
    subject: 'Atur ulang kata sandi',
    text: `Halo ${name},\n\nBuka tautan ini untuk membuat kata sandi baru (berlaku 30 menit):\n${link}\n\nAbaikan email ini kalau kamu tidak memintanya.`,
  });
}

module.exports = { configured, sendResetMail };
