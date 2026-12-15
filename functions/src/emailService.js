import nodemailer from 'nodemailer';
import { sendEmailWithOutbox, validateSmtpConfig } from './emailOutbox.js';

export { sendEmailWithOutbox, validateSmtpConfig };

export function createSmtpTransporter(config) {
  const check = validateSmtpConfig(config);
  if (!check.valid) {
    throw new Error(`Incomplete SMTP configuration. Missing: ${check.missing.join(', ')}`);
  }
  const portNum = Number(config.port);
  return nodemailer.createTransport({
    host: config.host,
    port: portNum,
    secure: portNum === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
}
