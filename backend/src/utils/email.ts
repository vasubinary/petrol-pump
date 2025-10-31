import nodemailer from "nodemailer";
import { logger } from "./logger";

interface EmailOptions {
  to: string;
  subject: string;
  template: string;
  data: any;
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    const { to, subject, template, data } = options;

    let html = "";

    switch (template) {
      case "password-reset":
        html = `
          <h2>Password Reset Request</h2>
          <p>Hello ${data.firstName},</p>
          <p>You have requested to reset your password. Click the link below to reset it:</p>
          <a href="${process.env.FRONTEND_URL}/reset-password?token=${data.resetToken}" 
             style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
            Reset Password
          </a>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        `;
        break;

      case "welcome":
        html = `
          <h2>Welcome to Petrol Pump Management System</h2>
          <p>Hello ${data.firstName},</p>
          <p>Your account has been created successfully. You can now log in to the system.</p>
          <p>Your role: ${data.role}</p>
          <a href="${process.env.FRONTEND_URL}/login" 
             style="background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
            Login
          </a>
        `;
        break;

      case "notification":
        html = `
          <h2>${data.title}</h2>
          <p>Hello ${data.firstName},</p>
          <p>${data.message}</p>
        `;
        break;

      default:
        html = `<p>${data.message || "No content"}</p>`;
    }

    const mailOptions = {
      from: process.env.SMTP_USER,
      to,
      subject,
      html,
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Email sent successfully to: ${to}`);
  } catch (error) {
    logger.error("Email sending failed:", error);
    throw error;
  }
};
