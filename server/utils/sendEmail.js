import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const emailLogFile = path.join(__dirname, '..', 'email-error.log');

let transporter;

const getTransporter = () => {
  if (!transporter) {
    const common = {
      auth: {
        user: process.env.EMAIL_USER,
        // Gmail app passwords are shown with spaces; they must be used without them
        pass: process.env.EMAIL_HOST ? process.env.EMAIL_PASS : String(process.env.EMAIL_PASS || '').replace(/\s+/g, ''),
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
    };

    if (process.env.EMAIL_HOST) {
      // Any SMTP server, e.g. the mail account created in DirectAdmin:
      // EMAIL_HOST=mail.yourdomain.com  EMAIL_PORT=465  EMAIL_SECURE=true
      const port = Number(process.env.EMAIL_PORT) || 465;
      transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port,
        secure: process.env.EMAIL_SECURE ? process.env.EMAIL_SECURE === 'true' : port === 465,
        ...common,
      });
    } else {
      transporter = nodemailer.createTransport({ service: process.env.EMAIL_SERVICE || 'gmail', ...common });
    }
  }
  return transporter;
};

const logEmailError = (error) => {
  try {
    fs.appendFileSync(
      emailLogFile,
      `${new Date().toISOString()} code=${error.code || '-'} command=${error.command || '-'} responseCode=${error.responseCode || '-'} message=${error.message} response=${error.response || '-'}\n`
    );
  } catch (_) {
    // ignore log write problems
  }
  console.error('EMAIL_ERROR:', error.code, error.message);
};

export const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('[email] EMAIL_USER/EMAIL_PASS not configured — password recovery email was not sent.');
    return;
  }

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      html,
    });
  } catch (error) {
    transporter = undefined; // build a fresh connection next time
    logEmailError(error);
    throw error;
  }
};

export default sendEmail;
