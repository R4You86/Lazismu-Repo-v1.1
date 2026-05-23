// src/lib/nodemailer.js
import nodemailer from 'nodemailer';

export const sendEmailOTP = async (to, otp, subject = "Kode OTP Lazismu") => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  const mailOptions = {
    from: '"Repositori Lazismu" <no-reply@lazismubanyumas.org>',
    to,
    subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 10px;">
        <h2 style="color: #15803d; text-align: center;">Repositori Lazismu Banyumas</h2>
        <p style="color: #374151; font-size: 16px;">Halo Sobat Lazismu</p>
        <p style="color: #374151; font-size: 16px;">Berikut adalah kode OTP untuk keamanan akun Anda. <b>Jangan berikan kode ini kepada siapapun!</b></p>
        <div style="background-color: #f3f4f6; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; color: #ea580c; letter-spacing: 5px;">${otp}</span>
        </div>
        <p style="color: #6b7280; font-size: 14px; text-align: center;">Salam Literasi Zakat,<br/>Manajemen Lazismu Banyumas</p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};